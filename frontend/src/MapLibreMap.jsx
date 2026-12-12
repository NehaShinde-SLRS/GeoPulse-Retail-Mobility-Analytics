
import { useEffect, useRef, useState } from 'react'
import { Map, NavigationControl, ScaleControl, Popup, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-gl-worker.mjs`)

const API_URL = '/api/map-geojson'

export default function MapLibreMap() {
  const mapContainer = useRef(null)
  const mapRef = useRef(null)
  const [mapData, setMapData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const [visible, setVisible] = useState({
    mobility: true,
    stores: true,
    catchments: true,
    competitors: true
  })

  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    let cancelled = false

    async function loadMapData() {
      try {
        const response = await fetch(API_URL)
        if (!response.ok) {
          throw new Error(`Map API returned ${response.status}`)
        }

        const result = await response.json()
        if (!cancelled) setMapData(result)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadMapData()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!mapData || !mapContainer.current || mapRef.current) return

    const map = new Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: [
              'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            ],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm-base',
            type: 'raster',
            source: 'osm-tiles'
          }
        ]
      },
      center: [73.88, 18.52],
      zoom: 10,
      pitch: 0
    })

    mapRef.current = map

    map.on('error', (event) => {
      console.error('GeoPulse MapLibre error:', event.error || event)
    })

    map.on('idle', () => {
      console.log('GeoPulse MapLibre diagnostics:', {
        styleLoaded: map.isStyleLoaded(),
        layers: map.getStyle().layers.map(layer => layer.id),
        sources: Object.keys(map.getStyle().sources),
        storeFeatures: map.getSource('store-source') ? 20 : 0,
        catchmentFeatures: map.getSource('catchment-source') ? 20 : 0,
        competitorFeatures: map.getSource('competitor-source') ? 30 : 0,
        mobilityFeatures: map.getSource('mobility-source') ? 94 : 0
      })
    })

    map.addControl(new NavigationControl(), 'top-right')
    map.addControl(new ScaleControl(), 'bottom-left')

    map.on('load', () => {
      // Mobility source and heatmap
      map.addSource('mobility-source', {
        type: 'geojson',
        data: mapData.mobility
      })

      map.addLayer({
        id: 'mobility-heatmap',
        type: 'heatmap',
        source: 'mobility-source',
        maxzoom: 16,
        paint: {
          'heatmap-weight': [
            'interpolate', ['linear'],
            ['get', 'gps_ping_count'],
            0, 0,
            12000, 1
          ],
          'heatmap-intensity': [
            'interpolate', ['linear'], ['zoom'],
            8, 0.8, 15, 2
          ],
          'heatmap-radius': [
            'interpolate', ['linear'], ['zoom'],
            8, 18, 15, 45
          ],
          'heatmap-opacity': 0.8
        }
      })

      // Catchment polygons
      map.addSource('catchment-source', {
        type: 'geojson',
        data: mapData.catchments
      })

      map.addLayer({
        id: 'catchment-fill',
        type: 'fill',
        source: 'catchment-source',
        paint: {
          'fill-color': '#14b8a6',
          'fill-opacity': 0.18
        }
      })

      map.addLayer({
        id: 'catchment-outline',
        type: 'line',
        source: 'catchment-source',
        paint: {
          'line-color': '#0f766e',
          'line-width': 1.5
        }
      })

      // Competitor markers
      map.addSource('competitor-source', {
        type: 'geojson',
        data: mapData.competitors
      })

      map.addLayer({
        id: 'competitor-markers',
        type: 'circle',
        source: 'competitor-source',
        paint: {
          'circle-radius': 6,
          'circle-color': '#f97316',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5
        }
      })

      // Store markers
      map.addSource('store-source', {
        type: 'geojson',
        data: mapData.stores
      })

      map.addLayer({
        id: 'store-markers',
        type: 'circle',
        source: 'store-source',
        paint: {
          'circle-radius': 7,
          'circle-color': '#2563eb',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2
        }
      })

      // Interactive popups
      const popupLayers = [
        {
          id: 'store-markers',
          title: 'Store',
          fields: ['name', 'category', 'store_id']
        },
        {
          id: 'competitor-markers',
          title: 'Competitor',
          fields: ['name', 'category', 'competitor_id', 'size_sqft']
        },
        {
          id: 'catchment-fill',
          title: 'Store Catchment',
          fields: ['name', 'category', 'store_id']
        },
        {
          id: 'mobility-heatmap',
          title: 'Mobility Cell',
          fields: ['h3_cell', 'gps_ping_count', 'mobility_score', 'mobility_level']
        }
      ]

      popupLayers.forEach(({ id, title, fields }) => {
        map.on('click', id, (event) => {
          const properties = event.features?.[0]?.properties
          if (!properties) return

          const content = document.createElement('div')
          const heading = document.createElement('strong')
          heading.textContent = title
          content.appendChild(heading)

          fields.forEach((field) => {
            if (properties[field] !== undefined && properties[field] !== null) {
              const line = document.createElement('div')
              line.textContent = `${field.replaceAll('_', ' ')}: ${properties[field]}`
              content.appendChild(line)
            }
          })

          new Popup()
            .setLngLat(event.lngLat)
            .setDOMContent(content)
            .addTo(map)
        })

        map.on('mouseenter', id, () => {
          map.getCanvas().style.cursor = 'pointer'
        })
        map.on('mouseleave', id, () => {
          map.getCanvas().style.cursor = ''
        })
      })
      // Automatically fit all geographic layers in the initial view
      const bounds = [
        [Infinity, Infinity],
        [-Infinity, -Infinity]
      ]

      function collectCoordinates(coordinates) {
        if (
          Array.isArray(coordinates) &&
          coordinates.length >= 2 &&
          typeof coordinates[0] === 'number' &&
          typeof coordinates[1] === 'number'
        ) {
          bounds[0][0] = Math.min(bounds[0][0], coordinates[0])
          bounds[0][1] = Math.min(bounds[0][1], coordinates[1])
          bounds[1][0] = Math.max(bounds[1][0], coordinates[0])
          bounds[1][1] = Math.max(bounds[1][1], coordinates[1])
          return
        }

        if (Array.isArray(coordinates)) {
          coordinates.forEach(collectCoordinates)
        }
      }

      [
        mapData.stores,
        mapData.catchments,
        mapData.competitors,
        mapData.mobility
      ].forEach(layer => {
        layer.features.forEach(item => {
          collectCoordinates(item.geometry.coordinates)
        })
      })

      if (
        Number.isFinite(bounds[0][0]) &&
        Number.isFinite(bounds[1][0])
      ) {
        map.fitBounds(bounds, {
          padding: 65,
          maxZoom: 11,
          duration: 0
        })
      }
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [mapData])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    const layerGroups = {
      mobility: ['mobility-heatmap'],
      stores: ['store-markers'],
      catchments: ['catchment-fill', 'catchment-outline'],
      competitors: ['competitor-markers']
    }

    Object.entries(layerGroups).forEach(([key, layerIds]) => {
      layerIds.forEach((layerId) => {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(
            layerId,
            'visibility',
            visible[key] ? 'visible' : 'none'
          )
        }
      })
    })
  }, [visible, mapData])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const applyCategoryFilter = () => {
      const layerIds = [
        'store-markers',
        'competitor-markers',
        'catchment-fill',
        'catchment-outline'
      ]

      if (!layerIds.every(id => map.getLayer(id))) return

      const filter = selectedCategory === 'All'
        ? null
        : ['==', ['get', 'category'], selectedCategory]

      layerIds.forEach(id => map.setFilter(id, filter))
    }

    if (map.getLayer('store-markers')) {
      applyCategoryFilter()
    } else {
      map.once('load', applyCategoryFilter)
    }

    return () => map.off('load', applyCategoryFilter)
  }, [selectedCategory, mapData])

  if (loading) return <div className="map-status">Loading GeoPulse map data...</div>
  if (error) return <div className="map-status">Map error: {error}</div>

  return (
    <section className="maplibre-panel">
      <div className="maplibre-toolbar">
        <strong>GeoPulse Interactive Map</strong>
        <div className="maplibre-filters">
          <label>
            Category
            <select
              value={selectedCategory}
              onChange={(event) => {
              const category = event.target.value
              setSelectedCategory(category)

              const map = mapRef.current
              if (!map || !mapData) return

              const updateSource = (sourceId, collection) => {
                const source = map.getSource(sourceId)
                if (!source || !collection) return

                const features = category === 'All'
                  ? collection.features
                  : collection.features.filter(
                      feature => feature.properties?.category === category
                    )

                source.setData({
                  ...collection,
                  features
                })
              }

              updateSource('store-source', mapData.stores)
              updateSource('catchment-source', mapData.catchments)
              updateSource('competitor-source', mapData.competitors)
            }}
            >
              <option value="All">All categories</option>
              <option value="Convenience">Convenience</option>
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Supermarket">Supermarket</option>
            </select>
          </label>
          <label title="Date-level observations are not available in the current datasets.">
            Date
            <input type="date" disabled />
          </label>
        </div>
        <div className="maplibre-toggles">
          {[
            ['mobility', 'GPS Mobility Heatmap'],
            ['stores', 'Stores'],
            ['catchments', 'Catchments'],
            ['competitors', 'Competitors']
          ].map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={visible[key]}
                onChange={(event) =>
                  setVisible(previous => ({
                    ...previous,
                    [key]: event.target.checked
                  }))
                }
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div ref={mapContainer} className="maplibre-canvas" />

      <div className="maplibre-summary">
        <span>Stores: {selectedCategory === 'All' ? mapData.counts.stores : mapData.stores.features.filter(f => f.properties?.category === selectedCategory).length}</span>
        <span>Catchments: {selectedCategory === 'All' ? mapData.counts.catchments : mapData.catchments.features.filter(f => f.properties?.category === selectedCategory).length}</span>
        <span>Competitors: {selectedCategory === 'All' ? mapData.counts.competitors : mapData.competitors.features.filter(f => f.properties?.category === selectedCategory).length}</span>
        <span>Mobility cells: {mapData.counts.mobility_cells}</span>
      </div>
      <p className="maplibre-note">
        Mobility heatmap represents aggregated H3 GPS ping counts, not raw GPS trajectories.
      </p>
    </section>
  )
}
