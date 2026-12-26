const API_BASE_URL = "http://127.0.0.1:8000";

// Fetch all movies

export async function getMovies() {
  const response = await fetch(`${API_BASE_URL}/movies`);

  if (!response.ok) {
    throw new Error("Failed to fetch movies");
  }

  return response.json();
}

// Fetch a single movie by ID

export async function getMovieById(movieId) {
  const response = await fetch(
    `${API_BASE_URL}/movies/${movieId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch movie details");
  }

  return response.json();
}
// Get movie poster URL

export function getPosterUrl(movieId) {
  return `${API_BASE_URL}/movies/${movieId}/poster`;
}
// Get movie streaming URL

export function getStreamUrl(movieId) {
  return `${API_BASE_URL}/movies/${movieId}/stream`;
}