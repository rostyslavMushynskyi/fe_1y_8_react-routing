# MovieRate React Routing App - Інструкції для AI Агентів

## Огляд Проекту

Це повнофункціональний React SPA додаток кінобази даних з автентифікацією користувачів. Додаток інтегрується з The Movie Database (TMDb) API для отримання даних про фільми та забезпечує повний цикл авторизації користувачів, управління улюбленими фільмами, пошук та детальний перегляд інформації про фільми з акторським складом, відгуками та трейлерами.

## Архітектура та Потік Даних

### Основна Структура

- **Точка Входу**: `src/main.jsx` → `App.jsx` з React Router та AuthProvider
- **Макет**: `SharedLayout` обгортає всі маршрути з динамічною `Navbar` (залежить від стану автентифікації)
- **Автентифікація**: Context-based стан управління з `AuthContext` + `useReducer`
- **Маршрутизація**: Комплексна система з публічними та приватними маршрутами
- **API Шар**: Централізоване налаштування axios в `config/axios.js` з Bearer токен автентифікацією
- **Сервіси**: Модульна архітектура з окремими сервісами для різних доменів

### Повна Структура Маршрутів

```jsx
<AuthProvider>
  <Routes>
    <Route element={<SharedLayout />}>
      <Route path="/" element={<HomePage />} /> // Трендові фільми
      <Route path="/movies" element={<MoviesPage />} /> // Пошук фільмів
      <Route path="/favorites" element={<FavoritesPage />} /> // Улюблені
      (приватний)
      <Route path="/login" element={<LoginPage />} /> // TMDb OAuth авторизація
      <Route path="/profile" element={<ProfilePage />} /> // Профіль користувача
      (приватний)
      <Route path="/movie/:movieId" element={<MovieDetailsPage />}>
        <Route path="reviews" element={<ReviewsPage />} /> // Відгуки про фільм
        <Route path="cast" element={<CastPage />} /> // Акторський склад
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
</AuthProvider>
```

### Автентифікація та Управління Станом

**AuthContext Architecture:**

- **State Management**: `useReducer` з `AUTH_ACTIONS` для комплексного управління станом
- **Persistent Sessions**: Автоматичне відновлення сесій через `localStorage`
- **OAuth Flow**: Повний TMDb OAuth2 потік з redirect handling
- **Protected Routes**: Автоматичне перенаправлення неавторизованих користувачів

```javascript
// AuthContext State Shape
{
  isAuthenticated: boolean,
  user: TMDbUserObject,
  sessionId: string,
  loading: boolean,
  error: string|null
}
```

**Сервісна Архітектура:**

- `authService.js` - Повний OAuth потік, управління сесіями, збереження в localStorage
- `favoritesService.js` - CRUD операції з улюбленими фільмами + localStorage синхронізація
- `moviesService.js` - Пошук фільмів, деталі, акторський склад, відгуки, відео
- `trendingService.js` - Трендові фільми для головної сторінки## Конвенції Розробки

### Патерни Компонентів

- **Функціональні Компоненти**: Всі компоненти використовують хуки React, немає класових компонентів
- **PropTypes**: Всюди використовується строга валідація пропсів
- **CSS Модулі**: Кожен компонент має власний `.module.css` файл з ізольованими стилями
- **Навігація**: `NavbarLink` - кастомний wrapper навколо `NavLink` з активними станами
- **Conditional Rendering**: Динамічна навігація залежно від стану автентифікації

### Управління Станом

- **Глобальний Стан**: `AuthContext` з `useReducer` для користувача та автентифікації
- **URL Стан**: Пошук та пагінація синхронізовані з URL через `useSearchParams`
- **Локальний Стан**: Кожна сторінка управляє власними loading/error станами
- **Persistent State**: Критичні дані (сесії, улюблені) зберігаються в `localStorage`
- **API State Sync**: Регулярна синхронізація між API даними та localStorage

### Ключові Хуки та Патерни

**Custom Hooks:**

- `useAuth()` - Доступ до стану автентифікації та методів

**State Patterns:**

```javascript
// Loading + Error Pattern (всюди)
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);

// API Call Pattern
setIsLoading(true);
try {
  const result = await apiCall();
  setData(result);
} catch (err) {
  setError(err.message);
} finally {
  setIsLoading(false);
}
```

### Патерн Сервісного Шару

Сервіси повертають трансформовані дані, а не сирі API відповіді:

```javascript
// Трансформуємо структуру API відповіді
return {
  totalCount: res.data.total_results,
  totalPages: res.data.total_pages,
  results: res.data.results,
  page: res.data.page,
};
```

### Стани Завантаження

- Використовуйте `react-loader-spinner` з компонентом `<Oval />`
- Патерн: `setIsLoading(true)` → API виклик → `.finally(() => setIsLoading(false))`

## Робочий Процес Розробки

### Доступні Скрипти

- `npm run dev` - Запуск Vite dev сервера
- `npm run db` - Запуск json-server для mock даних (`db.json`) з затримкою 350мс
- `npm run build` - Продакшн збірка
- `npm run lint` - ESLint з React-специфічними правилами

### Налаштування Локальної Розробки

1. Додаток використовує **подвійні джерела даних**: TMDb API для реальних даних ТА локальний `json-server` для розробки
2. Запускайте `npm run db` разом з `npm run dev` для повного досвіду розробки
3. Mock дані в `db.json` містять український контент для тестування

### Організація Файлів

- **Pages**: Основні компоненти маршрутів в `src/pages/`
  - `HomePage.jsx` - Трендові фільми
  - `MoviesPage.jsx` - Пошук з пагінацією
  - `MovieDetailsPage.jsx` - Деталі фільму з вкладеними маршрутами
  - `LoginPage.jsx` - TMDb OAuth авторизація
  - `ProfilePage.jsx` - Профіль користувача з статистикою
  - `FavoritesPage.jsx` - Управління улюбленими фільмами
  - `CastPage.jsx`, `ReviewsPage.jsx` - Вкладені сторінки
