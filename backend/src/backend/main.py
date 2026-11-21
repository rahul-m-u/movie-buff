from pathlib import Path
from fastapi import FastAPI
from contextlib import asynccontextmanager

from fastapi.staticfiles import StaticFiles

from backend.database import async_db_engine
from backend.routes import master_data_router


BASE_DIR = Path(__file__).resolve().parent


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    await async_db_engine.dispose()


app = FastAPI(lifespan=lifespan)

app.mount("/media", StaticFiles(directory=BASE_DIR / "media"), name="media")

app.include_router(master_data_router, prefix="/masterdata")

