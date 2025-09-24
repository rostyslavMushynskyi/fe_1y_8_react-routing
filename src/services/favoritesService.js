import {
  getFavoriteMovies,
  addToFavorites,
  removeFromFavorites,
  isMovieFavorite,
  authStorage,
} from "./authService";

export async function getFavorites(page = 1) {
  const sessionId = authStorage.getSessionId();
  if (!sessionId) {
    throw new Error("User not authenticated");
  }
  return await getFavoriteMovies(sessionId, page);
}

export async function addMovieToFavorites(movie) {
  const sessionId = authStorage.getSessionId();
  if (!sessionId) {
    throw new Error("User not authenticated");
  }

  const result = await addToFavorites(sessionId, movie.id);

  if (result.success) {
    localStorage.setItem(
      "favorites_count",
      (getFavoritesCount() + 1).toString()
    );
  }

  return result;
}

export async function removeMovieFromFavorites(movieId) {
  const sessionId = authStorage.getSessionId();
  if (!sessionId) {
    throw new Error("User not authenticated");
  }

  const result = await removeFromFavorites(sessionId, movieId);

  if (result.success) {
    const count = Math.max(0, getFavoritesCount() - 1);
    localStorage.setItem("favorites_count", count.toString());
  }

  return result;
}

export async function toggleMovieFavorite(movie, currentIsFavorite) {
  if (currentIsFavorite) {
    return await removeMovieFromFavorites(movie.id);
  } else {
    return await addMovieToFavorites(movie);
  }
}

export async function checkIsFavorite(movieId) {
  const sessionId = authStorage.getSessionId();
  if (!sessionId) {
    return false;
  }

  return await isMovieFavorite(sessionId, movieId);
}

export function getFavoritesCount() {
  const count = localStorage.getItem("favorites_count");
  return count ? parseInt(count, 10) : 0;
}

export function setFavoritesCount(count) {
  localStorage.setItem("favorites_count", count.toString());
}

export function clearFavoritesData() {
  localStorage.removeItem("favorites_count");
}