- **Components**: Переиспользуемые UI компоненти з CSS модулями
  - `Navbar.jsx` - Динамічна навігація
  - `NavbarLink.jsx` - Кастомний навігаційний лінк
  - `FavoriteButton.jsx` - Інтерактивна кнопка улюблених
  - `TrailerPlayer.jsx` - YouTube відеоплеєр
  - `Searchbar.jsx` - Компонент пошуку
- **Services**: Модульна API логіка в `src/services/`
- **Contexts**: React Context providers в `src/contexts/`
- **Config**: Глобальні налаштування в `src/config/`
- **Layouts**: Layout компоненти в `src/layouts/`

## Ключові Точки Інтеграції

### Інтеграція з TMDb API

**Основні Endpoints:**

- Базовий URL: `https://api.themoviedb.org/3`
- Автентифікація: Bearer токен налаштований глобально в `axios.js`
- Пошук: `/search/movie`
- Деталі: `/movie/{id}`
- Акторський склад: `/movie/{id}/credits`
- Відгуки: `/movie/{id}/reviews`
- Відео/трейлери: `/movie/{id}/videos`
- Трендові: `/trending/movie/day`

**Авторизація:**

- OAuth 2.0 flow через TMDb
- Request Token → User Authorization → Session ID
- Persistent sessions через localStorage
- Account details та favorites API

### Інтеграція з React Router

- Використовує `useSearchParams` для збереження стану пошуку в URL
- Вкладена маршрутизація для деталей фільму з під-сторінками акторів/відгуків
- Компоненти `Link` для навігації підтримують SPA поведінку

### Пагінація

- Бібліотека `react-paginate` для результатів пошуку
- Стан сторінки синхронізований з URL параметрами
- API виклики оновлюють як стан пагінації, так і URL

## Загальні Патерни для Дотримання

### Реалізація Пошуку

Завжди синхронізуйте стан пошуку з URL за допомогою `useSearchParams`:

```javascript
const [searchParams, setSearchParams] = useSearchParams({
  query: "",
  page: 1,
});
```

### Обробка Помилок

Сервіси не включають обробку помилок - компоненти повинні обгортати API виклики в try/catch або використовувати `.catch()`

### Іменування CSS Модулів

Використовуйте описові назви класів у CSS модулях та імпортуйте як об'єкт `styles`:

```javascript
import styles from "./ComponentName.module.css";
```

## Ключові Функціональності

### Система Улюблених Фільмів

- **FavoriteButton**: Інтерактивна кнопка з real-time синхронізацією
- **FavoritesPage**: Повне управління улюбленими з пошуком та фільтрацією
- **API Integration**: Синхронізація з TMDb favorites API
- **Offline Support**: localStorage backup для автономної роботи

### Мультимедійні Можливості

- **TrailerPlayer**: YouTube інтеграція для трейлерів
- **Responsive Design**: Адаптивне відтворення відео
- **Multiple Trailers**: Список доступних трейлерів з вибором

### Авторизація та Безпека

- **OAuth 2.0**: Повний TMDb authentication flow
- **Session Management**: Безпечне зберігання та валідація сесій
- **Protected Routes**: Автоматичне перенаправлення неавторизованих користувачів
- **Error Handling**: Comprehensive error states для auth процесів

## Архітектурні Рішення

### Context Pattern Implementation

```javascript
// AuthContext надає глобальний стан для:
const authValue = {
  isAuthenticated, // Статус авторизації
  user, // Дані користувача
  sessionId, // TMDb session ID
  loading, // Стан завантаження
  login, // Функція логіну
  logout, // Функція виходу
  updateUser, // Оновлення профілю
};
```

### Service Layer Pattern

```javascript
// Сервіси трансформують дані та обробляють помилки
export async function getFavorites(page = 1) {
  // API виклик + transform + error handling
  return transformedData;
}
```

### Component Composition Patterns

- **Higher-Order Navigation**: NavbarLink extends NavLink functionality
- **Compound Components**: MovieDetailsPage + nested routes
- **Render Props**: Conditional rendering based on auth state

## Development Workflow

### Debugging та Testing

- **React Developer Tools**: Для аналізу Context та state
- **Network Tab**: Для перевірки API викликів
- **Console Logging**: Структуровані логи у development mode
- **Error Boundaries**: Graceful error handling (має бути додано)

### Performance Considerations

- **Code Splitting**: Route-based з React.lazy (можна покращити)
- **Memoization**: useCallback/useMemo для expensive operations
- **API Caching**: localStorage для favorites та user data
- **Image Optimization**: TMDb image URLs з responsive parameters

## Загальні Патерни та Best Practices

### Error Handling Strategy

```javascript
// Консистентний патерн обробки помилок
try {
  setLoading(true);
  const result = await apiCall();
  setData(result);
} catch (error) {
  setError(error.message || "Щось пішло не так");
  console.error("Operation failed:", error);
} finally {
  setLoading(false);
}
```

### Accessibility Considerations

- **Semantic HTML**: Proper heading hierarchy та landmarks
- **ARIA Labels**: Для інтерактивних елементів
- **Keyboard Navigation**: Tab order та focus management
- **Screen Readers**: Alt texts та descriptive labels

### Security Measures

- **API Key Protection**: Серверна конфігурація для production
- **Input Validation**: Санітизація user input
- **XSS Prevention**: Proper data escaping
- **HTTPS Only**: Secure API communications

При додаванні нових функцій, дотримуйтесь цих встановлених патернів для консистентності з існуючою кодовою базою та архітектурними принципами.

```

```
