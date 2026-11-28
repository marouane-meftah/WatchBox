import { useState, useEffect } from "react";
import StarRating from "./StarRating";
import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";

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
          throw new Error(data.Error || "Could not find movie details.");
        }
        setMovie(data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchMovieDetails();
    return () => controller.abort();
  }, [selectedId]);
  function handleCloseMovie() {
    setSelectedId(null);
  }
  function handleAddToWatchedList() {
    const newWatchedMovie = {
      imdbID: selectedId,
      title,
      year,
      poster,
      runtime: Number(runtime.split(" ")[0]),
      imdbRating: Number(imdbRating),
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
        </>
      ) : (
        <>
          <header>
            <button className="btn-back" onClick={handleCloseMovie}>
              &larr;
            </button>
            <img src={poster} alt={`Poster of ${movie} movie`} />
            <div className="details-overview">
              <h2>{title}</h2>
              <p>
                {released} &bull; {runtime}
              </p>
              <p>{genre}</p>
              <p>
                <span>⭐️</span>
                {imdbRating} IMDb rating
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
              <em>{plot}</em>
            </p>
            <p>Starring {actors}</p>
            <p>Directed by {director}</p>
          </section>
        </>
      )}
    </div>
  );
}
