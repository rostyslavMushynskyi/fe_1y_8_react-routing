import { Link, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import ReactPaginate from "react-paginate";
import { searchMoviesService } from "../services/moviesService";
import Searchbar from "../components/Searchbar";
import styles from "./MoviesPage.module.css";
import { Oval } from "react-loader-spinner";

function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams({
    query: "",
    page: 1,
  });
  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get("page") || 1)
  );
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    setIsLoading(true);

    searchMoviesService(searchParams.get("query"), Number(currentPage))
      .then((res) => {
        setMovies(res.results);
        setTotalPages(res.totalPages);
      })
      .finally(() => setIsLoading(false));
  }, [searchParams, currentPage]);

  function handleSearch(newQuery) {
    setCurrentPage(1);
    setSearchParams({
      query: newQuery,
      page: 1,
    });
  }

  function handlePageChange({ selected }) {
    const nextPage = selected + 1;
    setCurrentPage(nextPage);
    setSearchParams({
      query: searchParams.get("query"),
      page: nextPage,
    });
  }

  return (
    <div className={styles.moviesPage}>
      <div className={styles.container}>
        {isLoading && (
          <div className={styles.loaderContainer}>
            <Oval color="#fff" secondaryColor="rgba(255, 255, 255, 0.3)" />
          </div>
        )}

        <div className={styles.searchSection}>
          <Searchbar
            onSearch={handleSearch}
            defaultValue={searchParams.get("query")}
          />
        </div>

        {movies.length ? (
          <div className={styles.resultsSection}>
            <p className={styles.searchInfo}>
              Search results for:{" "}
              <span className={styles.query}>
                "{searchParams.get("query")}"
              </span>
            </p>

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
                  <div className={styles.movieInfo}>
                    <h3 className={styles.movieTitle}>{movie.title}</h3>
                    {movie.release_date && (
                      <p className={styles.releaseDate}>
                        {new Date(movie.release_date).getFullYear()}
                      </p>
                    )}
                    {movie.vote_average > 0 && (
                      <div className={styles.rating}>
                        ⭐ {movie.vote_average.toFixed(1)}
                      </div>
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
                initialPage={Number(currentPage) - 1}
                pageCount={totalPages}
                onPageChange={handlePageChange}
                previousLabel="← Previous"
                nextLabel="Next →"
                pageRangeDisplayed={3}
                marginPagesDisplayed={1}
              />
            </div>
          </div>
        ) : (
          <div className={styles.noResults}>
            {searchParams.get("query") ? (
              <p>Нічого не знайдено за запитом "{searchParams.get("query")}"</p>
            ) : (
              <p className={styles.welcomeText}>
                Введіть запит для пошуку фільмів
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MoviesPage;
