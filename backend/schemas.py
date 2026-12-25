from pydantic import BaseModel, Field, ConfigDict


class MovieCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    genre: str = Field(min_length=1, max_length=100)
    release_year: int
    duration: int = Field(gt=0)


class MovieResponse(MovieCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)