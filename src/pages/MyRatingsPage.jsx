import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../contexts/AuthContext";
import {
  getRatedMovies,
  removeMovieRating,
  getRatingsStats,
} from "../services/ratingService";
import { getMoviesDetails } from "../services/moviesService";
import styles from "./MyRatingsPage.module.css";

function MyRatingsPage() {
  const { isAuthenticated, loading } = useAuth();
  const [ratedMovies, setRatedMovies] = useState([]);
  const [moviesDetails, setMoviesDetails] = useState({});
  const [isLoadingMovies, setIsLoadingMovies] = useState(false);
  const [sortBy, setSortBy] = useState("ratedAt"); // "ratedAt", "rating", "title"
  const [sortOrder, setSortOrder] = useState("desc"); // "asc", "desc"
  const [stats, setStats] = useState(null);

  // Завантаження списку оцінених фільмів
  useEffect(() => {
    if (isAuthenticated) {
      const ratings = getRatedMovies();
      setRatedMovies(ratings);
      setStats(getRatingsStats());
    }
  }, [isAuthenticated]);

  // Завантаження деталей фільмів з API
  useEffect(() => {
    const fetchMoviesDetails = async () => {
      if (ratedMovies.length === 0) return;

      setIsLoadingMovies(true);
      try {
        const details = {};

        // Завантажуємо деталі по одному (можна оптимізувати)
        for (const movie of ratedMovies) {
          if (!moviesDetails[movie.movieId]) {
            try {
              const movieData = await getMoviesDetails(movie.movieId);
              details[movie.movieId] = movieData;
            } catch (error) {
              console.error(`Failed to load movie ${movie.movieId}:`, error);
              // Якщо не вдалося завантажити, створюємо мінімальний об'єкт
              details[movie.movieId] = {
                id: movie.movieId,
                title: movie.title || `Фільм ID: ${movie.movieId}`,
                poster_path: null,
                release_date: null,
              };
            }
          }
        }

        setMoviesDetails((prev) => ({ ...prev, ...details }));
      } catch (error) {
        console.error("Error fetching movies details:", error);
      } finally {
        setIsLoadingMovies(false);
      }
    };

    fetchMoviesDetails();
  }, [ratedMovies]);

  // Обробка видалення рейтингу
  const handleRemoveRating = async (movieId) => {
    try {
      await removeMovieRating(movieId);
      setRatedMovies((prev) =>
        prev.filter((movie) => movie.movieId !== movieId)
      );
      setStats(getRatingsStats());
    } catch (error) {
      console.error("Failed to remove rating:", error);
    }
  };

  // Сортування фільмів
  const sortedMovies = [...ratedMovies].sort((a, b) => {
    let aValue, bValue;

    switch (sortBy) {
      case "rating":
        aValue = a.rating;
        bValue = b.rating;
        break;
      case "title":
        aValue = moviesDetails[a.movieId]?.title || a.title || "";
        bValue = moviesDetails[b.movieId]?.title || b.title || "";
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      case "ratedAt":
      default:
        aValue = new Date(a.ratedAt);
        bValue = new Date(b.ratedAt);
        break;
    }

    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("uk-UA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <Oval color="#007bff" height={50} width={50} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <h1>Доступ заборонено</h1>
        <p>Для перегляду оцінок потрібно увійти в систему.</p>
        <Link to="/login">Увійти</Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Мої оцінки - MovieRate</title>
        <meta
          name="description"
          content="Перегляд всіх фільмів, які ви оцінили"
        />
      </Helmet>

      <div className={styles.header}>
        <h1 className={styles.title}>Мої оцінки фільмів</h1>

        {stats && (
          <div className={styles.statsBar}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>{stats.totalRated}</span>
              <span className={styles.statLabel}>фільмів оцінено</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>{stats.averageRating}</span>
              <span className={styles.statLabel}>середня оцінка</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>{stats.highestRating}</span>
              <span className={styles.statLabel}>найвища оцінка</span>
            </div>
          </div>
        )}
      </div>

      {ratedMovies.length === 0 ? (
        <div className={styles.emptyState}>
          <h2>Ви ще не оцінили жодного фільму</h2>
          <p>Почніть оцінювати фільми, щоб побачити їх тут!</p>
          <Link to="/movies" className={styles.exploreButton}>
            Знайти фільми
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.controls}>
            <div className={styles.sortControls}>
              <label htmlFor="sortBy">Сортувати по:</label>
              <select
                id="sortBy"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="ratedAt">Даті оцінки</option>
                <option value="rating">Оцінці</option>
                <option value="title">Назві</option>
              </select>

              <button
                className={styles.sortOrderButton}
                onClick={() =>
                  setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
                }
                title={`Сортування ${
                  sortOrder === "asc" ? "за зростанням" : "за спаданням"
                }`}
              >
                {sortOrder === "asc" ? "↑" : "↓"}
              </button>
            </div>
          </div>

          {isLoadingMovies && (
            <div className={styles.loadingMovies}>
              <Oval color="#007bff" height={30} width={30} />
              <span>Завантаження деталей фільмів...</span>
            </div>
          )}

          <div className={styles.moviesList}>
            {sortedMovies.map((movie) => {
              const movieDetails = moviesDetails[movie.movieId];

              return (
                <div key={movie.movieId} className={styles.movieCard}>
                  <Link
                    to={`/movie/${movie.movieId}`}
                    className={styles.movieLink}
                  >
                    <div className={styles.posterContainer}>
                      {movieDetails?.poster_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w200${movieDetails.poster_path}`}
                          alt={`Постер фільму "${movieDetails.title}"`}
                          className={styles.poster}
                        />
                      ) : (
                        <div className={styles.posterPlaceholder}>🎬</div>
                      )}
                    </div>
                  </Link>

                  <div className={styles.movieInfo}>
                    <Link
                      to={`/movie/${movie.movieId}`}
                      className={styles.titleLink}
                    >
                      <h3 className={styles.movieTitle}>
                        {movieDetails?.title ||
                          movie.title ||
                          `Фільм ID: ${movie.movieId}`}
                      </h3>
                    </Link>

                    {movieDetails?.release_date && (
                      <p className={styles.releaseDate}>
                        {new Date(movieDetails.release_date).getFullYear()}
                      </p>
                    )}

                    <div className={styles.ratingInfo}>
                      <div className={styles.userRating}>
                        <span className={styles.ratingStars}>⭐</span>
                        <span className={styles.ratingValue}>
                          {movie.rating}/10
                        </span>
                      </div>

                      <div className={styles.ratingDate}>
                        Оцінено {formatDate(movie.ratedAt)}
                      </div>
                    </div>

                    <button
                      className={styles.removeButton}
                      onClick={() => handleRemoveRating(movie.movieId)}
                      title="Видалити оцінку"
                    >
                      ❌ Видалити оцінку
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default MyRatingsPage;
