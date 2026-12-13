const sameId = (a, b) => String(a) === String(b);

function snapshot(movie) {
  return {
    ...movie,
    genres: [...(movie.genres ?? [])],
    cast: (movie.cast ?? []).map((person) => ({ ...person })),
    sections: [...(movie.sections ?? [])],
  };
}

export function toggleWatchlist(
  watchlist,
  movie,
  now = new Date().toISOString(),
) {
  const exists = watchlist.some((entry) => sameId(entry.movieId, movie.id));
  return exists
    ? watchlist.filter((entry) => !sameId(entry.movieId, movie.id))
    : [
        ...watchlist,
        { movieId: String(movie.id), addedAt: now, movie: snapshot(movie) },
      ];
}

export function markWatched(
  watched,
  watchlist,
  movie,
  now = new Date().toISOString(),
) {
  const alreadyWatched = watched.some((entry) =>
    sameId(entry.movieId, movie.id),
  );
  return {
    watched: alreadyWatched
      ? watched
      : [
          ...watched,
          { movieId: String(movie.id), watchedAt: now, movie: snapshot(movie) },
        ],
    watchlist: watchlist.filter((entry) => !sameId(entry.movieId, movie.id)),
  };
}

export function removeWatched(watched, movieId) {
  return watched.filter((entry) => !sameId(entry.movieId, movieId));
}
