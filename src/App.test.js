import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const searchResult = {
  imdbID: "tt0078748",
  Title: "Alien",
  Year: "1979",
  Poster: "N/A",
};

const movieDetails = {
  Response: "True",
  Title: "Alien",
  Year: "1979",
  Poster: "N/A",
  Runtime: "N/A",
  imdbRating: "N/A",
  Plot: "N/A",
  Released: "N/A",
  Actors: "N/A",
  Director: "N/A",
  Genre: "N/A",
};

beforeEach(() => {
  localStorage.clear();
});

test("recovers from corrupted saved watch-list data", () => {
  localStorage.setItem("watched", "{invalid json");
  render(<App />);
  expect(screen.getByText(/0 movie/)).toBeInTheDocument();
});

test("searches, saves, and removes a movie with missing metadata", async () => {
  global.fetch = jest.fn((url) => {
    if (String(url).includes("&s=")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ Response: "True", Search: [searchResult] }),
      });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve(movieDetails) });
  });

  render(<App />);
  fireEvent.change(screen.getByPlaceholderText(/search movies/i), {
    target: { value: "Alien" },
  });

  fireEvent.click(await screen.findByText("Alien"));
  await screen.findByText("Plot unavailable.");

  fireEvent.click(screen.getByRole("button", { name: "Rate 1 stars" }));
  fireEvent.click(await screen.findByRole("button", { name: /add to list/i }));

  await waitFor(() => {
    expect(localStorage.getItem("watched")).toContain('"title":"Alien"');
    expect(localStorage.getItem("watched")).toContain('"runtime":null');
  });
  expect(screen.getAllByText("—").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "X" }));
  expect(screen.getByText(/0 movie/)).toBeInTheDocument();
});

test("offers retry after a temporary search failure", async () => {
  global.fetch = jest
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ Response: "True", Search: [searchResult] }),
    });

  render(<App />);
  fireEvent.change(screen.getByPlaceholderText(/search movies/i), {
    target: { value: "Alien" },
  });

  fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Alien")).toBeInTheDocument();
});

test("offers retry when loading movie details fails", async () => {
  let detailAttempts = 0;
  global.fetch = jest.fn((url) => {
    if (String(url).includes("&s=")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ Response: "True", Search: [searchResult] }),
      });
    }
    detailAttempts += 1;
    if (detailAttempts === 1) return Promise.reject(new Error("offline"));
    return Promise.resolve({ ok: true, json: () => Promise.resolve(movieDetails) });
  });

  render(<App />);
  fireEvent.change(screen.getByPlaceholderText(/search movies/i), {
    target: { value: "Alien" },
  });
  fireEvent.click(await screen.findByText("Alien"));

  fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
  await screen.findByText("Plot unavailable.");
});
