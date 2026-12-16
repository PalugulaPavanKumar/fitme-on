import sys
import os
import asyncio
from contextlib import asynccontextmanager

# Ensure backend root is in sys.path regardless of execution working directory
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.services.storage_service import storage_service, start_periodic_cleanup
from app.routers import session_router, product_router, try_on_router, health_router, config_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start periodic background cleanup worker for temporary files
    cleanup_task = asyncio.create_task(
        start_periodic_cleanup(storage_service, interval_seconds=300)
    )
    yield
    # Shutdown: Cancel background cleanup worker
    cleanup_task.cancel()
    try:
        await cleanup_task
    except asyncio.CancelledError:
        pass

app = FastAPI(
    title="FitMe AI — Secure Virtual Outfit Try-On API",
    description="Privacy-first backend orchestration for AI virtual outfit fitting.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs" if settings.ENVIRONMENT == "development" else None,
    redoc_url=None,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "X-Session-Token"],
)

# Include API Routers
app.include_router(health_router)
app.include_router(config_router)
app.include_router(session_router)
app.include_router(product_router)
app.include_router(try_on_router)

# Safe Global Exception Handler
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    # Log without leaking customer data
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected server error occurred. Please try again later."}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
