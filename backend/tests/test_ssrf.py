import pytest
from app.services.ssrf_validator import (
    is_safe_ip,
    validate_url_and_resolve_ips,
    SSRFSecurityException,
)

def test_safe_ip_detection():
    # Public IPs should pass
    assert is_safe_ip("8.8.8.8") is True
    assert is_safe_ip("1.1.1.1") is True
    assert is_safe_ip("93.184.216.34") is True

    # Loopback addresses must be blocked
    assert is_safe_ip("127.0.0.1") is False
    assert is_safe_ip("127.0.0.2") is False
    assert is_safe_ip("::1") is False

    # Private IPv4 ranges must be blocked
    assert is_safe_ip("10.0.0.1") is False
    assert is_safe_ip("10.255.255.255") is False
    assert is_safe_ip("172.16.0.1") is False
    assert is_safe_ip("172.31.255.255") is False
    assert is_safe_ip("192.168.1.1") is False
    assert is_safe_ip("192.168.0.254") is False

    # Link-local and cloud metadata must be blocked
    assert is_safe_ip("169.254.169.254") is False
    assert is_safe_ip("169.254.1.1") is False
    assert is_safe_ip("100.100.100.200") is False

    # Unspecified and multicast must be blocked
    assert is_safe_ip("0.0.0.0") is False
    assert is_safe_ip("224.0.0.1") is False

def test_protocol_scheme_restriction():
    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("file:///etc/passwd")
    assert "Forbidden protocol scheme" in str(exc.value)

    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("ftp://example.com/file.jpg")
    assert "Forbidden protocol scheme" in str(exc.value)

    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("gopher://127.0.0.1:70")
    assert "Forbidden protocol scheme" in str(exc.value)

def test_cloud_metadata_hostname_restriction():
    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("http://metadata.google.internal/computeMetadata/v1/")
    assert "Access to internal hostname" in str(exc.value)

    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("http://localhost:8000/api")
    assert "Access to internal hostname" in str(exc.value)

    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("http://169.254.169.254/latest/meta-data/")
    assert "Access to private or restricted IP address" in str(exc.value)

def test_direct_private_ip_url():
    with pytest.raises(SSRFSecurityException) as exc:
        validate_url_and_resolve_ips("http://192.168.1.100/admin")
    assert "Access to private or restricted IP address" in str(exc.value)
