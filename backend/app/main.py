import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.db import create_db
from app.api import components, inventions, applications, figures, claims

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("PatentForge starting up...")
    create_db()
    logger.info("Database initialized")
    yield
    logger.info("PatentForge shutting down")


app = FastAPI(
    title="PatentForge API",
    description="AI Patent Application Generator — Slusky-compliant provisional patent drafting",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(components.router)
app.include_router(inventions.router)
app.include_router(applications.router)
app.include_router(figures.router)
app.include_router(claims.router)


@app.get("/")
def root():
    return {"name": "PatentForge API", "version": "1.0.0", "status": "running"}


@app.get("/health")
def health():
    return {"status": "ok"}
