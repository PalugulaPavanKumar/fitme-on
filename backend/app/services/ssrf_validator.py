import ipaddress
import socket
import json
import urllib.parse
from typing import Tuple, Optional, Dict, Any
import httpx
from bs4 import BeautifulSoup
from app.config import settings

class SSRFSecurityException(Exception):
    """Raised when a URL points to a restricted IP, protocol, or cloud metadata service."""
    pass

class ProductExtractionException(Exception):
    """Raised when extracting product information fails."""
    pass

CLOUD_METADATA_IPS = {
    "169.254.169.254",   # AWS, GCP, Azure, DigitalOcean, OpenStack metadata
    "169.254.169.253",
    "100.100.100.200",   # Alibaba cloud metadata
}

BLOCKED_HOSTNAMES = {
    "metadata.google.internal",
    "instance-data",
    "localhost",
}

def is_safe_ip(ip_str: str) -> bool:
    """
    Validates whether an IP address is publicly routable and safe from SSRF.
    Rejects private, loopback, link-local, multicast, unspecified, and cloud metadata IPs.
    """
    if ip_str in CLOUD_METADATA_IPS:
        return False

    try:
        ip = ipaddress.ip_address(ip_str)
    except ValueError:
        return False

    if (
        ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    ):
        return False

    # Check IPv4 mapped IPv6 addresses
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
        return is_safe_ip(str(ip.ipv4_mapped))

    return True

def validate_url_and_resolve_ips(url_str: str) -> Tuple[urllib.parse.ParseResult, str]:
    """
    Strictly validates the URL scheme, host, and performs DNS resolution
    to ensure all resolved IP addresses are safe public IPs.
    """
    try:
        parsed = urllib.parse.urlparse(url_str)
    except Exception as e:
        raise SSRFSecurityException(f"Invalid URL structure: {str(e)}")

    if parsed.scheme.lower() not in ("http", "https"):
        raise SSRFSecurityException(f"Forbidden protocol scheme: '{parsed.scheme}'. Only http and https are permitted.")

    hostname = parsed.hostname
    if not hostname:
        raise SSRFSecurityException("URL must include a valid hostname.")

    hostname_lower = hostname.lower().strip()

    if hostname_lower in BLOCKED_HOSTNAMES or hostname_lower.endswith(".internal") or hostname_lower.endswith(".local"):
        raise SSRFSecurityException(f"Access to internal hostname '{hostname}' is blocked.")

    # Check if hostname itself is an IP literal
    try:
        ipaddress.ip_address(hostname_lower)
        is_ip_literal = True
    except ValueError:
        is_ip_literal = False

    if is_ip_literal:
        if not is_safe_ip(hostname_lower):
            raise SSRFSecurityException(f"Access to private or restricted IP address '{hostname_lower}' is blocked.")
        return parsed, hostname_lower

    # Resolve hostname via DNS
    try:
        port = parsed.port or (443 if parsed.scheme.lower() == "https" else 80)
        addr_info = socket.getaddrinfo(hostname, port, socket.AF_UNSPEC, socket.SOCK_STREAM)
    except socket.gaierror as e:
        raise SSRFSecurityException(f"DNS resolution failed for hostname '{hostname}': {str(e)}")

    if not addr_info:
        raise SSRFSecurityException(f"No IP addresses resolved for hostname '{hostname}'.")

    resolved_ips = set()
    for item in addr_info:
        sockaddr = item[4]
        ip_addr = sockaddr[0]
        resolved_ips.add(ip_addr)

    # Check every resolved IP address
    for ip_addr in resolved_ips:
        if not is_safe_ip(ip_addr):
            raise SSRFSecurityException(
                f"Hostname '{hostname}' resolved to restricted or private IP address '{ip_addr}'. Request blocked for security."
            )

    return parsed, list(resolved_ips)[0]

async def fetch_url_safely(url_str: str, max_redirects: int = 4) -> Tuple[str, str]:
    """
    Safely fetches a web page enforcing SSRF protections, step-by-step redirect validation,
    strict size limits, and timeouts.
    Returns (html_content, final_url).
    """
    current_url = url_str

    for _ in range(max_redirects + 1):
        parsed, _ = validate_url_and_resolve_ips(current_url)

        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

        async with httpx.AsyncClient(
            follow_redirects=False,
            timeout=settings.SSRF_TIMEOUT_SECONDS,
            verify=True
        ) as client:
            try:
                response = await client.get(current_url, headers=headers)
            except httpx.TimeoutException:
                raise ProductExtractionException("Connection timed out while reaching product website.")
            except httpx.RequestError as e:
                raise ProductExtractionException(f"Failed to connect to product website: {str(e)}")

        # Handle redirects manually to inspect destination IP at every hop
        if response.status_code in (301, 302, 303, 307, 308):
            redirect_target = response.headers.get("Location")
            if not redirect_target:
                raise ProductExtractionException("Redirect missing Location header.")
            current_url = urllib.parse.urljoin(current_url, redirect_target)
            continue

        if response.status_code != 200:
            raise ProductExtractionException(
                f"Product website returned status {response.status_code}. Access might be restricted by store."
            )

        # Enforce content size limit
        content_length = response.headers.get("content-length")
        if content_length and int(content_length) > settings.SSRF_MAX_RESPONSE_SIZE_BYTES:
            raise SSRFSecurityException("Product page response exceeds allowable size limit.")

        content_bytes = response.content
        if len(content_bytes) > settings.SSRF_MAX_RESPONSE_SIZE_BYTES:
            raise SSRFSecurityException("Product page response exceeds allowable size limit.")

        try:
            html = content_bytes.decode(response.encoding or "utf-8", errors="replace")
        except Exception:
            html = content_bytes.decode("utf-8", errors="replace")

        return html, str(response.url)

    raise ProductExtractionException("Too many redirects encountered while fetching product page.")

