import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../contexts/AuthContext";
import { getFavoritesCount } from "../services/favoritesService";
import styles from "./ProfilePage.module.css";

function ProfilePage() {
  const { isAuthenticated, user, loading, logout } = useAuth();
  const navigate = useNavigate();

  // Перенаправляємо неавторизованих користувачів
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  // Обробка виходу
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Показуємо завантаження
  if (loading) {
    return (
      <div className={styles.loading}>
        <Oval color="#646cff" secondaryColor="#242424" height={50} width={50} />
        <span>Завантаження профілю...</span>
      </div>
    );
  }

  // Якщо користувач не авторизований, показуємо пусту сторінку
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Профіль | MovieRate</title>
      </Helmet>

      <div className={styles.profileCard}>
        <div className={styles.header}>
          <div className={styles.avatarSection}>
            {user.avatar?.gravatar?.hash ? (
              <img
                src={`https://www.gravatar.com/avatar/${user.avatar.gravatar.hash}?s=150`}
                alt={user.username}
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatarPlaceholder}>
                <span>{user.username?.charAt(0).toUpperCase() || "U"}</span>
              </div>
            )}
          </div>

          <div className={styles.userInfo}>
            <h1 className={styles.username}>{user.username}</h1>
            {user.name && <p className={styles.realName}>{user.name}</p>}
            <p className={styles.userId}>ID: {user.id}</p>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {getFavoritesCount() || user.total_favorite_movies || 0}
            </span>
            <span className={styles.statLabel}>Обрані фільми</span>
          </div>

          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {user.total_rated_movies || 0}
            </span>
            <span className={styles.statLabel}>Оцінені фільми</span>
          </div>

          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {user.total_movie_watchlist || 0}
            </span>
            <span className={styles.statLabel}>До перегляду</span>
          </div>
        </div>

        <div className={styles.accountInfo}>
          <h3>Інформація про аккаунт</h3>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Країна:</span>
              <span className={styles.infoValue}>
                {user.iso_3166_1 || "Не вказано"}
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Мова:</span>
              <span className={styles.infoValue}>
                {user.iso_639_1 || "Не вказано"}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.logoutButton} onClick={handleLogout}>
            <span className={styles.logoutIcon}>🚪</span>
            Вийти з аккаунту
          </button>
        </div>

        <div className={styles.tmdbLink}>
          <a
            href={`https://www.themoviedb.org/u/${user.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.tmdbProfileLink}
          >
            <span className={styles.tmdbIcon}>🎬</span>
            Переглянути профіль на TMDb
          </a>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
