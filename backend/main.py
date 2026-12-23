from fastapi import FastAPI
app = FastAPI()

@app.get("/") # decorator (allows to add behaviours to functions).

#now we create a function that returns dictionaries so that fastapi json could read them as key value pairs.

def home():
    return {"message":"Welcome to FangFlix" }





    
