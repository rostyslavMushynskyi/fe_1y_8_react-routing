import { Link, useSearchParams } from "react-router-dom";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import ReactPaginate from "react-paginate";
import {
  searchMoviesService,
  discoverMoviesService,
} from "../services/moviesService";
import Searchbar from "../components/Searchbar";
import FilterSort from "../components/FilterSort";
import styles from "./MoviesPage.module.css";
import { Oval } from "react-loader-spinner";

// Функція для клієнтського фільтрування результатів пошуку
function filterMoviesOnClient(movies, filters) {
  return movies.filter((movie) => {
    // ⚠️ АКАДЕМІЧНИЙ ФІЛЬТР: Виключаємо дорослий контент
    if (movie.adult === true) return false;

    // Фільтрування по жанрах
    if (filters.genres && filters.genres.length > 0) {
      const hasMatchingGenre = movie.genre_ids.some((genreId) =>
        filters.genres.includes(genreId)
      );
      if (!hasMatchingGenre) return false;
    }

    // Фільтрування по рокам
    if (filters.yearFrom || filters.yearTo) {
      const movieYear = movie.release_date
        ? new Date(movie.release_date).getFullYear()
        : null;
      if (!movieYear) return false;

      if (filters.yearFrom && movieYear < parseInt(filters.yearFrom))
        return false;
      if (filters.yearTo && movieYear > parseInt(filters.yearTo)) return false;
    }

    // Фільтрування по рейтингу
    if (filters.ratingMin && movie.vote_average < parseFloat(filters.ratingMin))
      return false;
    if (filters.ratingMax && movie.vote_average > parseFloat(filters.ratingMax))
      return false;

    return true;
  });
}

// Функція для сортування фільмів на клієнті
function sortMoviesOnClient(movies, sortBy) {
  const sortedMovies = [...movies];

  switch (sortBy) {
    case "popularity.desc":
      return sortedMovies.sort((a, b) => b.popularity - a.popularity);
    case "popularity.asc":
      return sortedMovies.sort((a, b) => a.popularity - b.popularity);
    case "vote_average.desc":
      return sortedMovies.sort((a, b) => b.vote_average - a.vote_average);
    case "vote_average.asc":
      return sortedMovies.sort((a, b) => a.vote_average - b.vote_average);
    case "release_date.desc":
      return sortedMovies.sort(
        (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0)
      );
    case "release_date.asc":
      return sortedMovies.sort(
        (a, b) => new Date(a.release_date || 0) - new Date(b.release_date || 0)
      );
    case "title.asc":
      return sortedMovies.sort((a, b) => a.title.localeCompare(b.title));
    case "title.desc":
      return sortedMovies.sort((a, b) => b.title.localeCompare(a.title));
    default:
      return sortedMovies;
  }
}

