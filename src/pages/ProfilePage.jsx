import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../contexts/AuthContext";
import {
  getFavoritesCount,
  getFavorites,
  setFavoritesCount,
} from "../services/favoritesService";
import { getRatingsStats } from "../services/ratingService";
import styles from "./ProfilePage.module.css";

function ProfilePage() {
  const { isAuthenticated, user, loading, logout } = useAuth();
  const navigate = useNavigate();
  // Ініціалізуємо значенням з localStorage для уникнення "мигання"
  const [actualFavoritesCount, setActualFavoritesCount] = useState(() => {
    return isAuthenticated ? getFavoritesCount() : 0;
  });
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);

  // Стан для статистики рейтингів
  const [ratingsStats, setRatingsStats] = useState(() => {
    return getRatingsStats();
  });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated && user) {
      const fetchFavoritesCount = async () => {
        setIsLoadingFavorites(true);
        try {
          // Отримуємо актуальні дані з API
          const favoritesResult = await getFavorites(1);
          const actualCount = favoritesResult?.totalCount || 0;

          console.log("ProfilePage: Favorites data:", {
            favoritesResult,
            actualCount,
            totalCount: favoritesResult?.totalCount,
            resultsLength: favoritesResult?.results?.length,
          });

          // Плавне оновлення лічільника
          setActualFavoritesCount(actualCount);

          // Також оновлюємо localStorage для синхронізації
          setFavoritesCount(actualCount);

          // Оновлюємо статистику рейтингів
          setRatingsStats(getRatingsStats());
        } catch (error) {
          console.error("Failed to fetch favorites count:", error);
          // Якщо API недоступне, залишаємо поточне значення
          // (воно вже завантажено з localStorage)
        } finally {
          setIsLoadingFavorites(false);
        }
      };

      fetchFavoritesCount();
    } else {
      // Скидаємо лічильник при виході з акаунту
      setActualFavoritesCount(0);
    }
  }, [isAuthenticated, user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Oval color="#646cff" secondaryColor="#242424" height={50} width={50} />
        <span>Завантаження профілю...</span>
      </div>
    );
  }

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
            <span
              className={`${styles.statNumber} ${
                isLoadingFavorites ? styles.loading : ""
              }`}
            >
              {isLoadingFavorites ? (
                <span className={styles.loadingDots}>⟳</span>
              ) : (
                <span key={actualFavoritesCount} className={styles.countNumber}>
                  {actualFavoritesCount}
                </span>
              )}
            </span>
            <span className={styles.statLabel}>Обрані фільми</span>
          </div>

          <Link to="/my-ratings" className={styles.statItemLink}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                {ratingsStats.totalRated}
              </span>
              <span className={styles.statLabel}>Оцінені фільми</span>
            </div>
          </Link>

          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {ratingsStats.totalRated > 0 ? ratingsStats.averageRating : "-"}
            </span>
            <span className={styles.statLabel}>Середня оцінка</span>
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
          <Link to="/my-ratings" className={styles.ratingsButton}>
            <span className={styles.ratingsIcon}>⭐</span>
            Переглянути всі оцінки
          </Link>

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
