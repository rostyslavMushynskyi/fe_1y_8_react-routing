import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { getTrendingService } from "../services/trendingService";
import { Oval } from "react-loader-spinner";
import FavoriteButton from "../components/FavoriteButton";
import styles from "./HomePage.module.css";

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    getTrendingService()
      .then((res) => {
        setMovies(res.results);
      })
      .catch((err) => {
        console.error("Failed to fetch trending movies:", err);
        setError("Не вдалося завантажити трендові фільми. Спробуйте пізніше.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Функція для отримання URL постера
  const getPosterUrl = (posterPath) => {
    if (!posterPath) return null;
    return `https://image.tmdb.org/t/p/w500${posterPath}`;
  };

  // Функція для отримання року з дати
  const getYear = (dateString) => {
    if (!dateString) return "Невідомо";
    return new Date(dateString).getFullYear();
  };

  // Функція для форматування рейтингу
  const formatRating = (rating) => {
    if (!rating) return "N/A";
    return Math.round(rating * 10) / 10;
  };

  return (
    <div className={styles.homePage}>
      <Helmet>
        <title>MovieRate | Головна</title>
        <meta
          name="description"
          content="Відкрийте для себе найпопулярніші фільми. Трендові новинки кіно, рейтинги та детальна інформація."
        />
      </Helmet>

      <div className={styles.container}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <h1 className={styles.title}>MovieRate</h1>
          <p className={styles.subtitle}>
            Відкрийте для себе найкращі фільми світу. Дізнавайтеся про трендові
            новинки, читайте відгуки та створюйте власну колекцію улюблених
            фільмів.
          </p>
        </section>

        {/* Trending Movies Section */}
        <section>
          <h2 className={styles.sectionTitle}>🔥 Трендові фільми</h2>

          {isLoading && (
            <div className={styles.loadingContainer}>
              <Oval
                color="#4ecdc4"
                secondaryColor="rgba(255, 255, 255, 0.3)"
                height={60}
                width={60}
              />
            </div>
          )}

          {error && (
            <div className={styles.errorContainer}>
              <h3 className={styles.errorTitle}>Упс! Щось пішло не так</h3>
              <p className={styles.errorMessage}>{error}</p>
            </div>
          )}

          {!isLoading && !error && movies.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🎬</div>
              <h3 className={styles.emptyTitle}>Фільми не знайдено</h3>
              <p className={styles.emptyMessage}>
                На жаль, зараз немає доступних трендових фільмів.
              </p>
            </div>
          )}

          {!isLoading && !error && movies.length > 0 && (
            <ul className={styles.moviesGrid}>
              {movies.map((movie) => (
                <li key={movie.id} className={styles.movieCard}>
                  <Link to={`/movie/${movie.id}`} className={styles.movieLink}>
                    <div className={styles.posterContainer}>
                      {getPosterUrl(movie.poster_path) ? (
                        <img
                          src={getPosterUrl(movie.poster_path)}
                          alt={`Постер фільму "${movie.title}"`}
                          className={styles.moviePoster}
                          loading="lazy"
                        />
                      ) : (
                        <div className={styles.posterPlaceholder}>
                          <span>
                            🎬
                            <br />
                            Постер
                            <br />
                            недоступний
                          </span>
                        </div>
                      )}

                      {/* Favorite Button Overlay */}
                      <div
                        className={styles.favoriteOverlay}
                        onClick={(e) => e.preventDefault()}
                      >
                        <FavoriteButton movie={movie} className="small" />
                      </div>
                    </div>

                    <div className={styles.movieInfo}>
                      <h3 className={styles.movieTitle}>{movie.title}</h3>

                      <div className={styles.movieMeta}>
                        <span className={styles.releaseYear}>
                          {getYear(movie.release_date)}
                        </span>

                        <div className={styles.rating}>
                          <span className={styles.star}>⭐</span>
                          <span>{formatRating(movie.vote_average)}</span>
                        </div>
                      </div>

                      {movie.overview && (
                        <p className={styles.movieOverview}>{movie.overview}</p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default HomePage;
