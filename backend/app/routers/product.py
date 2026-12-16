from fastapi import APIRouter, HTTPException, status
from app.schemas.product import ProductExtractRequest, ProductExtractResponse
from app.services.ssrf_validator import (
    fetch_url_safely,
    extract_product_metadata,
    SSRFSecurityException,
    ProductExtractionException,
)

router = APIRouter(prefix="/api/product", tags=["Product Extraction"])

@router.post("/extract", response_model=ProductExtractResponse)
async def extract_product_garment(request: ProductExtractRequest):
    """
    Extracts clothing product image and title from an e-commerce link.
    Protected against SSRF, internal network scanning, and DNS rebinding.
    """
    url = request.url.strip()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product URL is required."
        )

    try:
        html, final_url = await fetch_url_safely(url)
    except SSRFSecurityException as e:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Security restriction: {str(e)}"
        )
    except ProductExtractionException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{str(e)} Please upload the garment photo directly."
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch product link ({str(e)}). Please upload a garment photo manually."
        )

    metadata = extract_product_metadata(html, final_url)
    image_url = metadata.get("image_url")
    title = metadata.get("title")
    brand = metadata.get("brand")

    if not image_url:
        return ProductExtractResponse(
            success=False,
            url=final_url,
            title=title,
            image_url=None,
            brand=brand,
            error="Could not automatically detect garment photo from this page. Please upload the garment image manually."
        )

    return ProductExtractResponse(
        success=True,
        url=final_url,
        title=title or "Clothing Product Item",
        image_url=image_url,
        brand=brand,
    )
