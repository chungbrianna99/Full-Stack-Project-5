import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE = 'https://kitsu.io/api/edge'
const DASHBOARD_AUTHOR = 'Brianna Chung Z23744895'

function categoryTitlesForAnime(anime, categoriesById) {
  const refs = anime.relationships?.categories?.data
  if (!Array.isArray(refs)) return []
  return refs
    .map((r) => categoriesById[r.id])
    .filter((title) => typeof title === 'string' && title.length > 0)
}

function mean(values) {
  if (!values.length) return null
  const sum = values.reduce((a, b) => a + b, 0)
  return sum / values.length
}

function median(values) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2
}

function App() {
  const [animeList, setAnimeList] = useState([])
  const [categoriesById, setCategoriesById] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  useEffect(() => {
    let cancelled = false

    async function loadAnime() {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          'page[limit]': '20',
          sort: '-userCount',
          include: 'categories',
        })
        const res = await fetch(`${API_BASE}/anime?${params}`)
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const json = await res.json()
        if (cancelled) return

        const catMap = {}
        for (const inc of json.included ?? []) {
          if (inc.type === 'categories' && inc.attributes?.title) {
            catMap[inc.id] = inc.attributes.title
          }
        }
        setCategoriesById(catMap)
        setAnimeList(json.data ?? [])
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

  const categoryOptions = useMemo(() => {
    const titles = new Set()
    for (const item of animeList) {
      for (const t of categoryTitlesForAnime(item, categoriesById)) {
        titles.add(t)
      }
    }
    return [...titles].sort((a, b) => a.localeCompare(b))
  }, [animeList, categoriesById])

  const filteredAnime = animeList.filter((item) => {
    const attrs = item.attributes
    const title = (
      attrs.canonicalTitle ||
      attrs.titles?.en ||
      attrs.titles?.en_jp ||
      ''
    ).toLowerCase()
    const matchesSearch = title.includes(searchQuery.trim().toLowerCase())

    const cats = categoryTitlesForAnime(item, categoriesById)
    const matchesCategory =
      categoryFilter === 'all' || cats.includes(categoryFilter)

    return matchesSearch && matchesCategory
  })

  const userCounts = filteredAnime
    .map((item) => item.attributes.userCount)
    .filter((n) => typeof n === 'number' && !Number.isNaN(n))

  const starScores = filteredAnime
    .map((item) => {
      const r = item.attributes.averageRating
      return r != null ? Number(r) / 20 : null
    })
    .filter((n) => n != null && !Number.isNaN(n))

  const stats = {
    loadedTotal: animeList.length,
    visibleCount: filteredAnime.length,
    meanUserCount: mean(userCounts),
    medianStars: median(starScores),
    userCountMin: userCounts.length ? Math.min(...userCounts) : null,
    userCountMax: userCounts.length ? Math.max(...userCounts) : null,
  }

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <p className="dashboard__byline">{DASHBOARD_AUTHOR}</p>
        <h1>Kitsu anime dashboard</h1>
        <p className="dashboard__subtitle">
          Data from{' '}
          <a href={API_BASE} target="_blank" rel="noreferrer">
            {API_BASE}
          </a>
        </p>
      </header>

      <section className="stats" aria-label="Summary statistics">
        <article className="stats__card">
          <h2 className="stats__label">Dataset size</h2>
          <p className="stats__value">
            {stats.visibleCount} visible
            <span className="stats__sub"> of {stats.loadedTotal} loaded</span>
          </p>
        </article>
        <article className="stats__card">
          <h2 className="stats__label">Mean user count</h2>
          <p className="stats__value">
            {stats.meanUserCount != null
              ? Math.round(stats.meanUserCount).toLocaleString()
              : '—'}
          </p>
          <p className="stats__hint">Among titles currently shown</p>
        </article>
        <article className="stats__card">
          <h2 className="stats__label">Median star rating</h2>
          <p className="stats__value">
            {stats.medianStars != null
              ? `${stats.medianStars.toFixed(2)} / 5`
              : '—'}
          </p>
          <p className="stats__hint">Central score for visible titles</p>
        </article>
        <article className="stats__card">
          <h2 className="stats__label">User count range</h2>
          <p className="stats__value stats__value--range">
            {stats.userCountMin != null && stats.userCountMax != null
              ? `${stats.userCountMin.toLocaleString()} – ${stats.userCountMax.toLocaleString()}`
              : '—'}
          </p>
          <p className="stats__hint">Min to max among visible titles</p>
        </article>
      </section>

      <section className="dashboard__controls" aria-label="Filter anime">
        <label className="dashboard__field dashboard__field--grow">
          <span className="dashboard__label">Search by title</span>
          <input
            type="search"
            className="dashboard__input"
            placeholder="Type to filter the list…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
          />
        </label>
        <label className="dashboard__field">
          <span className="dashboard__label">Category</span>
          <select
            className="dashboard__select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All categories</option>
            {categoryOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
      </section>

      {loading && <p className="dashboard__status">Loading…</p>}
      {error && (
        <p className="dashboard__status dashboard__status--error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && stats.loadedTotal < 10 && (
        <p className="dashboard__status dashboard__status--error" role="alert">
          Expected at least 10 items from the API; got {stats.loadedTotal}.
        </p>
      )}

      <ul className="row-list" aria-label="Anime list">
        {filteredAnime.map((item) => {
          const a = item.attributes
          const title =
            a.canonicalTitle || a.titles?.en || a.titles?.en_jp || 'Untitled'
          const poster = a.posterImage?.tiny || a.posterImage?.small
          const stars = a.averageRating
            ? (Number(a.averageRating) / 20).toFixed(1)
            : null
          const cats = categoryTitlesForAnime(item, categoriesById)
          const primaryCategory = cats[0]
          const moreCats = cats.length > 1 ? ` +${cats.length - 1}` : ''

          return (
            <li key={item.id} className="row">
              <div className="row__feature row__feature--media">
                {poster ? (
                  <img
                    className="row__thumb"
                    src={poster}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <div className="row__thumb row__thumb--placeholder" />
                )}
              </div>
              <div className="row__feature row__feature--main">
                <h2 className="row__title">{title}</h2>
                <p className="row__categories">
                  {primaryCategory ? (
                    <>
                      <span className="row__category">{primaryCategory}</span>
                      {moreCats}
                    </>
                  ) : (
                    <span className="row__muted">No category labels</span>
                  )}
                </p>
              </div>
              <div className="row__feature row__feature--stats">
                <p className="row__stat">
                  <span className="row__stat-label">Users</span>
                  <span className="row__stat-value">
                    {typeof a.userCount === 'number'
                      ? a.userCount.toLocaleString()
                      : '—'}
                  </span>
                </p>
                <p className="row__stat">
                  <span className="row__stat-label">Rating</span>
                  <span className="row__stat-value">
                    {stars != null ? `${stars} / 5` : '—'}
                  </span>
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      {!loading && !error && filteredAnime.length === 0 && (
        <p className="dashboard__empty">No titles match your search or category.</p>
      )}
    </div>
  )
}

export default App
