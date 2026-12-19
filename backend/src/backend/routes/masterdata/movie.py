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
from backend.models import Movies, MovieGenres, MovieRoles
from backend.models import Roles, Genres, Profile
from backend.schemas import MoviesSchema, MoviesResponseSchema, PaginatedMoviesResponseSchema
from backend.schemas import MovieRolesSchema, MovieRolesResponseSchema, PaginatedMovieRolesResponseSchema
from backend.schemas import MoviesGenreSchema, MoviesGenreResponseSchema, PaginatedMoviesGenreResponseSchema


router = APIRouter()

dbSession = Annotated[AsyncSession, Depends(get_db)]


@router.get(
    "/",
    response_model=PaginatedMoviesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_movies(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):

    total = await db.execute(
        select(func.count())
        .select_from(Movies)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(Movies)
        .options(selectinload(Movies.language))
        .order_by(Movies.id.desc())
        .offset(skip)
        .limit(limit)
    )

    movies = query.scalars().all()

    scroll = skip + len(movies) < total

    return PaginatedMoviesResponseSchema(
        results=[MoviesResponseSchema.model_validate(movie) for movie in movies],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/",
    response_model=MoviesResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_movie(
    db: dbSession,
    movie: Annotated[MoviesSchema, Form()],
):
    payload = Movies(
        id=generate_pk(),
        name=movie.name,
        synopsis=movie.synopsis,
        release_date=movie.release_date,
        language_id=movie.language_id
    )

    image_obj = Picture(movie.name, upload_to=settings.master_data_movie_poster_path)

    content = await movie.poster.read()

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

    payload.poster = new_filename

    db.add(payload)
    await db.commit()
    await db.refresh(payload, attribute_names=["language"])

    return payload


@router.get(
    "/{movie_id}",
    response_model=MoviesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_movie(
    db: dbSession,
    movie_id: UUID,
):
    query = await db.execute(
        select(Movies)
        .options(
            selectinload(Movies.language)
        )
        .where(Movies.id == movie_id)
    )

    movie = query.scalars().first()

    if not movie:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    return movie


@router.put(
    "/{movie_id}",
    response_model=MoviesResponseSchema,
    status_code=status.HTTP_200_OK
)
async def update_movie(
    db: dbSession,
    movie_id: UUID,
    movie: Annotated[MoviesSchema, Form()],
):
    obj = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )

    movie_obj = obj.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    movie_obj.name = movie.name
    movie_obj.synopsis = movie.synopsis
    movie_obj.release_date = movie.release_date
    movie_obj.language_id = movie.language_id

    await db.commit()
    await db.refresh(movie_obj, attribute_names=["language"])

    image_obj = Picture(movie.name, upload_to=settings.master_data_movie_poster_path)

    if movie.poster:
        old_filename: str | None = movie_obj.poster
        content = await movie.poster.read()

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

        movie_obj.profile_picture = new_filename

        await db.commit()
        await db.refresh(movie_obj)

        if old_filename:
            image_obj.delete_picture(old_filename)

    return movie_obj


@router.delete(
    "/{movie_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_movie(
    db: dbSession,
    movie_id: UUID,
):
    query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )

    movie = query.scalars().first()

    if not movie:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    if movie.poster:
        image_obj = Picture(movie.name, upload_to=settings.master_data_profile_path)
        image_obj.delete_picture(movie.poster)

    await db.delete(movie)
    await db.commit()


@router.get(
    "/movie-role",
    response_model=PaginatedMovieRolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_movie_role(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(MovieRoles)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(MovieRoles)
        .order_by(MovieRoles.id.desc())
        .offset(skip)
        .limit(limit)
    )

    movie_roles = query.scalars().all()

    scroll = skip + len(movie_roles) < total

    return PaginatedMovieRolesResponseSchema(
        results=[MovieRolesResponseSchema.model_validate(movie) for movie in movie_roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.get(
    "/{movie_id}/movie-role",
    response_model=PaginatedMovieRolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_movie_role_by_movie(
    db: dbSession,
    movie_id: UUID,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .where(MovieRoles.movie_id == movie_id)
        .select_from(MovieRoles)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(MovieRoles)
        .options(
            selectinload(MovieRoles.movie),
            selectinload(MovieRoles.role),
            selectinload(MovieRoles.profile),
        )
        .where(MovieRoles.movie_id == movie_id)
        .order_by(MovieRoles.id.desc())
        .offset(skip)
        .limit(limit)
    )

    movie_roles = query.scalars().all()

    scroll = skip + len(movie_roles) < total

    return PaginatedMovieRolesResponseSchema(
        results=[MovieRolesResponseSchema.model_validate(movie) for movie in movie_roles],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/{movie_id}/movie-role",
    response_model=MovieRolesResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_movie_role(
    db: dbSession,
    movie_id: UUID,
    movie_role: MovieRolesSchema,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    profile_query = await db.execute(
        select(Profile)
        .where(Profile.id == movie_role.profile_id)
    )
    profile_obj = profile_query.scalars().first()

    if not profile_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    role_query = await db.execute(
        select(Roles)
        .where(Roles.id == movie_role.role_id)
    )
    role_obj = role_query.scalars().first()

    if not role_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found",
        )

    payload = MovieRoles(
        id=generate_pk(),
        movie_id=movie_id,
        profile_id=movie_role.profile_id,
        role_id=movie_role.role_id
    )

    db.add(payload)
    await db.commit()
    await db.refresh(payload, attribute_names=["movie", "role", "profile"])

    return payload


@router.get(
    "/movie-role/{movie_role_id}",
    response_model=MovieRolesResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_movie_role(
    db: dbSession,
    movie_role_id: UUID,
):
    query = await db.execute(
        select(MovieRoles)
        .where(MovieRoles.id == movie_role_id)
    )

    movie_role = query.scalars().first()

    if not movie_role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie Role not found",
        )

    return movie_role


@router.put(
    "/{movie_id}/movie-role/{movie_role_id}",
    response_model=MovieRolesResponseSchema,
    status_code=status.HTTP_200_OK
)
async def update_movie_role(
    db: dbSession,
    movie_id: UUID,
    movie_role_id: UUID,
    movie_role: MovieRolesSchema,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    obj = await db.execute(
        select(MovieRoles)
        .where(MovieRoles.id == movie_role_id)
    )

    movie_role_obj = obj.scalars().first()

    if not movie_role_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile Role not found",
        )

    movie_role_obj.profile_id = movie_role.profile_id
    movie_role_obj.role_id = movie_role.role_id

    await db.commit()
    await db.refresh(movie_role_obj, attribute_names=["movie", "role", "profile"])

    return movie_role_obj


@router.delete(
    "/{movie_id}/movie-role/{movie_role_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_movie_role(
    db: dbSession,
    movie_id: UUID,
    movie_role_id: UUID,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    query = await db.execute(
        select(MovieRoles)
        .where(MovieRoles.id == movie_role_id)
    )

    movie_role = query.scalars().first()

    if not movie_role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie Role not found",
        )

    await db.delete(movie_role)
    await db.commit()


@router.get(
    "/movie-genre",
    response_model=PaginatedMoviesGenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_all_movie_genre(
    db: dbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .select_from(MovieGenres)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(MovieGenres)
        .order_by(MovieGenres.id.desc())
        .offset(skip)
        .limit(limit)
    )

    movie_genre = query.scalars().all()

    scroll = skip + len(movie_genre) < total

    return PaginatedMoviesGenreResponseSchema(
        results=[MoviesGenreResponseSchema.model_validate(genre) for genre in movie_genre],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.get(
    "/{movie_id}/movie-genre",
    response_model=PaginatedMoviesGenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_movie_genre_by_movie(
    db: dbSession,
    movie_id: UUID,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=0, le=100)] = 10,
):
    total = await db.execute(
        select(func.count())
        .where(MovieGenres.movie_id == movie_id)
        .select_from(MovieGenres)
    )

    total = total.scalar() or 0

    query = await db.execute(
        select(MovieGenres)
        .where(MovieGenres.movie_id == movie_id)
        .options(
            selectinload(MovieGenres.movie),
            selectinload(MovieGenres.genre),
        )
        .order_by(MovieGenres.id.desc())
        .offset(skip)
        .limit(limit)
    )

    movie_genre = query.scalars().all()

    scroll = skip + len(movie_genre) < total

    return PaginatedMoviesGenreResponseSchema(
        results=[MoviesGenreResponseSchema.model_validate(genre) for genre in movie_genre],
        total=total,
        skip=skip,
        limit=limit,
        scroll=scroll,
    )


@router.post(
    "/{movie_id}/movie-genre",
    response_model=MoviesGenreResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_movie_genre(
    db: dbSession,
    movie_id: UUID,
    movie_genre: MoviesGenreSchema,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    genre_query = await db.execute(
        select(Genres)
        .where(Genres.id == movie_genre.genre_id)
    )
    genre_obj = genre_query.scalars().first()

    if not genre_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Genre not found",
        )

    payload = MovieGenres(
        movie_id=movie_id,
        genre_id=movie_genre.genre_id
    )

    db.add(payload)
    await db.commit()
    await db.refresh(payload, attribute_names=["movie", "genre"])

    return payload


@router.get(
    "/movie-genre/{movie_genre_id}",
    response_model=MoviesGenreResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def get_movie_genre(
    db: dbSession,
    movie_genre_id: int,
):
    query = await db.execute(
        select(MovieGenres)
        .where(MovieGenres.id == movie_genre_id)
    )

    movie_genre = query.scalars().first()

    if not movie_genre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie Genre not found",
        )

    return movie_genre


@router.put(
    "/{movie_id}/movie-genre/{movie_genre_id}",
    response_model=MoviesGenreResponseSchema,
    status_code=status.HTTP_200_OK
)
async def update_movie_genre(
    db: dbSession,
    movie_id: UUID,
    movie_genre_id: int,
    movie_genre: MoviesGenreSchema,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    obj = await db.execute(
        select(MovieGenres)
        .where(MovieGenres.id == movie_genre_id)
    )

    movie_genre_obj = obj.scalars().first()

    if not movie_genre_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile Role not found",
        )

    movie_genre_obj.genre_id = movie_genre.genre_id

    await db.commit()
    await db.refresh(movie_genre_obj, attribute_names=["movie", "genre"])

    return movie_genre_obj


@router.delete(
    "/{movie_id}/movie-genre/{movie_genre_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_movie_genre(
    db: dbSession,
    movie_id: UUID,
    movie_genre_id: int,
):
    movie_query = await db.execute(
        select(Movies)
        .where(Movies.id == movie_id)
    )
    movie_obj = movie_query.scalars().first()

    if not movie_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie not found",
        )

    query = await db.execute(
        select(MovieGenres)
        .where(MovieGenres.id == movie_genre_id)
    )

    movie_genre = query.scalars().first()

    if not movie_genre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Movie genre not found",
        )

    await db.delete(movie_genre)
    await db.commit()

