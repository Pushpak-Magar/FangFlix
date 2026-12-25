from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


class MovieCreate(BaseModel):
    title: str
    genre: str
    release_year: int
    duration: int
    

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



@app.post("/movies", status_code=201)
def add_movie(movie: MovieCreate):
    
    movie_data = movie.model_dump()

    highest_id = max((m["id"] for m in movies), default=0)

    movie_data["id"] = highest_id + 1

    movies.append(movie_data)

    return movie_data

@app.put("/movies/{movie_id}")
def update_movie(movie_id: int, movie: MovieCreate):
    for existing_movie in movies:
        if movie_id  == existing_movie["id"]:
            movie_data  = movie.model_dump()
            existing_movie.update(movie_data)
            return existing_movie
        
    
    raise HTTPException(status_code=404, detail="Movie not found")

@app.delete("/movies/{movie_id}")
def delete_movie(movie_id: int):
    for each_movie in movies:
        if movie_id == each_movie["id"]:
            movies.remove(each_movie)  
            return {"message":"Movie deleted Successfully"}
        
    raise HTTPException(status_code=404, detail= "Movie not found")


            
                 
   
    
            
    