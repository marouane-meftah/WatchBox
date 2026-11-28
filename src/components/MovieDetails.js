import { useState, useEffect } from "react";
import StarRating from "./StarRating";
import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";
import { displayValue, numericValue, posterUrl } from "../utils";

const KEY = "86499953";

export default function MovieDetails({
  selectedId,
  setSelectedId,
  setWatched,
  clearQuery,
  watched,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [movie, setMovie] = useState({});
  const [userRating, setUserRating] = useState(null);

  const {
    Title: title,
    Year: year,
    Poster: poster,
    Runtime: runtime,
    imdbRating,
    Plot: plot,
    Released: released,
    Actors: actors,
    Director: director,
    Genre: genre,
  } = movie;

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovieDetails() {
      setIsLoading(true);
      setError("");
      setCanRetry(false);
      setMovie({});
      setUserRating(null);

      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${KEY}&i=${selectedId}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Something went wrong fetching the movie.");

        const data = await res.json();
        if (data.Response === "False") {
          setError(data.Error || "Could not find movie details.");
          return;
        }
        setMovie(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Could not load movie details. Check your connection and try again.");
          setCanRetry(true);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchMovieDetails();
    return () => controller.abort();
  }, [selectedId, requestAttempt]);
  function handleCloseMovie() {
    setSelectedId(null);
  }
  function handleAddToWatchedList() {
    const newWatchedMovie = {
      imdbID: selectedId,
      title,
      year,
      poster,
      runtime: numericValue(runtime),
      imdbRating: numericValue(imdbRating),
      userRating,
    };
    setWatched((watched) => [...watched, newWatchedMovie]);
    handleCloseMovie();
    clearQuery("");
  }
  function isMovieExist(movieArray, movieId) {
    return movieArray.some((movie) => movie.imdbID === movieId);
  }
  return (
    <div className="details">
      {isLoading ? (
        <Loader />
      ) : error ? (
        <>
          <button className="btn-back" onClick={handleCloseMovie}>
            &larr;
          </button>
          <ErrorMessage message={error} />
          {canRetry && (
            <button className="btn-add" onClick={() => setRequestAttempt((attempt) => attempt + 1)}>
              Retry
            </button>
          )}
        </>
      ) : (
        <>
          <header>
            <button className="btn-back" onClick={handleCloseMovie}>
              &larr;
            </button>
            <img src={posterUrl(poster)} alt={`Poster of ${displayValue(title, "movie")}`} />
            <div className="details-overview">
              <h2>{displayValue(title)}</h2>
              <p>
                {displayValue(released)} &bull; {displayValue(runtime)}
              </p>
              <p>{displayValue(genre)}</p>
              <p>
                <span>⭐️</span>
                {displayValue(imdbRating)} IMDb rating
              </p>
            </div>
          </header>
          <section>
            <div className="rating">
              {isMovieExist(watched, selectedId) ? (
                <div>movie alredy rated</div>
              ) : (
                <>
                  <StarRating
                    maxRating={10}
                    size={18}
                    onSetRating={setUserRating}
                    defaultRating={userRating}
                  />
                  {userRating && (
                    <button
                      className="btn-add"
                      onClick={handleAddToWatchedList}
                    >
                      + Add to list
                    </button>
                  )}
                </>
              )}
            </div>
            <p>
              <em>{displayValue(plot, "Plot unavailable.")}</em>
            </p>
            <p>Starring {displayValue(actors)}</p>
            <p>Directed by {displayValue(director)}</p>
          </section>
        </>
      )}
    </div>
  );
}
