"""FangFlix local API. Run from the project root with Uvicorn."""

import os
import shutil
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import Movie
from backend.schemas import MovieCreate, MovieResponse

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")
video_folder = os.getenv("VIDEO_DIR")
if not video_folder:
    raise RuntimeError("Set VIDEO_DIR in the FangFlix .env file before starting.")

VIDEO_DIR = (ROOT / video_folder).resolve()
VIDEO_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="FangFlix API")


def find_movie(movie_id: int, db: Session) -> Movie:
    """Share the same lookup and 404 response across endpoints."""
    movie = db.get(Movie, movie_id)
    if movie is None:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie


@app.get("/")
def home():
    return {"message": "Welcome to FangFlix"}


@app.get("/movies", response_model=list[MovieResponse])
def get_movies(db: Session = Depends(get_db)):
    return db.scalars(select(Movie).order_by(Movie.id)).all()


@app.get("/movies/{movie_id}", response_model=MovieResponse)
def get_movie_by_id(movie_id: int, db: Session = Depends(get_db)):
    return find_movie(movie_id, db)


@app.post("/movies", status_code=201, response_model=MovieResponse)
def add_movie(movie: MovieCreate, db: Session = Depends(get_db)):
    new_movie = Movie(**movie.model_dump())
    db.add(new_movie)
    db.commit()
    db.refresh(new_movie)
    return new_movie


@app.put("/movies/{movie_id}", response_model=MovieResponse)
def update_movie(movie_id: int, movie: MovieCreate, db: Session = Depends(get_db)):
    existing_movie = find_movie(movie_id, db)
    for key, value in movie.model_dump().items():
        setattr(existing_movie, key, value)
    db.commit()
    db.refresh(existing_movie)
    return existing_movie


@app.delete("/movies/{movie_id}")
def delete_movie(movie_id: int, db: Session = Depends(get_db)):
    """Remove the catalogue entry only. Keep media files on disk."""
    movie = find_movie(movie_id, db)
    db.delete(movie)
    db.commit()
    return {"message": "Movie deleted successfully"}


@app.post("/movies/{movie_id}/upload", status_code=201)
def upload_video(movie_id: int, file: UploadFile, db: Session = Depends(get_db)):
    """Attach an MP4 to an existing movie. Earlier copies stay on disk."""
    movie = find_movie(movie_id, db)

    # Basic format check for local testing. This does not verify video codecs.
    header = file.file.read(12)
    if not (file.filename or "").lower().endswith(".mp4") or header[4:8] != b"ftyp":
        raise HTTPException(status_code=415, detail="Choose a standard MP4 video.")
    file.file.seek(0)

    # Store a generated filename so the original filename cannot choose a path.
    filename = f"{movie_id}-{uuid4().hex}.mp4"
    destination = VIDEO_DIR / filename
    created = False
    try:
        with destination.open("xb") as output:
            created = True
            shutil.copyfileobj(file.file, output, length=1024 * 1024)
        movie.video_path = filename
        db.commit()
    except Exception:
        db.rollback()
        if created:
            destination.unlink(missing_ok=True)
        raise

    return {
        "message": "Video uploaded successfully",
        "movie_id": movie_id,
        "stream_url": f"/movies/{movie_id}/stream",
    }


@app.get("/movies/{movie_id}/stream", response_class=FileResponse)
def stream_video(movie_id: int, db: Session = Depends(get_db)):
    """Let the browser request the video or individual byte ranges."""
    movie = find_movie(movie_id, db)
    if not movie.video_path:
        raise HTTPException(status_code=404, detail="No video uploaded for this movie")

    path = (VIDEO_DIR / movie.video_path).resolve()
    if path.parent != VIDEO_DIR or path.suffix.lower() != ".mp4" or not path.is_file():
        raise HTTPException(status_code=404, detail="Video file not found")

    return FileResponse(path, media_type="video/mp4")
