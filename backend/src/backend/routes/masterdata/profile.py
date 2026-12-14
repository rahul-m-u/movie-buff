from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, status, Depends
from fastapi import Form, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool
from PIL import UnidentifiedImageError

from backend.lib.picture import Picture
from backend.lib.utils import generate_pk
from backend.settings import settings
from backend.database import get_db
from backend.models import Roles, Profile, ProfileRole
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

    if profile.profile_picture:
        image_obj = Picture(profile.name, upload_to=settings.master_data_profile_path)
        image_obj.delete_picture(profile.profile_picture)

    await db.delete(profile)
    await db.commit()


@router.get(
    "/profile-role",
    response_model=PaginatedProfileRoleResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_profile_role(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(ProfileRole)
    )

    total = total.scalar() or 0


    query = await db.execute(
        select(ProfileRole)
        .options(
            selectinload(ProfileRole.profile),
            selectinload(ProfileRole.role)
        )
        .order_by(ProfileRole.id.desc())
        .offset(skip)
        .limit(limit)
    )
    profile_roles = query.scalars().all()

    scroll = skip + len(profile_roles) < total

    return PaginatedProfileRoleResponseSchema(
        results=[ProfileRoleResponseSchema.model_validate(profile) for profile in profile_roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.get(
    "/{profile_id}/profile-role",
    response_model=PaginatedProfileRoleResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_profile_role_by_profile(
    db: dbSession,
    profile_id: UUID,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(ProfileRole)
        .where(ProfileRole.profile_id == profile_id)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(ProfileRole)
        .options(
            selectinload(ProfileRole.role),
            selectinload(ProfileRole.profile),
        )
        .where(ProfileRole.profile_id == profile_id)
        .order_by(ProfileRole.id.desc())
        .offset(skip)
        .limit(limit)
    )

    profile_roles = query.scalars().all()

    print("profile_roles : ", profile_roles)

    scroll = skip + len(profile_roles) < total

    return PaginatedProfileRoleResponseSchema(
        results=[ProfileRoleResponseSchema.model_validate(profile) for profile in profile_roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/{profile_id}/profile-role",
    response_model=ProfileRoleResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_profile_role(
    db: dbSession,
    profile_id: UUID,
    profile_role: ProfileRoleSchema,
):
    profile_query = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )
    profile_obj = profile_query.scalars().first()

    if not profile_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    role_query = await db.execute(
        select(Roles)
        .where(Roles.id == profile_role.role_id)
    )
    role_obj = role_query.scalars().first()

    if not role_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found",
        )

    payload = ProfileRole(
        profile_id=profile_id,
        role_id=profile_role.role_id
    )

    db.add(payload)
    await db.commit()
    await db.refresh(payload, attribute_names=["profile", "role"])

    return payload


@router.get(
    "/profile-role/{profile_role_id}",
    response_model=ProfileResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_profile_role(
    db: dbSession,
    profile_role_id: int,
):
    query = await db.execute(
        select(ProfileRole)
        .where(ProfileRole.id == profile_role_id)
    )

    profile_role = query.scalars().first()

    if not profile_role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile Role not found",
        )

    return profile_role


@router.put(
    "/{profile_id}/profile-role/{profile_role_id}",
    response_model=ProfileRoleResponseSchema,
    status_code=status.HTTP_200_OK
)
async def update_profile_role(
    db: dbSession,
    profile_id: UUID,
    profile_role_id: int,
    profile_role: ProfileRoleSchema,
):
    profile_query = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )
    profile_obj = profile_query.scalar_one_or_none()

    if not profile_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    obj = await db.execute(
        select(ProfileRole)
        .where(ProfileRole.id == profile_role_id)
    )

    profile_role_obj = obj.scalar_one_or_none()

    if not profile_role_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile Role not found",
        )

    profile_role_obj.role_id = profile_role.role_id

    await db.commit()
    await db.refresh(profile_role_obj, attribute_names=["profile", "role"])

    return profile_role_obj


@router.delete(
    "/{profile_id}/profile-role/{profile_role_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_profile_role(
    db: dbSession,
    profile_id: UUID,
    profile_role_id: int,
):
    profile_query = await db.execute(
        select(Profile)
        .where(Profile.id == profile_id)
    )
    profile_obj = profile_query.scalars().first()

    if not profile_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    query = await db.execute(
        select(ProfileRole)
        .where(ProfileRole.id == profile_role_id)
    )

    profile_role = query.scalars().first()

    if not profile_role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile Role not found",
        )

    await db.delete(profile_role)
    await db.commit()
