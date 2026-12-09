from fastapi import APIRouter

from . import roles, genres, profile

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
    profile.router,
    prefix="/profile",
    tags=["Profile"]
)
