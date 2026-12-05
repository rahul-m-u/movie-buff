from typing import Annotated
from datetime import datetime, timedelta
from fastapi import APIRouter, status, Depends, Query, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from backend.settings import settings
from backend.database import get_db
from backend.models import User
from backend.schemas import SignUp, SignIn, Token
from backend.schemas import UserResponse
from backend.lib.auth import hash_password, verify_password
from backend.lib.auth import create_access_token
from backend.lib.auth import CURRENT_USER
from backend.lib.utils import generate_pk

router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.post(
    "/signUp",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def signup(user: SignUp, db: dbSession):

    email_check = await db.execute(
        select(User).where(User.email == user.email)
    )

    email_found = email_check.scalars().first()
    if email_found:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    user = User(
        id=generate_pk(),
        email=user.email,
        name=user.name,
        password=hash_password(user.password),
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


@router.post(
    "/token",
    response_model=Token,
    status_code=status.HTTP_200_OK,
)
async def login(form_data: SignIn, db: dbSession):

    user_found = await db.execute(
        select(User).where(User.email == form_data.email)
    )

    user = user_found.scalars().first()

    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_exp = timedelta(minutes=settings.access_token_expire_minutes)

    payload = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_exp,
    )

    return Token(access_token=payload, token_type="bearer")

@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def me(user: CURRENT_USER):
    return user




