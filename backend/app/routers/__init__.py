from .session import router as session_router
from .product import router as product_router
from .try_on import router as try_on_router
from .health import router as health_router
from .config import router as config_router

__all__ = ["session_router", "product_router", "try_on_router", "health_router", "config_router"]
