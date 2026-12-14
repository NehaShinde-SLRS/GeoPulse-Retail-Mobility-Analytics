
import { useState, useEffect } from 'react'
import {
  Activity, LayoutDashboard, Map, Store, Flame, Target,
  Bell, Search, Menu, ArrowUpRight, Users, MapPin,
  TrendingUp, ChevronRight, Zap, CircleDot
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar
} from 'recharts'
import './App.css'
import MapLibreMap from './MapLibreMap'

const hourlyData = [
  { time: '6 AM', mobility: 32 },
  { time: '8 AM', mobility: 58 },
  { time: '10 AM', mobility: 72 },
  { time: '12 PM', mobility: 88 },
  { time: '2 PM', mobility: 76 },
  { time: '4 PM', mobility: 95 },
  { time: '6 PM', mobility: 82 },
  { time: '8 PM', mobility: 61 },
  { time: '10 PM', mobility: 38 },
]


const recommendations = [
  { id: 1, location: 'Zone 01 · H3 8860885001fffff', category: 'Lifestyle', score: 84.10, level: 'High' },
  { id: 2, location: 'Zone 02 · Retail opportunity', category: 'Fashion', score: 78.40, level: 'High' },
  { id: 3, location: 'Zone 03 · Mobility corridor', category: 'Supermarket', score: 72.80, level: 'Medium' },
  { id: 4, location: 'Zone 04 · Growth district', category: 'Electronics', score: 68.20, level: 'Medium' },
]

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Mobility Map', icon: Map },
  { name: 'Store Analytics', icon: Store },
  { name: 'Hotspots', icon: Flame },
  { name: 'PulseScore', icon: Target },
  { name: 'Pipeline Monitor', icon: Activity },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [stores, setStores] = useState([])
  const [competitors, setCompetitors] = useState([])
  const [mobilityData, setMobilityData] = useState([])
  const [hotspots, setHotspots] = useState([])
  const [recommendationData, setRecommendationData] = useState([])
  const [scenarioWeights, setScenarioWeights] = useState({
    mobility: 35,
    underserved: 30,
    competitor: 20,
    categoryFit: 15
  })
  const [mapData, setMapData] = useState(null)
  const [apiLoading, setApiLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [pipelineStatus, setPipelineStatus] = useState(null)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [storesResponse, competitorsResponse, mobilityResponse, recommendationsResponse, mapResponse, hotspotsResponse, pipelineResponse] =
          await Promise.all([
            fetch('/api/stores'),
            fetch('/api/competitors'),
            fetch('/api/mobility'),
            fetch('/api/recommendations'),
            fetch('/api/map-data'),
            fetch('/api/hotspots'),
            fetch('/api/pipeline/status')
          ])

        if (!storesResponse.ok || !competitorsResponse.ok || !mobilityResponse.ok || !recommendationsResponse.ok || !mapResponse.ok || !hotspotsResponse.ok || !pipelineResponse.ok) {
          throw new Error('One or more API requests failed.')
        }

        const [storesResult, competitorsResult, mobilityResult, recommendationsResult, mapResult, hotspotsResult, pipelineResult] =
          await Promise.all([
            storesResponse.json(),
            competitorsResponse.json(),
            mobilityResponse.json(),
            recommendationsResponse.json(),
            mapResponse.json(),
            hotspotsResponse.json(),
            pipelineResponse.json()
          ])

        setStores(storesResult.data)
        setPipelineStatus(pipelineResult)
        setCompetitors(competitorsResult.data)
        setHotspots(hotspotsResult.hotspots)
        setMapData(mapResult)
        setMobilityData(
          mobilityResult.data.map(item => ({
            time: `${item.hour}:00`,
            mobility: item.total_pings
          }))
        )
        setRecommendationData(
          recommendationsResult.data.map(item => ({
            id: item.recommendation_rank,
            location: `Rank ${item.recommendation_rank} · H3 ${item.h3_cell}`,
            category: item.recommended_category,
            score: item.PulseScore,
            level: item.recommendation_level,
            mobilityScore: item.mobility_score,
            underservedScore: item.underserved_score,
            competitorOpportunityScore: item.competitor_opportunity_score,
            categoryFitScore: item.category_fit_score
          }))
        )
      } catch (error) {
        setApiError(error.message)
        console.error('GeoPulse API error:', error)
      } finally {
        setApiLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const categoryNames = [...new Set([
    ...stores.map(item => item.Category).filter(Boolean),
    ...competitors.map(item => item.Category).filter(Boolean)
  ])].sort()

  const categoryData = categoryNames.map(category => ({
    category,
    stores: stores.filter(item => item.Category === category).length,
    competitors: competitors.filter(item => item.Category === category).length
  }))

  const scenarioTotalWeight = Object.values(scenarioWeights).reduce(
    (sum, weight) => sum + weight, 0
  )

  const scenarioRecommendations = recommendationData
    .map(item => {
      const total = scenarioTotalWeight || 1
      const score = (
        item.mobilityScore * scenarioWeights.mobility +
        item.underservedScore * scenarioWeights.underserved +
        item.competitorOpportunityScore * scenarioWeights.competitor +
        item.categoryFitScore * scenarioWeights.categoryFit
      ) / total

      return { ...item, scenarioScore: score }
    })
    .sort((a, b) => b.scenarioScore - a.scenarioScore)
    .map((item, index) => ({ ...item, scenarioRank: index + 1 }))

  const liveCategoryCounts = stores.reduce((counts, store) => {
    counts[store.Category] = (counts[store.Category] || 0) + 1
    return counts
  }, {})

  const liveCategoryData = Object.entries(liveCategoryCounts).map(
    ([category, count]) => ({
      category,
      stores: count,
      competitors: 0
    })
  )

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={23} /></div>
          <div>
            <h2>GeoPulse</h2>
            <span>LOCATION INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(item.name)
                  setSidebarOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {activePage === item.name && <ChevronRight size={16} />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            <div>
              <strong>System operational</strong>
              <small>Analytics engine ready</small>
            </div>
          </div>
          <div className="profile">
            <div className="avatar">GP</div>
            <div><strong>GeoPulse Analyst</strong><small>Project workspace</small></div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={21} />
            </button>
            <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{activePage}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={17} /><span>Search insights...</span><kbd>⌘ K</kbd></div>
            <button className="icon-button" aria-label="Notifications"><Bell size={19} /><i></i></button>
            <div className="top-avatar">GP</div>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot"></span> GEOINTELLIGENCE PLATFORM</div>
              <h1>{activePage === 'Overview' ? 'Dashboard Overview' : activePage}</h1>
              <p>Your city, decoded. Turn location data into smarter business decisions.</p>
            </div>
            <div className="date-chip"><Activity size={15} /> Project analytics <span>·</span> Day 19</div>
          </section>


          {activePage === 'Overview' ? (
            <>
          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top"><span>Total retail stores</span><div className="kpi-icon blue"><Store size={19} /></div></div>
              <div className="kpi-value">{stores.length}</div>
              <div className="kpi-foot"><span className="neutral-change">Across 5 categories</span></div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span>Mobility hotspots</span><div className="kpi-icon orange"><Flame size={19} /></div></div>
              <div className="kpi-value">6</div>
              <div className="kpi-foot"><span className="positive-change"><TrendingUp size={13} /> Detected zones</span></div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span>White-space candidates</span><div className="kpi-icon purple"><MapPin size={19} /></div></div>
              <div className="kpi-value">{recommendationData.length}</div>
              <div className="kpi-foot"><span className="neutral-change">Underserved H3 cells</span></div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span>Top PulseScore</span><div className="kpi-icon green"><Zap size={19} /></div></div>
              <div className="kpi-value">84.10<span className="value-unit">/100</span></div>
              <div className="kpi-foot"><span className="positive-change"><ArrowUpRight size={13} /> High opportunity</span></div>
            </div>
          </section>

          <section className="charts-grid">
            <div className="panel mobility-panel">
              <div className="panel-heading">
                <div><h3>Mobility activity</h3><p>Hourly GPS ping counts from the analytics API</p></div>
                <span className="panel-tag"><span className="live-dot"></span> Activity</span>
              </div>
              <div className="chart-legend"><span></span> Total GPS pings</div>
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mobilityData} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="mobilityGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16b8a6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#16b8a6" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f4" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#929baa', fontSize: 11 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#929baa', fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="mobility" stroke="#16b8a6" strokeWidth={2.5} fill="url(#mobilityGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel category-panel">
              <div className="panel-heading">
                <div><h3>Retail landscape</h3><p>Stores vs competitors by category</p></div>
                <span className="panel-tag">5 categories</span>
              </div>
              <div className="chart-legend category-legend"><span></span> Stores <span className="legend-competitor"></span> Competitors</div>
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={liveCategoryData} barGap={4} margin={{ top: 10, right: 0, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f4" />
                    <XAxis dataKey="category" tickLine={false} axisLine={false} tick={{ fill: '#929baa', fontSize: 10 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#929baa', fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="stores" fill="#16b8a6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="competitors" fill="#b9c4d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="bottom-grid">
            <div className="panel recommendations-panel">
              <div className="panel-heading">
                <div><h3>Top location recommendations</h3><p>Ranked opportunities from the PulseScore engine</p></div>
                <button className="view-all" onClick={() => setActivePage('PulseScore')}>View all <ArrowUpRight size={15} /></button>
              </div>
              <div className="recommendation-table">
                <div className="table-header"><span>LOCATION</span><span>CATEGORY</span><span>PULSESCORE</span><span>LEVEL</span></div>
                {recommendationData.slice(0, 4).map((item) => (
                  <div className="table-row" key={item.id}>
                    <span className="location-cell"><CircleDot size={15} />{item.location}</span>
                    <span>{item.category}</span>
                    <strong>{item.score.toFixed(2)}</strong>
                    <span className={`level level-${item.level.toLowerCase()}`}>{item.level}</span>
                  </div>
                ))}
              </div>
              <div className="data-note">{apiLoading ? "Loading live analytics..." : apiError ? `API error: ${apiError}` : `Live data connected: ${stores.length} stores and ${recommendationData.length} recommendations.`}</div>
            </div>

            <div className="insight-panel">
              <div className="insight-icon"><Zap size={20} /></div>
              <div className="insight-label">PULSESCORE INSIGHT</div>
              <h3>A new opportunity is emerging.</h3>
              <p>Your leading candidate scores <strong>84.10</strong> and is matched to the Lifestyle category.</p>
              <div className="insight-divider"></div>
              <div className="insight-stat"><span>Recommended category</span><strong>Lifestyle</strong></div>
              <div className="insight-stat"><span>Candidate zones</span><strong>94</strong></div>
              <button className="insight-button" onClick={() => setActivePage('PulseScore')}>Explore recommendations <ArrowUpRight size={16} /></button>
            </div>
          </section>


            </>
          ) : (
            <section className="page-content">
              <div className="page-intro">
                <div className="page-icon">
                  {activePage === 'Mobility Map' && <Map size={25} />}
                  {activePage === 'Store Analytics' && <Store size={25} />}
                  {activePage === 'Hotspots' && <Flame size={25} />}
                  {activePage === 'PulseScore' && <Target size={25} />}
                </div>
                <div>
                  <h2>{activePage} Intelligence</h2>
                  <p>
                    {activePage === 'Mobility Map' && 'Explore geographic mobility patterns and location intelligence.'}
                    {activePage === 'Store Analytics' && 'Understand retail distribution and competitor coverage.'}
                    {activePage === 'Hotspots' && 'Explore the six mobility hotspots identified by GeoPulse.'}
                    {activePage === 'PulseScore' && 'Discover and evaluate high-potential retail locations.'}
                  </p>
                </div>
              </div>

              {activePage === 'Mobility Map' && (
                <>
                  <div className="page-metrics">
                    <div className="page-metric"><span>Mobility hotspots</span><strong>6</strong></div>
                    <div className="page-metric"><span>White-space zones</span><strong>94</strong></div>
                    <div className="page-metric"><span>Analysis engine</span><strong>H3</strong></div>
                  </div>
                  <div className="page-panel">
                    <h3>GeoPulse Geographic Intelligence Map</h3>
                    <p>Explore retail stores, underserved H3 zones, and PulseScore recommendations.</p>
                    {mapData ? (
                      <>
                        <div className="page-metrics">
                          <div className="page-metric"><span>Stores</span><strong>{mapData.stores.count}</strong></div>
                          <div className="page-metric"><span>Underserved zones</span><strong>{mapData.white_space.count}</strong></div>
                          <div className="page-metric"><span>Recommendations</span><strong>{mapData.recommendations.count}</strong></div>
                        </div>
                        <MapLibreMap />
                      </>
                    ) : (
                      <p>{apiLoading ? 'Loading geographic data...' : 'Geographic data unavailable.'}</p>
                    )}
                  </div>
                </>
              )}

              {activePage === 'Store Analytics' && (
                <>
                  <div className="page-metrics">
                    <div className="page-metric"><span>Retail stores</span><strong>{stores.length}</strong></div>
                    <div className="page-metric"><span>Competitor locations</span><strong>{competitors.length}</strong></div>
                    <div className="page-metric"><span>Retail categories</span><strong>{categoryData.length}</strong></div>
                  </div>
                  <div className="page-panel">
                    <h3>Retail Category Overview</h3>
                    <div className="category-list">
                      {categoryData.map(item => (
                        <div className="category-item" key={item.category}>
                          <span>{item.category}</span>
                          <strong>{item.stores} stores</strong>
                          <span>{item.competitors} competitors</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activePage === 'Hotspots' && (
                <>
                  <div className="page-metrics">
                    <div className="page-metric">
                      <span>Detected hotspots</span>
                      <strong>{hotspots.length}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Total GPS pings</span>
                      <strong>{hotspots.reduce((sum, item) => sum + Number(item.gps_ping_count || 0), 0).toLocaleString()}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Unique devices</span>
                      <strong>{hotspots.reduce((sum, item) => sum + Number(item.unique_devices || 0), 0).toLocaleString()}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Analysis engine</span>
                      <strong>H3</strong>
                    </div>
                  </div>

                  <div className="page-panel hotspot-explorer">
                    <h3><Flame size={22} /> Mobility Hotspot Explorer</h3>
                    <p>Live hotspot intelligence from the GeoPulse mobility dataset.</p>

                    {apiLoading ? (
                      <p>Loading hotspot records...</p>
                    ) : hotspots.length === 0 ? (
                      <p>No hotspot records are currently available.</p>
                    ) : (
                      <div className="hotspot-grid">
                        {hotspots.map((item) => (
                          <article className="hotspot-card" key={item.hotspot_id}>
                            <div className="hotspot-card-heading">
                              <span>Hotspot #{item.hotspot_id}</span>
                              <span className="hotspot-type">
                                {item.hotspot_type === 'Major Mobility Region'
                                  ? 'Major Region'
                                  : 'Localized Cluster'}
                              </span>
                            </div>

                            <div className="hotspot-pings">
                              {Number(item.gps_ping_count).toLocaleString()}
                              <small>GPS pings</small>
                            </div>

                            <div className="hotspot-details">
                              <div>
                                <span>Unique devices</span>
                                <strong>{Number(item.unique_devices).toLocaleString()}</strong>
                              </div>
                              <div>
                                <span>Nearest store</span>
                                <strong>{item.nearest_store_name}</strong>
                              </div>
                              <div>
                                <span>Store category</span>
                                <strong>{item.nearest_store_category}</strong>
                              </div>
                              <div>
                                <span>Store distance</span>
                                <strong>{Number(item.nearest_store_distance_m).toLocaleString(undefined, { maximumFractionDigits: 0 })} m</strong>
                              </div>
                            </div>

                            <div className="hotspot-coordinates">
                              <span>Latitude: {Number(item.center_latitude).toFixed(6)}</span>
                              <span>Longitude: {Number(item.center_longitude).toFixed(6)}</span>
                            </div>

                            <div className="hotspot-distance-band">
                              Retail distance: {item.retail_distance_band}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activePage === 'PulseScore' && (
                <>
                  <div className="page-metrics">
                    <div className="page-metric"><span>Candidate locations</span><strong>94</strong></div>
                    <div className="page-metric"><span>Top PulseScore</span><strong>84.10</strong></div>
                    <div className="page-metric"><span>High recommendations</span><strong>2</strong></div>
                  </div>
                  <div className="page-panel scenario-panel">
                    <h3>What-If Scenario Simulator</h3>
                    <p>Adjust the scoring weights to explore how retail opportunity rankings change.</p>

                    {[
                      ['mobility', 'Mobility', 'GPS mobility intensity'],
                      ['underserved', 'Underserved opportunity', 'Retail coverage gap'],
                      ['competitor', 'Competitor opportunity', 'Competitive landscape'],
                      ['categoryFit', 'Category fit', 'Retail category alignment']
                    ].map(([key, label, description]) => (
                      <div className="scenario-control" key={key}>
                        <div className="scenario-control-heading">
                          <label htmlFor={`weight-${key}`}>{label}</label>
                          <strong>{scenarioWeights[key]}%</strong>
                        </div>
                        <input
                          id={`weight-${key}`}
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={scenarioWeights[key]}
                          onChange={(event) => setScenarioWeights(previous => ({
                            ...previous,
                            [key]: Number(event.target.value)
                          }))}
                        />
                        <small>{description}</small>
                      </div>
                    ))}

                    <div className="scenario-total">
                      <span>Total selected weight: {scenarioTotalWeight}%</span>
                      <span>Normalized to 100% for scoring</span>
                    </div>

                    <button
                      className="scenario-reset"
                      onClick={() => setScenarioWeights({
                        mobility: 35,
                        underserved: 30,
                        competitor: 20,
                        categoryFit: 15
                      })}
                    >
                      Reset baseline weights
                    </button>
                  </div>

                  <div className="page-panel scenario-results">
                    <h3>Scenario Results — Top 10 Candidates</h3>
                    <p>Rankings update automatically when you adjust the weights.</p>

                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Rank</th>
                            <th>H3 Candidate</th>
                            <th>Category</th>
                            <th>Scenario Score</th>
                            <th>Baseline Score</th>
                            <th>Difference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {scenarioRecommendations.slice(0, 10).map(item => (
                            <tr key={item.id}>
                              <td>#{item.scenarioRank}</td>
                              <td>{item.location}</td>
                              <td>{item.category}</td>
                              <td>{item.scenarioScore.toFixed(2)}</td>
                              <td>{Number(item.score).toFixed(2)}</td>
                              <td>
                                {(item.scenarioScore - Number(item.score) >= 0 ? '+' : '')}
                                {(item.scenarioScore - Number(item.score)).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <p className="scenario-disclaimer">
                      Scenario scores are hypothetical and do not overwrite the original Day 15 PulseScore recommendations.
                    </p>
                  </div>

                  <div className="page-panel">
                    <h3>Top PulseScore Recommendations</h3>
                    <div className="category-list">
                      {recommendationData.slice(0, 4).map(item => (
                        <div className="category-item" key={item.id}>
                          <span>{item.location}</span>
                          <strong>{item.score.toFixed(2)}</strong>
                          <span className={`level level-${item.level.toLowerCase()}`}>{item.level}</span>
                        </div>
                      ))}
                    </div>
                    <p className="page-disclaimer">
                      All recommendations are retrieved live from the Day 15 PulseScore engine API.
                    </p>
                  </div>
                </>
              )}

              {activePage === 'Pipeline Monitor' && (
                <>
                  <div className="page-metrics">
                    <div className="page-metric">
                      <span>Pipeline status</span>
                      <strong>{pipelineStatus?.status || 'NOT RUN'}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Execution duration</span>
                      <strong>{pipelineStatus?.duration_seconds != null
                        ? `${Number(pipelineStatus.duration_seconds).toFixed(2)} s`
                        : '—'}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Source validation</span>
                      <strong>{pipelineStatus?.source_validation?.passed ? 'Passed' : 'Pending'}</strong>
                    </div>
                    <div className="page-metric">
                      <span>Data quality</span>
                      <strong>{pipelineStatus?.data_quality?.passed ? 'Passed' : 'Pending'}</strong>
                    </div>
                  </div>

                  <div className="page-panel">
                    <h3>Pipeline Execution Monitor</h3>
                    <p>Latest execution report retrieved from the GeoPulse backend.</p>

                    {!pipelineStatus ? (
                      <p>Loading pipeline execution report...</p>
                    ) : (
                      <>
                        <div className="category-list">
                          <div className="category-item">
                            <span>Overall execution</span>
                            <strong>{pipelineStatus.status}</strong>
                          </div>
                          <div className="category-item">
                            <span>Started at</span>
                            <strong>{pipelineStatus.started_at || '—'}</strong>
                          </div>
                          <div className="category-item">
                            <span>Completed at</span>
                            <strong>{pipelineStatus.completed_at || '—'}</strong>
                          </div>
                        </div>

                        <h3>Automated Processing</h3>
                        <div className="category-list">
                          <div className="category-item">
                            <span>Hourly mobility processing</span>
                            <strong>
                              {pipelineStatus.processing?.passed ? 'PASSED' : 'FAILED'}
                            </strong>
                          </div>
                          <div className="category-item">
                            <span>Raw GPS records processed</span>
                            <strong>
                              {Number(pipelineStatus.processing?.hourly_mobility?.source_rows || 0).toLocaleString()}
                            </strong>
                          </div>
                          <div className="category-item">
                            <span>Hourly records generated</span>
                            <strong>
                              {Number(pipelineStatus.processing?.hourly_mobility?.output_rows || 0).toLocaleString()}
                            </strong>
                          </div>
                        </div>

                        <h3>Data Quality Checks</h3>
                        <div className="category-list">
                          {Object.entries(pipelineStatus.data_quality?.checks || {}).map(([name, check]) => (
                            <div className="category-item" key={name}>
                              <span>{name.replaceAll('_', ' ')}</span>
                              <strong>
                                {check.passed ? 'PASSED' : 'FAILED'} · {check.rows ?? 0} rows
                              </strong>
                            </div>
                          ))}
                        </div>

                        <h3>Processed Record Counts</h3>
                        <div className="category-list">
                          {Object.entries(pipelineStatus.record_counts || {}).map(([name, count]) => (
                            <div className="category-item" key={name}>
                              <span>{name.replaceAll('_', ' ')}</span>
                              <strong>{Number(count).toLocaleString()}</strong>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </section>
          )}
          <footer className="footer">
            <span>© 2026 GeoPulse · Location Intelligence Platform</span>
            <span>Built with React + Vite <span className="footer-dot">●</span></span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
