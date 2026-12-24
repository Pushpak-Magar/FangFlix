from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "Welcome to FangFlix"}


movie1 = {
    "id": 1,
    "title": "Avengers Doomsday",
    "genre": "Action/Sci-Fi",
    "release_year": 2026,
    "duration": 151
}

movie2 = {
    "id": 2,
    "title": "Harry Potter",
    "genre": "Fantasy",
    "release_year": 2001,
    "duration": 152
}

movie3 = {
    "id": 3,
    "title": "Spiderman",
    "genre": "Action/Sci-Fi",
    "release_year": 2002,
    "duration": 149
}

movies = [movie1, movie2, movie3]


@app.get("/movies")
def get_movies():
    return movies