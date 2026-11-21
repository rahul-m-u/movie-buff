from typing import Annotated

from fastapi import APIRouter, status, Depends, Query, HTTPException
from sqlalchemy import select, func

from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.models import Profile, ProfileRole
from backend.schemas import ProfileSchema, ProfileResponseSchema, PaginatedProfileResponseSchema
from backend.schemas import ProfileRoleSchema, ProfileRoleResponseSchema, PaginatedProfileRoleResponseSchema


router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.get(
    "/",
    response_model=PaginatedProfileResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_profile(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):

    total = await db.execute(
        select(func.count())
        .select_from(Profile)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(Profile)
        .order_by(Profile.id.desc())
        .offset(skip)
        .limit(limit)
    )

    profiles = query.scalars().all()

    scroll = skip + len(profiles) < total

    return PaginatedProfileResponseSchema(
        results=[ProfileResponseSchema.model_validate(profile) for profile in profiles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/",
    response_model=ProfileResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_profile(
    db: dbSession,
    profile: ProfileSchema,
):
    payload = Profile(
        name=profile.name,
        bio=profile.bio,
        dob=profile.dob,
        address=profile.address,
    )

    db.add(payload)
    await db.commit()
    await db.refresh(payload)

    return payload


@router.get(
    "/{profile_id}",
    response_model=ProfileResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_profile(
    db: dbSession,
    profile_id: int,
):
    query = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )

    profile = query.scalars().first()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    return profile


@router.put(
    "/{profile_id}",
    response_model=ProfileResponseSchema,
    status_code=status.HTTP_200_OK
)
async def update_profile(
    db: dbSession,
    profile_id: int,
    profile: ProfileSchema,
):
    obj = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )

    profile_obj = obj.scalars().first()

    if not profile_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    profile_obj.name = profile.name
    profile_obj.bio = profile.bio
    profile_obj.dob = profile.dob
    profile_obj.address = profile.address

    await db.commit()
    await db.refresh(profile_obj)

    return profile_obj


@router.delete(
    "/{profile_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_profile(
    db: dbSession,
    profile_id: int,
):
    query = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )

    profile = query.scalars().first()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    await db.delete(profile)
    await db.commit()

