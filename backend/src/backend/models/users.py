from sqlalchemy import String, UUID
from sqlalchemy.orm import Mapped, mapped_column
from uuid import UUID as PyUUID

from backend.database import Base


class User(Base):
    __tablename__ = "user"
    id: Mapped[PyUUID] = mapped_column(UUID, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(124), nullable=True, default=None)
    email: Mapped[str] = mapped_column(String(124), unique=True, nullable=False)
    password: Mapped[str] = mapped_column(String(256), nullable=False)
    profile_image: Mapped[str | None] = mapped_column(String(200), nullable=True, default=None)

    @property
    def profile_pic_url(self):
        if self.profile_image:
            return "/media/profile_pictures/" + self.profile_image
        return "/static/image/default.jpg"
