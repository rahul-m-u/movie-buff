from typing import Annotated

from fastapi import APIRouter, status, Depends, Query, HTTPException
from sqlalchemy import select, func

from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.models import Languages
from backend.schemas import LanguageSchema, LanguageResponseSchema, PaginatedLanguageResponseSchema


router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.get(
    "/",
    response_model=PaginatedLanguageResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_languages(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(Languages)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(Languages)
        .order_by(Languages.id.desc())
        .offset(skip)
        .limit(limit)
    )

    roles = query.scalars().all()

    scroll = skip + len(roles) < total

    return PaginatedLanguageResponseSchema(
        results=[LanguageResponseSchema.model_validate(role) for role in roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/",
    response_model=LanguageResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_language(
    language: LanguageSchema,
    db: dbSession,
):

    language_obj = Languages(
        name=language.name,
    )

    db.add(language_obj)
    await db.commit()
    await db.refresh(language_obj)

    return language_obj


@router.get(
    "/{language_id}",
    response_model=LanguageResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_language(
    language_id: int,
    db: dbSession,
):
    query = await db.execute(
        select(Languages)
        .where(Languages.id == language_id)
    )

    language = query.scalars().first()

    if not language:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Language not found",
        )

    return language


@router.put(
    "/{language_id}",
    response_model=LanguageResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def update_language(
    language_id: int,
    language_data: LanguageSchema,
    db: dbSession,
):
    query = await db.execute(
        select(Languages)
        .where(Languages.id == language_id)
    )

    language = query.scalars().first()

    if not language:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Language not found",
        )

    language.name = language_data.name

    await db.commit()
    await db.refresh(language)
    return language


@router.delete(
    "/{language_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_language(
    language_id: int,
    db: dbSession,
):

    query = await db.execute(
        select(Languages)
        .where(Languages.id == language_id)
    )

    language = query.scalars().first()

    if not language:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Language not found",
        )

    await db.delete(language)
    await db.commit()
