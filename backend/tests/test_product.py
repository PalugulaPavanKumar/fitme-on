import pytest
from app.services.ssrf_validator import extract_product_metadata

def test_product_html_metadata_extraction():
    sample_html = """
    <!DOCTYPE html>
    <html>
      <head>
        <title>Silk Evening Dress | Luxury Atelier</title>
        <meta property="og:title" content="Silk Evening Dress in Royal Violet" />
        <meta property="og:image" content="https://images.example.com/dress-front.jpg" />
        <meta property="og:brand" content="Atelier Violet" />
      </head>
      <body>
        <h1>Product Details</h1>
      </body>
    </html>
    """
    metadata = extract_product_metadata(sample_html, "https://atelier.example.com/product/123")
    assert metadata["title"] == "Silk Evening Dress in Royal Violet"
    assert metadata["image_url"] == "https://images.example.com/dress-front.jpg"
    assert metadata["brand"] == "Atelier Violet"

def test_relative_image_url_resolution():
    sample_html = """
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="og:image" content="/assets/jacket.webp" />
      </head>
    </html>
    """
    metadata = extract_product_metadata(sample_html, "https://fashionstore.com/item/42")
    assert metadata["image_url"] == "https://fashionstore.com/assets/jacket.webp"

@pytest.mark.asyncio
async def test_product_endpoint_ssrf_blocked(async_client):
    """Calling product extraction with localhost or internal IP must return 403 Forbidden."""
    payload = {"url": "http://127.0.0.1:8000/admin"}
    res = await async_client.post("/api/product/extract", json=payload)
    assert res.status_code == 403
    assert "Security restriction" in res.json()["detail"]

@pytest.mark.asyncio
async def test_product_endpoint_cloud_metadata_blocked(async_client):
    """Calling product extraction with cloud metadata IP must return 403 Forbidden."""
    payload = {"url": "http://169.254.169.254/latest/meta-data/"}
    res = await async_client.post("/api/product/extract", json=payload)
    assert res.status_code == 403
    assert "Security restriction" in res.json()["detail"]
