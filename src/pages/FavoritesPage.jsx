import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../contexts/AuthContext";
import { getFavorites } from "../services/favoritesService";
import FavoriteButton from "../components/FavoriteButton";
import styles from "./FavoritesPage.module.css";

function FavoritesPage() {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadFavorites = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getFavorites(1);
      setFavorites(result.results);
      setFilteredFavorites(result.results);
    } catch (err) {
      console.error("Failed to load favorites:", err);
      setError("Не вдалося завантажити улюблені фільми. Спробуйте пізніше.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites();
    }
  }, [isAuthenticated, loadFavorites]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = favorites.filter(
        (movie) =>
          movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          movie.original_title
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          movie.overview?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredFavorites(filtered);
    } else {
      setFilteredFavorites(favorites);
    }
  }, [searchQuery, favorites]);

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

  // Обробка пошуку
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Очищення пошуку
  const clearSearch = () => {
    setSearchQuery("");
  };

  // Обробка зміни статусу улюбленого фільму
  const handleFavoriteToggle = (movieId, isFavorite) => {
    // Якщо фільм більше не улюблений, видаляємо його зі списку
    if (!isFavorite) {
      setFavorites((prev) => prev.filter((movie) => movie.id !== movieId));
      setFilteredFavorites((prev) =>
        prev.filter((movie) => movie.id !== movieId)
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.favoritesPage}>
        <Helmet>
          <title>Улюблені фільми | MovieRate</title>
          <meta
            name="description"
            content="Переглядайте та керуйте своїми улюбленими фільмами"
          />
        </Helmet>

        <div className={styles.container}>
          <div className={styles.authPrompt}>
            <div className={styles.authIcon}>🔒</div>
            <h2 className={styles.authTitle}>Увійдіть в акаунт</h2>
            <p className={styles.authMessage}>
              Щоб переглядати та керувати улюбленими фільмами, потрібно увійти в
              акаунт.
            </p>
            <Link to="/login" className={styles.loginButton}>
              Увійти в акаунт
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.favoritesPage}>
      <Helmet>
        <title>Мої улюблені фільми | MovieRate</title>
        <meta
          name="description"
          content="Переглядайте та керуйте своїми улюбленими фільмами на MovieRate"
        />
      </Helmet>

      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <h1 className={styles.title}>Мої улюблені фільми</h1>
          <p className={styles.subtitle}>
            Ваша персональна колекція найкращих фільмів
          </p>
        </header>

        {/* Search Section */}
        <div className={styles.searchSection}>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Пошук в улюблених фільмах..."
              value={searchQuery}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className={styles.clearButton}
                aria-label="Очистити пошук"
              >
                ✕
              </button>
            )}
          </div>

          {searchQuery && (
            <p className={styles.searchResults}>
              Знайдено: {filteredFavorites.length} фільм(ів)
            </p>
          )}
        </div>

        {/* Loading State */}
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

        {/* Error State */}
        {error && (
          <div className={styles.errorContainer}>
            <h3 className={styles.errorTitle}>Упс! Щось пішло не так</h3>
            <p className={styles.errorMessage}>{error}</p>
            <button onClick={loadFavorites} className={styles.retryButton}>
              Спробувати знову
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading &&
          !error &&
          filteredFavorites.length === 0 &&
          !searchQuery && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>💙</div>
              <h3 className={styles.emptyTitle}>Улюблені фільми відсутні</h3>
              <p className={styles.emptyMessage}>
                Ви ще не додали жодного фільму до улюблених. Досліджуйте фільми
                та додавайте найкращі!
              </p>
              <Link to="/" className={styles.exploreButton}>
                Дослідити фільми
              </Link>
            </div>
          )}

        {/* No Search Results */}
        {!isLoading &&
          !error &&
          filteredFavorites.length === 0 &&
          searchQuery && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🔍</div>
              <h3 className={styles.emptyTitle}>Нічого не знайдено</h3>
              <p className={styles.emptyMessage}>
                За запитом &ldquo;{searchQuery}&rdquo; не знайдено жодного
                фільму в ваших улюблених.
              </p>
              <button onClick={clearSearch} className={styles.exploreButton}>
                Показати всі улюблені
              </button>
            </div>
          )}

        {/* Movies Grid */}
        {!isLoading && !error && filteredFavorites.length > 0 && (
          <section className={styles.moviesSection}>
            <div className={styles.moviesHeader}>
              <h2 className={styles.sectionTitle}>
                {searchQuery
                  ? `Результати пошуку (${filteredFavorites.length})`
                  : `Улюблені фільми (${filteredFavorites.length})`}
              </h2>
            </div>

            <ul className={styles.moviesGrid}>
              {filteredFavorites.map((movie) => (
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

                  {/* Favorite Button */}
                  <div
                    className={styles.favoriteButtonContainer}
                    onClick={(e) => e.preventDefault()}
                  >
                    <FavoriteButton
                      movie={movie}
                      className="small"
                      onToggle={(isFavorite) =>
                        handleFavoriteToggle(movie.id, isFavorite)
                      }
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default FavoritesPage;
