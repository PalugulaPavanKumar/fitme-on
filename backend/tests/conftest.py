import io
import pytest
import pytest_asyncio
from PIL import Image
import httpx
from app.main import app

@pytest.fixture
def valid_png_bytes() -> bytes:
    """Generates a small valid synthetic PNG image."""
    img = Image.new("RGB", (64, 64), color=(124, 58, 237))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()

@pytest.fixture
def valid_jpeg_bytes() -> bytes:
    """Generates a small valid synthetic JPEG image."""
    img = Image.new("RGB", (64, 64), color=(240, 240, 240))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()

@pytest.fixture
def invalid_image_bytes() -> bytes:
    """Random non-image binary bytes."""
    return b"Not an image file! Pure text pretending to be an image."

@pytest_asyncio.fixture(loop_scope="function")
async def async_client():
    """Async test client using ASGITransport."""
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client
