from sqlalchemy import Column, Integer, String, Text, Identity, CheckConstraint
from backend.database import Base


class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, Identity(always=True), primary_key=True)
    title = Column(String(255), nullable=False)
    genre = Column(String(100), nullable=False)
    release_year = Column(Integer, nullable=False)
    duration = Column(Integer, nullable=False)

    # Media file paths
    video_path = Column(Text, nullable=True)
    poster_path = Column(Text, nullable=True)

    __table_args__ = (
        CheckConstraint("duration > 0"),
    )