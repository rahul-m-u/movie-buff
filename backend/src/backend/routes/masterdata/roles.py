from typing import Annotated

from fastapi import APIRouter, status, Depends, Query, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.models import Roles
from backend.schemas import RolesSchema, RolesResponseSchema, PaginatedRolesResponseSchema

router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.get(
    "/",
    response_model=PaginatedRolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_roles(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(Roles)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(Roles)
        .order_by(Roles.id.desc())
        .offset(skip)
        .limit(limit)
    )

    roles = query.scalars().all()

    scroll = skip + len(roles) < total

    return PaginatedRolesResponseSchema(
        results=[RolesResponseSchema.model_validate(role) for role in roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/",
    response_model=RolesResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_role(
    roles: RolesSchema,
    db: dbSession,
):

    print("Reached Here ===>")

    role = Roles(
        name=roles.name,
    )

    db.add(role)
    await db.commit()
    await db.refresh(role)

    return role


@router.get(
    "/{role_id}",
    response_model=RolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_role(
    role_id: int,
    db: dbSession,
):
    query = await db.execute(
        select(Roles)
        .where(Roles.id == role_id)
    )

    role = query.scalars().first()

    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role not found",
        )

    return role


@router.put(
    "/{role_id}",
    response_model=RolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def update_role(
    role_id: int,
    role_data: RolesSchema,
    db: dbSession,
):
    query = await db.execute(
        select(Roles)
        .where(Roles.id == role_id)
    )

    role = query.scalars().first()

    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role not found",
        )

    role.name = role_data.name

    await db.commit()
    await db.refresh(role)
    return role


@router.delete(
    "/{role_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_role(
    role_id: int,
    db: dbSession,
):

    query = await db.execute(
        select(Roles)
        .where(Roles.id == role_id)
    )

    role = query.scalars().first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role not found",
        )

    await db.delete(role)
    await db.commit()


