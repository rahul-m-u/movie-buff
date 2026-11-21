from typing import Annotated

from fastapi import APIRouter, status, Depends, Query, HTTPException
from sqlalchemy import select, func

from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.models import Genres
from backend.schemas import GenreSchema, GenreResponseSchema, PaginatedGenreResponseSchema


router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.get(
    "/",
    response_model=PaginatedGenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_genres(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(Genres)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(Genres)
        .order_by(Genres.id.desc())
        .offset(skip)
        .limit(limit)
    )

    roles = query.scalars().all()

    scroll = skip + len(roles) < total

    return PaginatedGenreResponseSchema(
        results=[GenreResponseSchema.model_validate(role) for role in roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/",
    response_model=GenreResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_genre(
    genres: GenreSchema,
    db: dbSession,
):

    genre = Genres(
        name=genres.name,
    )

    db.add(genre)
    await db.commit()
    await db.refresh(genre)

    return genre


@router.get(
    "/{genre_id}",
    response_model=GenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_genre(
    genre_id: int,
    db: dbSession,
):
    query = await db.execute(
        select(Genres)
        .where(Genres.id == genre_id)
    )

    genre = query.scalars().first()

    if not genre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Genre not found",
        )

    return genre


@router.put(
    "/{genre_id}",
    response_model=GenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def update_genre(
    genre_id: int,
    genre_data: GenreSchema,
    db: dbSession,
):
    query = await db.execute(
        select(Genres)
        .where(Genres.id == genre_id)
    )

    genre = query.scalars().first()

    if not genre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Genre not found",
        )

    genre.name = genre_data.name

    await db.commit()
    await db.refresh(genre)
    return genre


@router.delete(
    "/{genre_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_genre(
    genre_id: int,
    db: dbSession,
):

    query = await db.execute(
        select(Genres)
        .where(Genres.id == genre_id)
    )

    genres = query.scalars().first()

    if not genres:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Genre not found",
        )

    await db.delete(genres)
    await db.commit()
