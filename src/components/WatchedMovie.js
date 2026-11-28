
import { displayValue, posterUrl } from "../utils";

export default function WatchedMovie({ movie, handleRemoveMovie }) {
    return (
      <li>
        <img src={posterUrl(movie.poster)} alt={`${displayValue(movie.title, "Movie")} poster`} />
        <h3>{displayValue(movie.title)}</h3>
        <div>
          <p>
            <span>⭐️</span>
            <span>{displayValue(movie.imdbRating)}</span>
          </p>
          <p>
            <span>🌟</span>
            <span>{displayValue(movie.userRating)}</span>
          </p>
          <p>
            <span>⏳</span>
            <span>{displayValue(movie.runtime)} min</span>
          </p>
        </div>
        <button
          className="btn-delete"
          onClick={() => handleRemoveMovie(movie.imdbID)}
        >
          X
        </button>
      </li>
    );
  }
  