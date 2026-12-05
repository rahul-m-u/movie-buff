from datetime import date, datetime
from typing import BinaryIO
import re
import string
from fastapi import UploadFile
from pydantic import BaseModel, Field, EmailStr
from pydantic import model_validator, field_validator
from .utils import PaginatedResponse


def is_have_digits(passwd: str) -> bool:
    return re.search('[0-9]', passwd) is not None

def is_have_specials(passwd: str) -> bool:
    return re.search(f'[{re.escape(string.punctuation)}]', passwd) is not None


class SignIn(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class SignUp(BaseModel):
    password: str = Field(min_length=4)
    name: str = Field(min_length=3)
    email: EmailStr = Field(min_length=6, max_length=100)
    confirm_password: str = Field(min_length=4)

    @field_validator("password")
    @classmethod
    def check_password(cls, value: str) -> str:

        if not is_have_specials(value):
            raise ValueError("Password must contain at least 1 special characters")

        if not is_have_digits(value):
            raise ValueError("Password must contain at least 1 digit")

        return value.strip()

    @model_validator(mode="after")
    def verify_passwords_match(self) -> "SignUp":
        if self.password != self.confirm_password:
            raise ValueError("Passwords don't match")

        return self


class UserResponse(BaseModel):
    name: str
    email: EmailStr
    profile_pic_url: str | None = None



