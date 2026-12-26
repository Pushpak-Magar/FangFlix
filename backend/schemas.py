from pydantic import BaseModel, Field, ConfigDict


class MovieCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    genre: str = Field(min_length=1, max_length=100)
    release_year: int
    duration: int = Field(gt=0)


class MovieResponse(MovieCreate):
    id: int
    video_path: str | None = None
    poster_path: str | None = None

    model_config = ConfigDict(from_attributes=True)