import axios from "axios";

export function createRequestToken() {
  return axios.get("/authentication/token/new").then((response) => {
    return {
      success: response.data.success,
      token: response.data.request_token,
      expiresAt: response.data.expires_at,
    };
  });
}

export function getAuthorizationUrl(requestToken, redirectUrl = null) {
  const baseUrl = `https://www.themoviedb.org/authenticate/${requestToken}`;

  if (redirectUrl) {
    return `${baseUrl}?redirect_to=${encodeURIComponent(redirectUrl)}`;
  }

  return baseUrl;
}

export function createSession(requestToken) {
  return axios
    .post("/authentication/session/new", {
      request_token: requestToken,
    })
    .then((response) => {
      return {
        success: response.data.success,
        sessionId: response.data.session_id,
      };
    });
}

export function deleteSession(sessionId) {
  return axios
    .delete("/authentication/session", {
      data: {
        session_id: sessionId,
      },
    })
    .then((response) => {
      return {
        success: response.data.success,
      };
    });
}

export function validateApiKey() {
  return axios.get("/authentication").then((response) => {
    return {
      success: response.data.success,
      statusCode: response.data.status_code,
      statusMessage: response.data.status_message,
    };
  });
}

export function getAccountDetails(sessionId) {
  return axios
    .get("/account", {
      params: {
        session_id: sessionId,
      },
    })
    .then((response) => {
      console.log("Account details from API:", response.data);
      return response.data;
    });
}

export function getMovieAccountStates(movieId, sessionId) {
  return axios
    .get(`/movie/${movieId}/account_states`, {
      params: {
        session_id: sessionId,
      },
    })
    .then((response) => response.data);
}

export const authStorage = {
  setSessionId(sessionId) {
    localStorage.setItem("tmdb_session_id", sessionId);
  },

  getSessionId() {
    return localStorage.getItem("tmdb_session_id");
  },

  removeSessionId() {
    localStorage.removeItem("tmdb_session_id");
  },

  setRequestToken(token) {
    localStorage.setItem("tmdb_request_token", token);
  },

  getRequestToken() {
    return localStorage.getItem("tmdb_request_token");
  },

  removeRequestToken() {
    localStorage.removeItem("tmdb_request_token");
  },

  setUserData(userData) {
    localStorage.setItem("tmdb_user_data", JSON.stringify(userData));
  },

  getUserData() {
    const userData = localStorage.getItem("tmdb_user_data");
    return userData ? JSON.parse(userData) : null;
  },

  removeUserData() {
    localStorage.removeItem("tmdb_user_data");
  },

  clearAll() {
    this.removeSessionId();
    this.removeRequestToken();
    this.removeUserData();
  },
};

export function isAuthenticated() {
  return !!authStorage.getSessionId();
}

export async function initiateAuth(redirectUrl) {
  try {
    const tokenData = await createRequestToken();

    if (!tokenData.success) {
      throw new Error("Failed to create request token");
    }

    authStorage.setRequestToken(tokenData.token);
    const authUrl = getAuthorizationUrl(tokenData.token, redirectUrl);

    return {
      success: true,
      authUrl,
      token: tokenData.token,
      expiresAt: tokenData.expiresAt,
    };
  } catch (error) {
    console.error("Auth initiation failed:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function completeAuth() {
  try {
    const requestToken = authStorage.getRequestToken();

    if (!requestToken) {
      throw new Error("No request token found");
    }

    // Створюємо session
    const sessionData = await createSession(requestToken);

    if (!sessionData.success) {
      throw new Error("Failed to create session");
    }

    // Зберігаємо session ID
    authStorage.setSessionId(sessionData.sessionId);

    // Отримуємо дані користувача
    const userData = await getAccountDetails(sessionData.sessionId);
    authStorage.setUserData(userData);

    // Очищаємо тимчасовий token
    authStorage.removeRequestToken();

    return {
      success: true,
      sessionId: sessionData.sessionId,
      userData,
    };
  } catch (error) {
    console.error("Auth completion failed:", error);
    // Очищаємо всі дані у випадку помилки
    authStorage.clearAll();
    return {
      success: false,
      error: error.message,
    };
  }
}

// Logout користувача
export async function logout() {
  try {
    const sessionId = authStorage.getSessionId();

    if (sessionId) {
      // Видаляємо сесію на сервері
      await deleteSession(sessionId);
    }

    // Очищаємо локальні дані
    authStorage.clearAll();

    return { success: true };
  } catch (error) {
    console.error("Logout failed:", error);
    // Навіть у випадку помилки очищаємо локальні дані
    authStorage.clearAll();
    return { success: false, error: error.message };
  }
}

// ========== ФУНКЦІЇ РОБОТИ З УЛЮБЛЕНИМИ ФІЛЬМАМИ ==========

// Допоміжна функція для отримання account_id
function getAccountId() {
  const userData = authStorage.getUserData();
  return userData?.id || null;
}

// Отримання списку улюблених фільмів
export function getFavoriteMovies(sessionId, page = 1) {
  const accountId = getAccountId();
  if (!accountId) {
    return Promise.reject(new Error("User account ID not found"));
  }
  return axios
    .get(`/account/${accountId}/favorite/movies`, {
      params: {
        session_id: sessionId,
        page: page,
        sort_by: "created_at.desc",
      },
    })
    .then((response) => {
      return {
        totalCount: response.data.total_results,
        totalPages: response.data.total_pages,
        results: response.data.results,
        page: response.data.page,
      };
    });
}

// Додавання/видалення фільму з улюблених
export function toggleFavoriteMovie(sessionId, movieId, favorite) {
  const accountId = getAccountId();
  console.log("AuthService toggleFavoriteMovie:", {
    sessionId: sessionId ? "✅ Present" : "❌ Missing",
    accountId,
    movieId,
    favorite,
  });

  if (!accountId) {
    console.error("❌ User account ID not found");
    return Promise.reject(new Error("User account ID not found"));
  }

  const url = `/account/${accountId}/favorite`;
  const data = {
    media_type: "movie",
    media_id: movieId,
    favorite: favorite,
  };

  console.log("Making API request:", { url, data, sessionId });

  return axios
    .post(url, data, {
      params: {
        session_id: sessionId,
      },
    })
    .then((response) => {
      console.log("API Response:", response.data);
      return {
        success: response.data.success,
        statusCode: response.data.status_code,
        statusMessage: response.data.status_message,
      };
    })
    .catch((error) => {
      console.error("API Error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    });
}

// Додавання фільму до улюблених
export function addToFavorites(sessionId, movieId) {
  return toggleFavoriteMovie(sessionId, movieId, true);
}

// Видалення фільму з улюблених
export function removeFromFavorites(sessionId, movieId) {
  return toggleFavoriteMovie(sessionId, movieId, false);
}

// Перевірка, чи фільм у улюблених (використовуємо існуючу функцію getMovieAccountStates)
export async function isMovieFavorite(sessionId, movieId) {
  try {
    const accountStates = await getMovieAccountStates(movieId, sessionId);
    return accountStates.favorite || false;
  } catch (error) {
    console.error("Failed to check favorite status:", error);
    return false;
  }
}