function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [rawSearchResults, setRawSearchResults] = useState([]); // Необроблені результати пошуку
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams({
    query: "",
    page: 1,
    sortBy: "popularity.desc",
    genres: "",
    yearFrom: "",
    yearTo: "",
    ratingMin: "",
    ratingMax: "",
  });
  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get("page") || 1)
  );
  const [totalPages, setTotalPages] = useState(0);

  const currentQuery = searchParams.get("query");

  // Парсимо фільтри з URL (мемоізуємо для уникнення нескінченних циклів)
  const currentFilters = useMemo(
    () => ({
      sortBy: searchParams.get("sortBy") || "popularity.desc",
      genres: searchParams.get("genres")
        ? searchParams.get("genres").split(",").map(Number)
        : [],
      yearFrom: searchParams.get("yearFrom") || "",
      yearTo: searchParams.get("yearTo") || "",
      ratingMin: searchParams.get("ratingMin") || "",
      ratingMax: searchParams.get("ratingMax") || "",
    }),
    [searchParams]
  );

  // Функція для завантаження фільмів
  const loadMovies = useCallback(async () => {
    setIsLoading(true);
    try {
      let response;

      if (currentQuery) {
        // Якщо є пошуковий запит, завантажуємо кілька сторінок для кращого фільтрування
        let allSearchResults = [];
        const pagesToLoad = Math.min(3, Math.max(1, currentPage)); // Завантажуємо до 3 сторінок

        for (let page = 1; page <= pagesToLoad; page++) {
          const searchResponse = await searchMoviesService(currentQuery, page);
          if (searchResponse.results && searchResponse.results.length > 0) {
            allSearchResults = [...allSearchResults, ...searchResponse.results];
          }
          if (page >= searchResponse.totalPages) break; // Не завантажуємо більше ніж є
        }

        setRawSearchResults(allSearchResults);

        // Застосовуємо фільтри та сортування на клієнті
        let filteredMovies = filterMoviesOnClient(
          allSearchResults,
          currentFilters
        );
        filteredMovies = sortMoviesOnClient(
          filteredMovies,
          currentFilters.sortBy
        );

        // Імітуємо пагінацію для відфільтрованих результатів
        const itemsPerPage = 20;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedResults = filteredMovies.slice(startIndex, endIndex);

        setMovies(paginatedResults);
        setTotalPages(Math.ceil(filteredMovies.length / itemsPerPage));
      } else {
        // Без пошуку використовуємо discover API з серверними фільтрами
        response = await discoverMoviesService(currentFilters, currentPage);
        setRawSearchResults([]);
        setMovies(response.results || []);
        setTotalPages(response.totalPages || 0);
      }
    } catch (error) {
      console.error("Error loading movies:", error);
      setMovies([]);
      setRawSearchResults([]);
      setTotalPages(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentQuery, currentPage, currentFilters]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  // Додатковий ефект для швидкого перефільтрування результатів пошуку без API викликів
  useEffect(() => {
    if (currentQuery && rawSearchResults.length > 0) {
      // Застосовуємо фільтри до вже завантажених результатів пошуку
      let filteredMovies = filterMoviesOnClient(
        rawSearchResults,
        currentFilters
      );
      filteredMovies = sortMoviesOnClient(
        filteredMovies,
        currentFilters.sortBy
      );

      // Пагінація
      const itemsPerPage = 20;
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedResults = filteredMovies.slice(startIndex, endIndex);

      setMovies(paginatedResults);
      setTotalPages(Math.ceil(filteredMovies.length / itemsPerPage));
    }
  }, [currentFilters, currentPage, rawSearchResults, currentQuery]);

  function handleSearch(newQuery) {
    setCurrentPage(1);
    // При новому пошуку очищаємо всі фільтри крім сортування
    setSearchParams({
      query: newQuery,
      page: 1,
      sortBy: currentFilters.sortBy, // зберігаємо тільки сортування
    });
  }

  // Обробники подій
  const handleFiltersChange = useCallback(
    (newFilters) => {
      // Запобігаємо зайвим викликам якщо фільтри не змінилися
      const filtersChanged =
        newFilters.sortBy !== currentFilters.sortBy ||
        JSON.stringify(newFilters.genres) !==
          JSON.stringify(currentFilters.genres) ||
        newFilters.yearFrom !== currentFilters.yearFrom ||
        newFilters.yearTo !== currentFilters.yearTo ||
        newFilters.ratingMin !== currentFilters.ratingMin ||
        newFilters.ratingMax !== currentFilters.ratingMax;

      if (!filtersChanged) return;

      setCurrentPage(1);

      const params = {
        query: currentQuery || "",
        page: 1,
        sortBy: newFilters.sortBy || "popularity.desc",
      };

      // Додаємо тільки непусті фільтри в URL
      if (newFilters.genres && newFilters.genres.length > 0) {
        params.genres = newFilters.genres.join(",");
      }
      if (newFilters.yearFrom) params.yearFrom = newFilters.yearFrom;
      if (newFilters.yearTo) params.yearTo = newFilters.yearTo;
      if (newFilters.ratingMin) params.ratingMin = newFilters.ratingMin;
      if (newFilters.ratingMax) params.ratingMax = newFilters.ratingMax;

      setSearchParams(params);
    },
    [currentQuery, currentFilters, setSearchParams]
  );

  function handlePageChange({ selected }) {
    const nextPage = selected + 1;
    setCurrentPage(nextPage);

    const params = Object.fromEntries(searchParams);
    params.page = nextPage;
    setSearchParams(params);
  }

  return (
    <div className={styles.moviesPage}>
      <Helmet>
        <title>
          {currentQuery
            ? `Пошук: ${currentQuery} | MovieRate`
            : "Пошук фільмів | MovieRate"}
        </title>
      </Helmet>
      <div className={styles.container}>
        {isLoading && (
          <div className={styles.loaderContainer}>
            <Oval color="#fff" secondaryColor="rgba(255, 255, 255, 0.3)" />
          </div>
        )}

        <div className={styles.searchSection}>
          <h1 className={styles.searchTitle}>🎬 Пошук Фільмів</h1>
          <p className={styles.searchSubtitle}>
            Знайдіть улюблені фільми серед мільйонів назв
          </p>
          <Searchbar onSearch={handleSearch} defaultValue={currentQuery} />
        </div>

        {/* Фільтри та Сортування */}
        <FilterSort
          onFiltersChange={handleFiltersChange}
          initialFilters={currentFilters}
          showFilters={true} // Тепер показуємо фільтри завжди - працюють і з пошуком!
          showSort={true}
        />

        {movies.length ? (
          <div className={styles.resultsSection}>
            {currentQuery ? (
              <p className={styles.searchInfo}>
                Результати пошуку:{" "}
                <span className={styles.query}>"{currentQuery}"</span>
                {(currentFilters.genres.length > 0 ||
                  currentFilters.yearFrom ||
                  currentFilters.yearTo ||
                  currentFilters.ratingMin ||
                  currentFilters.ratingMax) && (
                  <span className={styles.filterInfo}>
                    {" "}
                    (з застосованими фільтрами)
                  </span>
                )}
              </p>
            ) : (
              <p className={styles.searchInfo}>
                Каталог фільмів (
                {totalPages > 0
                  ? `сторінка ${currentPage} з ${totalPages}`
                  : "завантаження..."}
                )
              </p>
            )}

            <div className={styles.moviesGrid}>
              {movies.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movie/${movie.id}`}
                  className={styles.movieCard}
                >
                  <div className={styles.posterContainer}>
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        alt={movie.title}
                        className={styles.poster}
                      />
                    ) : (
                      <div className={styles.noPoster}>
                        <span>No Image</span>
                      </div>
                    )}
                  </div>

                  {movie.vote_average > 0 && (
                    <div className={styles.movieRatingBadge}>
                      {movie.vote_average.toFixed(1)}
                    </div>
                  )}

                  <div className={styles.movieInfo}>
                    <h3 className={styles.movieTitle}>{movie.title}</h3>
                    {movie.release_date && (
                      <p className={styles.releaseDate}>
                        {new Date(movie.release_date).getFullYear()}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            <div className={styles.paginationContainer}>
              <ReactPaginate
                className={styles.pagination}
                pageClassName={styles.pageItem}
                activeClassName={styles.activePage}
                previousClassName={styles.navButton}
                nextClassName={styles.navButton}
                disabledClassName={styles.disabled}
                initialPage={Number(currentPage) - 1}
                pageCount={totalPages}
                onPageChange={handlePageChange}
                previousLabel="Previous"
                nextLabel="Next"
                pageRangeDisplayed={3}
                marginPagesDisplayed={1}
              />
            </div>
          </div>
        ) : (
          <div className={styles.noResults}>
            {currentQuery ? (
              <div className={styles.noResultsContent}>
                <div className={styles.noResultsIcon}>🔍</div>
                <h3 className={styles.noResultsTitle}>Нічого не знайдено</h3>
                <p className={styles.noResultsText}>
                  За запитом{" "}
                  <span className={styles.query}>"{currentQuery}"</span>{" "}
                  результатів не знайдено
                </p>
                <p className={styles.noResultsHint}>
                  Спробуйте змінити пошуковий запит або перевірте правопис
                </p>
              </div>
            ) : (
              <div className={styles.welcomeContent}>
                <div className={styles.welcomeIcon}>🎭</div>
                <h3 className={styles.welcomeTitle}>Почніть пошук фільмів</h3>
                <p className={styles.welcomeText}>
                  Введіть назву фільму у поле пошуку вище, щоб знайти цікаві
                  кінострічки
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MoviesPage;
