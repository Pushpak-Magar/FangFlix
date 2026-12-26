"""FangFlix local API. Run from the project root with Uvicorn."""

import os
import shutil
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image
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

POSTER_DIR = (ROOT / (os.getenv("POSTER_DIR") or "storage/posters")).resolve()
POSTER_DIR.mkdir(parents=True, exist_ok=True)
MAX_POSTER_BYTES = 5 * 1024 * 1024
MAX_POSTER_PIXELS = 20_000_000
POSTER_TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}

app = FastAPI(title="FangFlix API")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)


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


def read_poster(file: UploadFile) -> tuple[bytes, str]:
    """Check the actual image content and derive the extension from its format."""
    data = file.file.read(MAX_POSTER_BYTES + 1)
    if len(data) > MAX_POSTER_BYTES:
        raise HTTPException(413, "Poster must be 5 MiB or smaller.")

    extensions = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}
    try:
        with Image.open(BytesIO(data), formats=list(extensions)) as image:
            if image.width * image.height > MAX_POSTER_PIXELS:
                raise HTTPException(413, "Poster must be 20 megapixels or smaller.")
            if getattr(image, "is_animated", False):
                raise HTTPException(415, "Choose a still image for the poster.")
            suffix = extensions[image.format]
            image.verify()

        # Reopen after verify() to make sure the pixels can be decoded too.
        with Image.open(BytesIO(data), formats=list(extensions)) as image:
            image.load()
    except Image.DecompressionBombError as exc:
        raise HTTPException(413, "Poster dimensions are too large.") from exc
    except (OSError, ValueError, SyntaxError, EOFError) as exc:
        raise HTTPException(415, "Choose a valid JPEG, PNG or WebP poster.") from exc

    return data, suffix


@app.post("/movies/{movie_id}/poster", status_code=201)
def upload_poster(movie_id: int, file: UploadFile, db: Session = Depends(get_db)):
    """Attach a poster. Like video uploads, earlier copies stay on disk."""
    movie = find_movie(movie_id, db)
    data, suffix = read_poster(file)
    filename = f"{movie_id}-{uuid4().hex}{suffix}"
    destination = POSTER_DIR / filename
    created = False
    try:
        with destination.open("xb") as output:
            created = True
            output.write(data)
        movie.poster_path = filename
        db.commit()
    except Exception:
        db.rollback()
        if created:
            destination.unlink(missing_ok=True)
        raise

    return {
        "message": "Poster uploaded successfully",
        "movie_id": movie_id,
        "poster_path": filename,
        "poster_url": f"/movies/{movie_id}/poster",
    }


@app.get("/movies/{movie_id}/poster", response_class=FileResponse)
def get_poster(movie_id: int, db: Session = Depends(get_db)):
    movie = find_movie(movie_id, db)
    if not movie.poster_path:
        raise HTTPException(404, "No poster uploaded for this movie")

    path = (POSTER_DIR / movie.poster_path).resolve()
    media_type = POSTER_TYPES.get(path.suffix.lower())
    if path.parent != POSTER_DIR or not media_type or not path.is_file():
        raise HTTPException(404, "Poster file not found")

    return FileResponse(
        path,
        media_type=media_type,
        headers={"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff"},
    )
