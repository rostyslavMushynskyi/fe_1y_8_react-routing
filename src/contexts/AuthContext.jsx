import { createContext, useContext, useReducer, useEffect } from "react";
import PropTypes from "prop-types";
import {
  isAuthenticated,
  authStorage,
  getAccountDetails,
  logout as logoutService,
} from "../services/authService";
import { clearFavoritesData } from "../services/favoritesService";

// Створюємо контекст
const AuthContext = createContext();

// Початковий стан авторизації
const initialState = {
  isAuthenticated: false,
  user: null,
  sessionId: null,
  loading: true,
  error: null,
};

// Типи дій для reducer
const AUTH_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_ERROR: "LOGIN_ERROR",
  LOGOUT: "LOGOUT",
  CLEAR_ERROR: "CLEAR_ERROR",
  UPDATE_USER: "UPDATE_USER",
};

// Reducer для управління станом авторизації
function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        sessionId: action.payload.sessionId,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_ERROR:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        sessionId: null,
        loading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        sessionId: null,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    default:
      return state;
  }
}

// Provider компонент
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Ініціалізація - перевірка збереженої сесії при завантаженні
  useEffect(() => {
    initializeAuth();
  }, []);

  // Функція ініціалізації авторизації
  const initializeAuth = async () => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      // Перевіряємо, чи є збережена сесія
      if (isAuthenticated()) {
        const sessionId = authStorage.getSessionId();
        const userData = authStorage.getUserData();

        if (sessionId && userData) {
          // Якщо дані є в localStorage, використовуємо їх
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: {
              sessionId,
              user: userData,
            },
          });
        } else if (sessionId) {
          // Якщо є тільки sessionId, отримуємо дані користувача з API
          try {
            const userData = await getAccountDetails(sessionId);
            authStorage.setUserData(userData);

            dispatch({
              type: AUTH_ACTIONS.LOGIN_SUCCESS,
              payload: {
                sessionId,
                user: userData,
              },
            });
          } catch (error) {
            // Якщо сесія не валідна, очищаємо дані
            console.error("Session validation failed:", error);
            authStorage.clearAll();
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
          }
        }
      } else {
        // Користувач не авторизований
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    } catch (error) {
      console.error("Auth initialization failed:", error);
      dispatch({
        type: AUTH_ACTIONS.LOGIN_ERROR,
        payload: "Помилка ініціалізації авторизації",
      });
    }
  };

  // Функція входу (викликається після успішної авторизації через TMDb)
  const login = async (sessionId, userData = null) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      let user = userData;

      // Якщо дані користувача не передані, отримуємо їх
      if (!user) {
        user = await getAccountDetails(sessionId);
      }

      // Зберігаємо дані в localStorage
      authStorage.setSessionId(sessionId);
      authStorage.setUserData(user);

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          sessionId,
          user,
        },
      });

      return { success: true };
    } catch (error) {
      console.error("Login failed:", error);
      dispatch({
        type: AUTH_ACTIONS.LOGIN_ERROR,
        payload: error.message || "Помилка входу",
      });
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      await logoutService();
      clearFavoritesData();
      dispatch({ type: AUTH_ACTIONS.LOGOUT });

      return { success: true };
    } catch (error) {
      console.error("Logout failed:", error);
      clearFavoritesData();
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      return { success: false, error: error.message };
    }
  };

  // Функція оновлення даних користувача
  const updateUser = (userData) => {
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: userData,
    });

    // Оновлюємо дані в localStorage
    const currentUser = authStorage.getUserData();
    const updatedUser = { ...currentUser, ...userData };
    authStorage.setUserData(updatedUser);
  };

  // Функція очищення помилок
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Функція перевірки авторизації (синхронна)
  const checkAuth = () => {
    return state.isAuthenticated && !!state.sessionId;
  };

  // Функція отримання поточного користувача
  const getCurrentUser = () => {
    return state.user;
  };

  // Функція отримання session ID
  const getSessionId = () => {
    return state.sessionId;
  };

  // Значення контексту
  const contextValue = {
    // Стан
    ...state,

    // Функції
    login,
    logout,
    updateUser,
    clearError,
    checkAuth,
    getCurrentUser,
    getSessionId,
    initializeAuth,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// Хук для використання контексту авторизації
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

// Експортуємо типи дій для використання в тестах або інших компонентах
export { AUTH_ACTIONS };
