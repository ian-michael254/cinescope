export function meetsMinimumRating(movieRating, minimumRating) {
  const minimum = Number(minimumRating) || 0;
  return (
    minimum <= 0 ||
    (movieRating != null &&
      Number.isFinite(Number(movieRating)) &&
      Number(movieRating) >= minimum)
  );
}
