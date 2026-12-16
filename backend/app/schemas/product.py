from typing import Optional
from pydantic import BaseModel, HttpUrl

class ProductExtractRequest(BaseModel):
    url: str

class ProductExtractResponse(BaseModel):
    success: bool
    url: str
    title: Optional[str] = None
    image_url: Optional[str] = None
    brand: Optional[str] = None
    error: Optional[str] = None
