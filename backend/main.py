from fastapi import FastAPI, HTTPException, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import Movie
from backend.schemas import MovieCreate, MovieResponse

app = FastAPI(title="FangFlix API")


@app.get("/")
def home():
    return {"message": "Welcome to FangFlix"}


@app.get("/movies", response_model=list[MovieResponse])
def get_movies(db: Session = Depends(get_db)):
    return db.scalars(select(Movie).order_by(Movie.id)).all()


@app.get("/movies/{movie_id}", response_model=MovieResponse)
def get_movie_by_id(movie_id: int, db: Session = Depends(get_db)):
    movie = db.get(Movie, movie_id)

    if movie is None:
        raise HTTPException(status_code=404, detail="Movie not found")

    return movie


@app.post("/movies", status_code=201, response_model=MovieResponse)
def add_movie(movie: MovieCreate, db: Session = Depends(get_db)):
    new_movie = Movie(**movie.model_dump())

    db.add(new_movie)
    db.commit()
    db.refresh(new_movie)

    return new_movie


@app.put("/movies/{movie_id}", response_model=MovieResponse)
def update_movie(
    movie_id: int,
    movie: MovieCreate,
    db: Session = Depends(get_db)
):
    existing_movie = db.get(Movie, movie_id)

    if existing_movie is None:
        raise HTTPException(status_code=404, detail="Movie not found")

    for key, value in movie.model_dump().items():
        setattr(existing_movie, key, value)

    db.commit()
    db.refresh(existing_movie)

    return existing_movie


@app.delete("/movies/{movie_id}")
def delete_movie(movie_id: int, db: Session = Depends(get_db)):
    movie = db.get(Movie, movie_id)

    if movie is None:
        raise HTTPException(status_code=404, detail="Movie not found")

    db.delete(movie)
    db.commit()

    return {"message": "Movie deleted successfully"}