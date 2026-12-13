import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { movies } from '../data/movies.js'
import { markWatched, removeWatched, toggleWatchlist } from '../utils/library.js'

const STORAGE_KEY = 'cinescope-v1'
const defaults = { watchlist: [], watched: [], preferences: { username: 'Alex Morgan', favoriteGenres: ['Sci-Fi', 'Drama'], compactMode: false, trailersAutoplay: false } }
const readStorage = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return stored ? { ...defaults, ...stored, preferences: { ...defaults.preferences, ...stored.preferences } } : defaults
  } catch {
    return defaults
  }
}
const sameId = (a, b) => String(a) === String(b)

const AppContext = createContext(null)
export function AppProvider({ children }) {
  const [library, setLibrary] = useState(readStorage)
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(library)) }, [library])

  const value = useMemo(() => {
    const movieById = new Map(movies.map((movie) => [String(movie.id), movie]))
    const resolve = (entry) => movieById.get(String(entry.movieId)) ?? entry.movie
    return {
      ...library,
      watchlistMovies: library.watchlist.map((entry) => ({ ...resolve(entry), addedAt: entry.addedAt })).filter((movie) => movie?.id != null),
      watchedMovies: library.watched.map((entry) => ({ ...resolve(entry), watchedAt: entry.watchedAt })).filter((movie) => movie?.id != null),
      isSaved: (movieId) => library.watchlist.some((entry) => sameId(entry.movieId, movieId)),
      isWatched: (movieId) => library.watched.some((entry) => sameId(entry.movieId, movieId)),
      toggleSaved: (movie) => setLibrary((current) => ({ ...current, watchlist: toggleWatchlist(current.watchlist, movie) })),
      markAsWatched: (movie) => setLibrary((current) => ({ ...current, ...markWatched(current.watched, current.watchlist, movie) })),
      removeFromWatched: (movieId) => setLibrary((current) => ({ ...current, watched: removeWatched(current.watched, movieId) })),
      updatePreferences: (patch) => setLibrary((current) => ({ ...current, preferences: { ...current.preferences, ...patch } })),
    }
  }, [library])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useLibrary() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useLibrary must be used inside AppProvider')
  return value
}
