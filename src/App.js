import { useEffect, useState } from "react";
import NavBar from "./components/NavBar";
import Search from "./components/Search";
import NumResults from "./components/NumResults";
import Main from "./components/Main";
import SearchBox from "./components/SearchBox";
import Box from "./components/Box";
import Loader from "./components/Loader";
import ErrorMessage from "./components/ErrorMessage";
import MoviesList from "./components/MoviesList";
import MovieDetails from "./components/MovieDetails";
import WatchedSummary from "./components/WatchedSummary";
import WatchedMoviesList from "./components/WatchedMoviesList";
// this is a github test

const KEY = "86499953";
const MIN_QUERY_LENGTH = 3;
const SEARCH_DELAY_MS = 350;

export default function App() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [watched, setWatched] = useState(() => {
    try {
      const stored = localStorage.getItem("watched");
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("watched", JSON.stringify(watched));
    } catch {
      // The app can still be used if browser storage is unavailable.
    }
  }, [watched]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovies() {
      setIsLoading(true);
      setError("");
      setCanRetry(false);

      try {
        const params = new URLSearchParams({ apikey: KEY, s: debouncedQuery });
        const res = await fetch(`https://www.omdbapi.com/?${params}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Could not reach the movie service.");

        const data = await res.json();
        if (data.Response === "False") {
          setMovies([]);
          const noResults = data.Error === "Movie not found!";
          setError(noResults ? "No movies found." : data.Error || "Search could not be completed.");
          setCanRetry(!noResults);
          return;
        }
        setMovies(Array.isArray(data.Search) ? data.Search : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Search failed. Check your connection and try again.");
          setCanRetry(true);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    if (debouncedQuery.length < MIN_QUERY_LENGTH) {
      setMovies([]);
      setError("");
      setCanRetry(false);
      setIsLoading(false);
      return;
    }

    fetchMovies();
    return () => controller.abort();
  }, [debouncedQuery, searchAttempt]);

  function handleRemoveMovie(id) {
    setWatched((watched) => watched.filter((movie) => movie.imdbID !== id));
  }

  return (
    <>
      <NavBar>
        {!selectedId && <Search query={query} setQuery={setQuery} />}
        <NumResults watched={watched} />
      </NavBar>

      <Main>
        {query.length > 2 && !selectedId && (
          <SearchBox>
            {(isLoading || (query.trim().length >= MIN_QUERY_LENGTH && query.trim() !== debouncedQuery)) && <Loader />}
            {!isLoading && query.trim() === debouncedQuery && !error && movies.length > 0 && (
              <MoviesList movies={movies} onSelectMovie={setSelectedId} />
            )}
            {query.trim() === debouncedQuery && error && (
              <>
                <ErrorMessage message={error} />
                {canRetry && (
                  <button className="btn-add" onClick={() => setSearchAttempt((attempt) => attempt + 1)}>
                    Retry
                  </button>
                )}
              </>
            )}
          </SearchBox>
        )}

        {selectedId ? (
          <Box>
            <MovieDetails
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              setWatched={setWatched}
              clearQuery={setQuery}
              watched={watched}
            />
          </Box>
        ) : (
          <Box>
            <WatchedSummary watched={watched} />
            <WatchedMoviesList
              watched={watched}
              handleRemoveMovie={handleRemoveMovie}
            />
          </Box>
        )}
      </Main>
    </>
  );
}
