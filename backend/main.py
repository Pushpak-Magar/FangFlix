from fastapi import FastAPI, HTTPException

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

@app.get("/movies/{movie_id}")
def get_movie_by_id(movie_id: int):
    for movie in movies:
        if movie_id == movie["id"]:
            return movie
    raise HTTPException(status_code=404, detail="Movie not found")



            
    