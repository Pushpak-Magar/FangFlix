# FangFlix

FangFlix is a private streaming app I'm building for my own movie collection. I want to browse posters on my phone, pick a movie stored on my laptop, and resume it later from the same scene. The interface will pair a dark, cinematic layout with crimson accents and a signature fang logo.

## Project status

**Early development.** I've initialized the Git repository and set up a Python 3.11 virtual environment. The app isn't runnable yet.

My first milestone is to stream one local movie through a Python server. I'll test it by opening the video in a browser, pausing it, and jumping to a scene near the end without waiting for the entire file to download.

## Why I'm building it

I want to learn how a streaming service works by building each part myself, from the API that serves a video to the player that requests it. Once local playback works, I'll build the catalogue, connect the frontend to the database through the API, and learn how to test and deploy the app.

## First release

The first version will support movies and one private account. I'll use the same account to watch movies and manage the library.

- [ ] **Playback** — Play, pause, skip to a scene, adjust the volume, and switch to fullscreen.
- [ ] **Library imports** — Upload a movie through the dashboard or scan a folder on the server for existing videos.
- [ ] **Catalogue management** — Add and edit movie details, upload posters, and remove entries from the catalogue.
- [ ] **Browsing** — Search by title, filter by genre, and view a movie's description, release year, and runtime.
- [ ] **Private access** — Require sign-in to browse, stream, or manage movies.
- [ ] **Continue Watching** — Save playback progress and resume on another device.
- [ ] **My List and history** — Save movies for later and revisit previously watched titles.

## Planned technology stack

| Component | Technology | Purpose |
| --- | --- | --- |
| Frontend | HTML, CSS, JavaScript | Display the catalogue and browser video player |
| Backend | Python, FastAPI, Uvicorn | Run the web server and handle API requests |
| Streaming | HTTP range requests | Send the portion of a video the player needs |
| Database | PostgreSQL | Store movie details, file locations, watchlists, and playback progress |
| Media storage | Local file system | Keep video files and posters on the laptop |

## Beyond the first release

Next I'll add web series with seasons and episodes, followed by separate user accounts. Later goals include subtitles, adaptive video quality, and synchronized watch parties.

I'll explore Docker, automated testing, CI/CD, and load balancing as the project grows. Hosting decisions will come after the local version works.
