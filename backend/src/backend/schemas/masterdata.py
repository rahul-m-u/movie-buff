from datetime import date, datetime
from uuid import UUID

from fastapi import UploadFile
from pydantic import BaseModel, Field, ConfigDict

from .utils import PaginatedResponse


class RolesSchema(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class RolesResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class PaginatedRolesResponseSchema(PaginatedResponse):
    results: list[RolesResponseSchema]


class GenreSchema(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class GenreResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class PaginatedGenreResponseSchema(PaginatedResponse):
    results: list[GenreResponseSchema]


class LanguageSchema(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class LanguageResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class PaginatedLanguageResponseSchema(PaginatedResponse):
    results: list[LanguageResponseSchema]


class ProfileSchema(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    bio: str | None = Field(min_length=1, default=None)
    dob: date | None = Field(default=None)
    address: str | None = Field(default=None)
    profile_picture: UploadFile | None


class ProfileResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    name: str
    bio: str | None
    dob: date | None
    address: str | None
    profile_picture_url: str | None
    created_at: datetime


class PaginatedProfileResponseSchema(PaginatedResponse):
    results: list[ProfileResponseSchema]


class ProfileRoleSchema(BaseModel):
    role_id: int


class ProfileRoleResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    role_id: int
    role: RolesResponseSchema

    profile_id: UUID
    profile: ProfileResponseSchema


class PaginatedProfileRoleResponseSchema(PaginatedResponse):
    results: list[ProfileRoleResponseSchema]


class MoviesSchema(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    synopsis: str = Field(min_length=1)
    release_date: date
    poster: UploadFile | None = None
    language_id: int


class MoviesResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    synopsis: str
    release_date: date
    poster_url: str | None

    language_id: int | None
    language: LanguageResponseSchema | None


class PaginatedMoviesResponseSchema(PaginatedResponse):
    results: list[MoviesResponseSchema]


class MoviesGenreSchema(BaseModel):
    genre_id: int


class MoviesGenreResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int

    movie_id: UUID
    movie: MoviesResponseSchema

    genre_id: int
    genre: GenreResponseSchema


class PaginatedMoviesGenreResponseSchema(PaginatedResponse):
    results: list[MoviesGenreResponseSchema]


class MovieRolesSchema(BaseModel):
    role_id: int
    profile_id: UUID


class MovieRolesResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    movie_id: UUID
    movie: MoviesResponseSchema

    role_id: int
    role: RolesResponseSchema

    profile_id: UUID
    profile: ProfileResponseSchema


class PaginatedMovieRolesResponseSchema(PaginatedResponse):
    results: list[MovieRolesResponseSchema]

