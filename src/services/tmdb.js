import { movies } from '../data/movies.js'

const API_ROOT = 'https://api.themoviedb.org/3'
const IMAGE_ROOT = 'https://image.tmdb.org/t/p'
const token = import.meta.env.VITE_TMDB_ACCESS_TOKEN
const genreNames = { 12: 'Adventure', 14: 'Fantasy', 16: 'Animation', 18: 'Drama', 27: 'Horror', 28: 'Action', 35: 'Comedy', 36: 'History', 37: 'Western', 53: 'Thriller', 80: 'Crime', 99: 'Documentary', 878: 'Sci-Fi', 9648: 'Mystery', 10402: 'Music', 10749: 'Romance', 10751: 'Family', 10752: 'War', 10770: 'TV Movie' }
const genreIds = Object.fromEntries(Object.entries(genreNames).map(([id, name]) => [name.toLowerCase(), id]))
export const isTmdbConfigured = Boolean(token)

async function request(path, params = {}) {
  if (!token) return null
  const url = new URL(`${API_ROOT}${path}`)
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value) })
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, accept: 'application/json' } })
  if (!response.ok) throw new Error(`TMDB request failed (${response.status})`)
  return response.json()
}

export async function searchMovies(query, page = 1) {
  if (!token) return movies.filter((movie) => movie.title.toLowerCase().includes(query.toLowerCase()))
  const result = await request('/search/movie', { query, include_adult: 'false', page })
  return result?.results?.map(fromTmdb) ?? []
}

export async function getCatalog({ query = '', genre = 'all', year = 'all', minRating = '0', sort = 'popularity' } = {}) {
  if (!token) return [...movies]
  const source = query.trim()
    ? await searchMovies(query.trim())
    : await discoverMovies({
      sort_by: sort === 'rating' ? 'vote_average.desc' : sort === 'release' ? 'primary_release_date.desc' : 'popularity.desc',
      with_genres: genre !== 'all' ? genreIds[genre.toLowerCase()] : undefined,
      primary_release_year: year !== 'all' ? year : undefined,
      'vote_average.gte': Number(minRating) > 0 ? minRating : undefined,
      include_adult: 'false', page: 1,
    })
  return source
}

export async function getMovieDetails(id) {
  if (!token) return movies.find((movie) => String(movie.id) === String(id)) ?? null
  const result = await request(`/movie/${encodeURIComponent(id)}`, { append_to_response: 'credits,videos,similar' })
  return result ? fromTmdb(result) : null
}

export async function discoverMovies(params = {}) {
  if (!token) return [...movies]
  const result = await request('/discover/movie', params)
  return result?.results?.map(fromTmdb) ?? []
}

const localCollections = () => ({
  trending: movies.filter((movie) => movie.sections.includes('trending')),
  popular: movies.filter((movie) => movie.sections.includes('popular')),
  topRated: movies.filter((movie) => movie.sections.includes('topRated')),
  upcoming: movies.filter((movie) => movie.sections.includes('upcoming') && movie.releaseDate >= new Date().toISOString().slice(0, 10)),
  recommended: movies.filter((movie) => movie.sections.includes('recommended')),
})

export async function getDiscoveryCollections() {
  if (!token) return localCollections()
  const [trendingResponse, popularResponse, ratedResponse, upcomingResponse] = await Promise.all([
    request('/trending/movie/week'), request('/movie/popular'), request('/movie/top_rated'), request('/movie/upcoming'),
  ])
  const tagged = (items, section) => (items ?? []).map((item) => ({ ...fromTmdb(item), sections: [section] }))
  const trending = tagged(trendingResponse?.results, 'trending')
  const popular = tagged(popularResponse?.results, 'popular')
  const topRated = tagged(ratedResponse?.results, 'topRated')
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = tagged(upcomingResponse?.results, 'upcoming').filter((movie) => movie.releaseDate >= today)
  return { trending, popular, topRated, upcoming, recommended: popular.slice(4, 12) }
}

function fromTmdb(item) {
  const releaseDate = item.release_date ?? ''
  const genres = item.genres?.map((genre) => typeof genre === 'string' ? genre : genre.name) ?? (item.genre_ids ?? []).map((id) => genreNames[id]).filter(Boolean)
  return {
    id: String(item.id), title: item.title ?? item.name ?? 'Untitled', releaseDate,
    year: Number(releaseDate.slice(0, 4)) || null, runtime: item.runtime ?? null,
    genres, rating: item.vote_count === 0 ? null : item.vote_average ?? null, popularity: item.popularity ?? 0,
    poster: item.poster_path ? `${IMAGE_ROOT}/w500${item.poster_path}` : '',
    backdrop: item.backdrop_path ? `${IMAGE_ROOT}/original${item.backdrop_path}` : '',
    overview: item.overview ?? '', director: item.credits?.crew?.find((person) => person.job === 'Director')?.name ?? 'To be announced',
    studio: item.production_companies?.[0]?.name ?? 'To be announced', cast: (item.credits?.cast ?? []).slice(0, 8).map((person) => ({ name: person.name, role: person.character })),
    trailerId: item.videos?.results?.find((video) => video.site === 'YouTube' && video.type === 'Trailer')?.key ?? '',
    similar: item.similar?.results?.slice(0, 8).map(fromTmdb) ?? [], sections: [],
  }
}
