import { average } from "../utils";
export default function WatchedSummary({ watched }) {
  const avgImdbRating =
    average(watched.map((movie) => movie.imdbRating));
  const avgUserRating =
    average(watched.map((movie) => movie.userRating));
  const avgRuntime =
    average(watched.map((movie) => movie.runtime));

  return (
    <div className="summary">
      <h2>Movies you watched</h2>
      <div>
        <p>
          <span>#️⃣</span>
          <span>
            {watched.length}
            {watched.length === 0 || watched.length === 1
              ? " movie"
              : " movies"}
          </span>
        </p>
        <p>
          <span>⭐️</span>
          <span>{avgImdbRating}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{avgUserRating}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{avgRuntime} min</span>
        </p>
      </div>
    </div>
  );
}
