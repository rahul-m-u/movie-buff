from pydantic import BaseModel


class PaginatedResponse(BaseModel):
    total: int
    skip: int
    limit: int
    scroll: bool



