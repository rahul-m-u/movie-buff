from sqlalchemy import String, UUID, Integer, Text, Date, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import date, datetime, UTC
from uuid import UUID as PyUUID

from backend.database import Base


class Roles(Base):
    __tablename__ = "roles"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), index=True, nullable=False, unique=True)

    role_detail: Mapped[list["ProfileRole"]] = relationship(
        "ProfileRole", back_populates="role"
    )

    movies_roles: Mapped[list["MovieRoles"]] = relationship(
        "MovieRoles", back_populates="role"
    )


class Genres(Base):
    __tablename__ = "genres"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), index=True, nullable=False, unique=True)

    movies_genres: Mapped[list["MovieGenres"]] = relationship("MovieGenres", back_populates="genre")


class Languages(Base):
    __tablename__ = "languages"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), index=True, nullable=False, unique=True)

    movie_language: Mapped[list["Movies"]] = relationship(
        "Movies", back_populates="language",
    )


class Profile(Base):
    __tablename__ = "profile"
    id: Mapped[PyUUID] = mapped_column(UUID, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(124), index=True)
    bio: Mapped[str] = mapped_column(Text, nullable=True)
    dob: Mapped[date | None] = mapped_column(Date, default=None, nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)

    profile_picture: Mapped[str | None] = mapped_column(String(200), nullable=True, default=None)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(UTC))

    profile_roles: Mapped[list["ProfileRole"]] = relationship(back_populates="profile", cascade="all, delete-orphan")

    movies_roles:Mapped[list["MovieRoles"]] = relationship(
        "MovieRoles", back_populates="profile", cascade="all, delete-orphan"
    )

    @property
    def profile_picture_url(self):
        if self.profile_picture is None:
            return "/static/image/default.jpg"
        return f"/media/master_data/profile_image/{self.profile_picture}"


class ProfileRole(Base):
    __tablename__ = "profile_role"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    profile_id: Mapped[PyUUID] = mapped_column(UUID(as_uuid=True),ForeignKey("profile.id"), nullable=False)
    profile: Mapped[Profile] = relationship(back_populates="profile_roles")

    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"), nullable=False)
    role: Mapped[Roles] = relationship(back_populates="role_detail")


class Movies(Base):
    __tablename__ = 'movies'

    id: Mapped[PyUUID] = mapped_column(UUID, primary_key=True, index=True)

    name: Mapped[str] = mapped_column(String(256), index=True)
    synopsis: Mapped[str] = mapped_column(Text, nullable=False)

    release_date: Mapped[date| None] = mapped_column(Date, nullable=True, default=None)

    poster: Mapped[str | None] = mapped_column(String(260), nullable=True, default=None)

    language_id: Mapped[int | None] = mapped_column(ForeignKey("languages.id"), nullable=True, index=True)
    language: Mapped["Languages | None"] = relationship(
        "Languages",
        back_populates="movie_language"
    )

    movie_roles: Mapped[list["MovieRoles"]] = relationship(
        "MovieRoles", back_populates="movie"
    )

    movie_genres: Mapped[list["MovieGenres"]] = relationship(
        "MovieGenres", back_populates="movie"
    )

    @property
    def poster_url(self):
        if self.poster is None:
            return "/static/image/movie_poster.png"
        return f"/media/master_data/movie_poster/{self.poster}"


class MovieRoles(Base):
    __tablename__ = 'movie_roles'
    id: Mapped[PyUUID] = mapped_column(UUID, primary_key=True, index=True)

    movie_id = mapped_column(ForeignKey("movies.id"), nullable=False)
    movie: Mapped["Movies"] = relationship("Movies", back_populates="movie_roles")

    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"), nullable=False)
    role: Mapped["Roles"] = relationship("Roles", back_populates="movies_roles")

    profile_id: Mapped[PyUUID] = mapped_column(UUID(as_uuid=True), ForeignKey("profile.id"), nullable=False)
    profile: Mapped["Profile"] = relationship("Profile", back_populates="movies_roles")


class MovieGenres(Base):
    __tablename__ = 'movie_genres'

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    movie_id = mapped_column(ForeignKey("movies.id"), nullable=False)
    movie: Mapped["Movies"] = relationship("Movies", back_populates="movie_genres")

    genre_id: Mapped[int] = mapped_column(ForeignKey("genres.id"), nullable=False)
    genre: Mapped["Genres"] = relationship("Genres", back_populates="movies_genres")