def extract_product_metadata(html: str, base_url: str) -> Dict[str, Any]:
    """
    Extracts high-resolution garment image, product title, and brand metadata
    using OpenGraph, Twitter Cards, Schema.org JSON-LD, and semantic HTML fallbacks.
    """
    soup = BeautifulSoup(html, "html.parser")

    image_url: Optional[str] = None
    title: Optional[str] = None
    brand: Optional[str] = None

    # 1. Try OpenGraph and Twitter meta tags
    og_image = soup.find("meta", property="og:image") or soup.find("meta", attrs={"name": "og:image"})
    if og_image and og_image.get("content"):
        image_url = og_image["content"].strip()

    if not image_url:
        twitter_image = soup.find("meta", attrs={"name": "twitter:image"}) or soup.find("meta", property="twitter:image")
        if twitter_image and twitter_image.get("content"):
            image_url = twitter_image["content"].strip()

    if not image_url:
        link_image = soup.find("link", rel="image_src")
        if link_image and link_image.get("href"):
            image_url = link_image["href"].strip()

    # 2. Extract Title
    og_title = soup.find("meta", property="og:title") or soup.find("meta", attrs={"name": "og:title"})
    if og_title and og_title.get("content"):
        title = og_title["content"].strip()
    elif soup.title and soup.title.string:
        title = soup.title.string.strip()

    # 3. Extract Brand
    og_brand = soup.find("meta", property="product:brand") or soup.find("meta", property="og:brand")
    if og_brand and og_brand.get("content"):
        brand = og_brand["content"].strip()

    # 4. JSON-LD Schema.org structured data check
    for script in soup.find_all("script", type="application/ld+json"):
        if not script.string:
            continue
        try:
            data = json.loads(script.string)
            items = data if isinstance(data, list) else [data]
            for item in items:
                if not isinstance(item, dict):
                    continue
                item_type = str(item.get("@type", "")).lower()
                if "product" in item_type or not image_url:
                    if not title and item.get("name"):
                        title = str(item["name"]).strip()
                    if not image_url and item.get("image"):
                        img = item["image"]
                        if isinstance(img, str):
                            image_url = img.strip()
                        elif isinstance(img, list) and len(img) > 0 and isinstance(img[0], str):
                            image_url = img[0].strip()
                        elif isinstance(img, dict) and img.get("url"):
                            image_url = str(img["url"]).strip()
                    if not brand and item.get("brand"):
                        b = item["brand"]
                        if isinstance(b, dict) and b.get("name"):
                            brand = str(b["name"]).strip()
                        elif isinstance(b, str):
                            brand = b.strip()
        except Exception:
            continue

    # 5. Semantic image fallback
    if not image_url:
        candidate_img = soup.find("img", attrs={"data-main-image": True}) or \
                        soup.find("img", attrs={"data-zoom-image": True}) or \
                        soup.find("img", class_=lambda c: c and any(w in str(c).lower() for w in ["product", "gallery", "primary", "hero"]))
        if candidate_img:
            image_url = candidate_img.get("src") or candidate_img.get("data-src")

    # Resolve relative image URLs against base_url
    if image_url:
        image_url = urllib.parse.urljoin(base_url, image_url)
        # Validate image URL scheme and structural hostname against SSRF
        try:
            parsed_img = urllib.parse.urlparse(image_url)
            if parsed_img.scheme.lower() not in ("http", "https"):
                image_url = None
            elif parsed_img.hostname:
                h = parsed_img.hostname.lower()
                if h in BLOCKED_HOSTNAMES or h.endswith(".internal") or h.endswith(".local"):
                    image_url = None
                elif any(char.isdigit() for char in h) and not is_safe_ip(h):
                    image_url = None
        except Exception:
            image_url = None

    return {
        "title": title,
        "image_url": image_url,
        "brand": brand,
    }
