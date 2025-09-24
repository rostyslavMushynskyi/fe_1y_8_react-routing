import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../contexts/AuthContext";
import { initiateAuth, completeAuth } from "../services/authService";
import styles from "./LoginPage.module.css";

function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  // Перевіряємо, чи користувач вже авторизований
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Завершення процесу авторизації
  const handleAuthComplete = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await completeAuth();

      if (result.success) {
        // Оновлюємо глобальний стан авторизації
        await login(result.sessionId, result.userData);
        // Перенаправляємо на головну
        navigate("/", { replace: true });
      } else {
        setError(result.error || "Помилка завершення авторизації");
      }
    } catch (err) {
      setError("Помилка при завершенні авторизації");
      console.error("Auth completion error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [login, navigate]);

  // Перевіряємо, чи повернувся користувач після авторизації
  useEffect(() => {
    const approved = searchParams.get("approved");
    const requestToken = searchParams.get("request_token");

    if (approved === "true" && requestToken) {
      handleAuthComplete();
    }
  }, [searchParams, handleAuthComplete]);

  // Початок процесу авторизації
  const handleLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Генеруємо redirect URL до поточної сторінки
      const redirectUrl = `${window.location.origin}/login`;

      const result = await initiateAuth(redirectUrl);

      if (result.success) {
        // Перенаправляємо користувача на TMDb для авторизації
        window.location.href = result.authUrl;
      } else {
        setError(result.error || "Помилка ініціації авторизації");
      }
    } catch (err) {
      setError("Непередбачена помилка. Спробujte ще раз.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Вхід | MovieRate</title>
      </Helmet>

      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h1 className={styles.title}>Вхід до MovieRate</h1>
          <p className={styles.subtitle}>
            Увійдіть через ваш аккаунт The Movie Database (TMDb) для доступу до
            персональних функцій
          </p>
        </div>

        <div className={styles.features}>
          <h3>З аккаунтом ви зможете:</h3>
          <ul className={styles.featuresList}>
            <li>⭐ Оцінювати фільми</li>
            <li>❤️ Додавати фільми до обраних</li>
            <li>📋 Створювати власні списки фільмів</li>
            <li>
              🔖 Додавати фільми до списку &ldquo;Переглянути пізніше&rdquo;
            </li>
            <li>💬 Залишати відгуки</li>
            <li>🎯 Отримувати персональні рекомендації</li>
          </ul>
        </div>

        {error && (
          <div className={styles.error}>
            <span className={styles.errorIcon}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className={styles.loginSection}>
          {isLoading ? (
            <div className={styles.loading}>
              <Oval
                color="#646cff"
                secondaryColor="#242424"
                height={40}
                width={40}
              />
              <span>Авторизація...</span>
            </div>
          ) : (
            <button
              className={styles.loginButton}
              onClick={handleLogin}
              disabled={isLoading}
            >
              <span className={styles.tmdbIcon}>🎬</span>
              Увійти через TMDb
            </button>
          )}
        </div>

        <div className={styles.info}>
          <p className={styles.infoText}>
            Не маєте аккаунту TMDb?{" "}
            <a
              href="https://www.themoviedb.org/signup"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.signupLink}
            >
              Зареєструйтесь безкоштовно
            </a>
          </p>

          <div className={styles.securityNote}>
            <span className={styles.securityIcon}>🔒</span>
            <span>
              Ми не зберігаємо ваші паролі. Авторизація відбувається безпечно
              через офіційний сайт TMDb.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
