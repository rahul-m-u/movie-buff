from fastapi import APIRouter

from . import roles, genres, profile
from . import language
from . import movie

router = APIRouter()

router.include_router(
    roles.router,
    prefix="/roles",
    tags=["Roles"]
)

router.include_router(
    genres.router,
    prefix="/genres",
    tags=["Genres"]
)

router.include_router(
    language.router,
    prefix="/languages",
    tags=["Languages"]
)

router.include_router(
    profile.router,
    prefix="/profile",
    tags=["Profile"]
)

router.include_router(
    movie.router,
    prefix="/movie",
    tags=["Movie"]
)
