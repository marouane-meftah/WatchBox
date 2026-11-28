import { displayValue, posterUrl } from "../utils";

export default function Movie({ movie, onSelectMovie }) {
    return (
      <li onClick={() => onSelectMovie(movie.imdbID)}>
        <img src={posterUrl(movie.Poster)} alt={`${displayValue(movie.Title, "Movie")} poster`} />
        <h3>{displayValue(movie.Title)}</h3>
        <div>
          <p>
            <span>🗓</span>
            <span>{displayValue(movie.Year)}</span>
          </p>
        </div>
      </li>
    );
  }