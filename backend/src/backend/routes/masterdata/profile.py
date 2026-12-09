from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, status, Depends
from fastapi import Form, HTTPException, Query
from sqlalchemy import select, func

from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool
from PIL import UnidentifiedImageError

from backend.lib.picture import Picture
from backend.lib.utils import generate_pk
from backend.settings import settings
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
    profile: Annotated[ProfileSchema, Form()],
):
    payload = Profile(
        id=generate_pk(),
        name=profile.name,
        bio=profile.bio,
        dob=profile.dob,
        address=profile.address,
    )

    image_obj = Picture(profile.name, upload_to=settings.master_data_profile_path)

    content = await profile.profile_picture.read()

    if len(content) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size is {settings.max_upload_size_bytes // (1024 * 1024)}MB",
        )

    try:
        new_filename = await run_in_threadpool(image_obj.process_image, content)
    except UnidentifiedImageError as err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Please upload a valid image (JPEG, PNG, GIF, WebP).",
        ) from err

    payload.profile_picture = new_filename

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
    profile_id: UUID,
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
    profile_id: UUID,
    profile: Annotated[ProfileSchema, Form()],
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

    image_obj = Picture(profile.name, upload_to=settings.master_data_profile_path)

    if profile.profile_picture:
        old_filename: str | None = profile_obj.profile_picture
        content = await profile.profile_picture.read()

        if len(content) > settings.max_upload_size_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Maximum size is {settings.max_upload_size_bytes // (1024 * 1024)}MB",
            )

        try:
            new_filename = await run_in_threadpool(image_obj.process_image, content)
        except UnidentifiedImageError as err:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image file. Please upload a valid image (JPEG, PNG, GIF, WebP).",
            ) from err

        profile_obj.profile_picture = new_filename

        await db.commit()
        await db.refresh(profile_obj)

        if old_filename:
            image_obj.delete_picture(old_filename)

    return profile_obj


@router.delete(
    "/{profile_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_profile(
    db: dbSession,
    profile_id: UUID,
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

