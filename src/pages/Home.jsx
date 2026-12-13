import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Clapperboard,
  Compass,
  Film,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { movies } from "../data/movies.js";
import { getDiscoveryCollections } from "../services/tmdb.js";
import HeroBanner from "../components/HeroBanner.jsx";
import {
  EmptyState,
  MovieCarousel,
  TrailerModal,
} from "../components/Sections.jsx";
import { useLibrary } from "../context/AppContext.jsx";

const localCollections = () => ({
  trending: movies.filter((movie) => movie.sections.includes("trending")),
  popular: movies.filter((movie) => movie.sections.includes("popular")),
  topRated: movies.filter((movie) => movie.sections.includes("topRated")),
  upcoming: movies.filter(
    (movie) =>
      movie.sections.includes("upcoming") &&
      movie.releaseDate >= new Date().toISOString().slice(0, 10),
  ),
  recommended: movies.filter((movie) => movie.sections.includes("recommended")),
});

export default function Home() {
  const [trailerMovie, setTrailerMovie] = useState(null);
  const [collections, setCollections] = useState(localCollections);
  const { watchlist, watched } = useLibrary();
  const featured = collections.trending[0] ?? movies[0];
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
    .format(new Date())
    .toUpperCase();
  useEffect(() => {
    let active = true;
    getDiscoveryCollections()
      .then((data) => {
        if (active) setCollections(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="page-wrap page-home">
      <div className="welcome-row">
        <div>
          <div className="section-eyebrow">
            <Sparkles size={12} /> {today} <span className="welcome-dot" />
          </div>
          <p className="welcome-message">
            The story is yours to <em>discover.</em>
          </p>
        </div>
        <Link to="/explore" className="button button-outline explore-cta">
          <Compass size={15} /> Explore the collection <ArrowRight size={15} />
        </Link>
      </div>
      <HeroBanner
        movie={featured}
        onTrailer={() => setTrailerMovie(featured)}
      />
      <div className="home-stat-row">
        <div className="home-stat">
          <span className="stat-icon">
            <Film size={16} />
          </span>
          <div>
            <strong>{movies.length.toString().padStart(2, "0")}</strong>
            <span>films to discover</span>
          </div>
        </div>
        <div className="home-stat">
          <span className="stat-icon">
            <Bookmark size={16} />
          </span>
          <div>
            <strong>{watchlist.length.toString().padStart(2, "0")}</strong>
            <span>in your watchlist</span>
          </div>
        </div>
        <div className="home-stat">
          <span className="stat-icon">
            <Clapperboard size={16} />
          </span>
          <div>
            <strong>{watched.length.toString().padStart(2, "0")}</strong>
            <span>stories experienced</span>
          </div>
        </div>
        <div className="home-stat home-stat-link">
          <Link to="/watchlist">
            Your film journal <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <MovieCarousel
        title="Trending this week"
        eyebrow="WHAT EVERYONE’S WATCHING"
        movies={collections.trending}
      />
      <MovieCarousel
        title="Popular right now"
        eyebrow="THE CROWD FAVORITES"
        movies={collections.popular}
      />
      <MovieCarousel
        title="Critically acclaimed"
        eyebrow="THE CINEPHILE’S CUT"
        movies={collections.topRated}
      />
      <div className="upcoming-strip">
        <div className="upcoming-copy">
          <div className="section-eyebrow">
            <span className="live-dot" /> NEW ON THE HORIZON
          </div>
          <h2>
            Make room for a <em>new story.</em>
          </h2>
          <p>
            These announced releases are still ahead. Dates can change before
            opening night.
          </p>
          <Link to="/explore" className="text-link">
            Explore the collection <ArrowRight size={14} />
          </Link>
        </div>
        <div className="upcoming-mini-posters">
          {collections.upcoming.slice(0, 3).map((movie) => (
            <Link
              key={movie.id}
              to={`/movie/${movie.id}`}
              className="mini-poster"
            >
              {movie.poster ? (
                <img src={movie.poster} alt={movie.title} loading="lazy" />
              ) : (
                <div className="mini-poster-art" aria-hidden="true">
                  <span>{movie.title.slice(0, 1)}</span>
                </div>
              )}
              <span>{movie.title}</span>
              <small>
                {movie.releaseDate
                  ? new Date(
                      `${movie.releaseDate}T12:00:00`,
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })
                  : "Date TBA"}
              </small>
            </Link>
          ))}
        </div>
      </div>
      <MovieCarousel
        title="Picked for your next movie night"
        eyebrow="A LITTLE SOMETHING FOR YOU"
        movies={collections.recommended}
      />
      {collections.upcoming.length === 0 && (
        <EmptyState
          title="New releases are on the way"
          description="Keep exploring the collection while we line up the next premieres."
        />
      )}
      <TrailerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovie(null)}
      />
    </div>
  );
}
