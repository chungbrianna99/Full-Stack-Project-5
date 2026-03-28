import { useEffect, useState } from 'react'
import './App.css'

const API_BASE = 'https://kitsu.io/api/edge'

function App() {
  const [animeList, setAnimeList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [subtypeFilter, setSubtypeFilter] = useState('all')

  useEffect(() => {
    let cancelled = false

    async function loadAnime() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(
          `${API_BASE}/anime?page[limit]=24&sort=-userCount`,
        )
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const json = await res.json()
        if (!cancelled) setAnimeList(json.data ?? [])
      } catch (e) {
        if (!cancelled) setError(e.message ?? 'Could not load anime.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadAnime()
    return () => {
      cancelled = true
    }
  }, [])

  const filteredAnime = animeList.filter((item) => {
    const attrs = item.attributes
    const title = (
      attrs.canonicalTitle ||
      attrs.titles?.en ||
      attrs.titles?.en_jp ||
      ''
    ).toLowerCase()
    const matchesSearch = title.includes(searchQuery.trim().toLowerCase())
    const subtype = attrs.subtype || ''
    const matchesSubtype =
      subtypeFilter === 'all' || subtype === subtypeFilter
    return matchesSearch && matchesSubtype
  })

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1>Kitsu anime dashboard</h1>
        <p className="dashboard__subtitle">
          Data from{' '}
          <a href={API_BASE} target="_blank" rel="noreferrer">
            {API_BASE}
          </a>
        </p>
      </header>

      <section className="dashboard__controls" aria-label="Filter anime">
        <label className="dashboard__field">
          <span className="dashboard__label">Search by title</span>
          <input
            type="search"
            className="dashboard__input"
            placeholder="Type to filter…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
          />
        </label>
        <label className="dashboard__field">
          <span className="dashboard__label">Format</span>
          <select
            className="dashboard__select"
            value={subtypeFilter}
            onChange={(e) => setSubtypeFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="TV">TV</option>
            <option value="movie">Movie</option>
            <option value="OVA">OVA</option>
            <option value="ONA">ONA</option>
            <option value="special">Special</option>
          </select>
        </label>
      </section>

      {loading && <p className="dashboard__status">Loading…</p>}
      {error && (
        <p className="dashboard__status dashboard__status--error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <p className="dashboard__count">
          Showing {filteredAnime.length} of {animeList.length} loaded titles
        </p>
      )}

      <ul className="card-grid">
        {filteredAnime.map((item) => {
          const a = item.attributes
          const title =
            a.canonicalTitle || a.titles?.en || a.titles?.en_jp || 'Untitled'
          const poster = a.posterImage?.small || a.posterImage?.medium
          const rating = a.averageRating
            ? `${(Number(a.averageRating) / 20).toFixed(1)} / 5`
            : '—'
          return (
            <li key={item.id} className="card">
              <div className="card__poster-wrap">
                {poster ? (
                  <img
                    className="card__poster"
                    src={poster}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <div className="card__poster card__poster--placeholder" />
                )}
              </div>
              <div className="card__body">
                <h2 className="card__title">{title}</h2>
                <p className="card__meta">
                  <span>{a.subtype || '—'}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{a.status || '—'}</span>
                </p>
                <p className="card__rating">Rating: {rating}</p>
              </div>
            </li>
          )
        })}
      </ul>

      {!loading && !error && filteredAnime.length === 0 && (
        <p className="dashboard__empty">No titles match your filters.</p>
      )}
    </div>
  )
}

export default App
