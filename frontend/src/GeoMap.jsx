
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

function GeoMap({ mapData }) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!mapData || !containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current).setView(
      [18.5204, 73.8567],
      12
    )

    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map)

    const storeLayer = L.layerGroup()
    const whiteSpaceLayer = L.layerGroup()
    const recommendationLayer = L.layerGroup()

    const addPopup = (marker, title, details) => {
      const content = document.createElement('div')
      const heading = document.createElement('strong')
      heading.textContent = title
      content.appendChild(heading)

      details.forEach(detail => {
        const line = document.createElement('div')
        line.textContent = detail
        content.appendChild(line)
      })

      marker.bindPopup(content)
    }

    const stores = mapData.stores?.data || []
    const zones = mapData.white_space?.data || []
    const recommendations = mapData.recommendations?.data || []

    stores.forEach(store => {
      const lat = Number(store.latitude)
      const lng = Number(store.longitude)

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

      const marker = L.circleMarker([lat, lng], {
        radius: 7,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.9,
        weight: 2
      })

      addPopup(marker, store.name || 'Retail Store', [
        `Category: ${store.category || 'Unknown'}`,
        `Store ID: ${store.store_id || 'N/A'}`
      ])

      marker.addTo(storeLayer)
    })

    zones.forEach(zone => {
      const lat = Number(zone.latitude)
      const lng = Number(zone.longitude)

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

      const marker = L.circleMarker([lat, lng], {
        radius: 5,
        color: '#d97706',
        fillColor: '#f59e0b',
        fillOpacity: 0.65,
        weight: 1
      })

      addPopup(marker, 'Underserved H3 Zone', [
        `H3: ${zone.h3_cell || 'N/A'}`,
        `Opportunity: ${zone.opportunity_level || 'N/A'}`,
        `Mobility score: ${zone.mobility_intensity_score ?? 'N/A'}`
      ])

      marker.addTo(whiteSpaceLayer)
    })

    recommendations.forEach(item => {
      const lat = Number(item.latitude)
      const lng = Number(item.longitude)

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#047857',
        fillColor: '#10b981',
        fillOpacity: 0.85,
        weight: 2
      })

      addPopup(marker, 'PulseScore Recommendation', [
        `Rank: ${item.recommendation_rank}`,
        `Category: ${item.recommended_category}`,
        `PulseScore: ${item.PulseScore}`,
        `Level: ${item.recommendation_level}`,
        `H3: ${item.h3_cell}`
      ])

      marker.addTo(recommendationLayer)
    })

    storeLayer.addTo(map)
    whiteSpaceLayer.addTo(map)
    recommendationLayer.addTo(map)

    L.control.layers(null, {
      'Retail Stores': storeLayer,
      'Underserved H3 Zones': whiteSpaceLayer,
      'PulseScore Recommendations': recommendationLayer
    }).addTo(map)

    const allPoints = [
      ...stores,
      ...zones,
      ...recommendations
    ]
      .map(item => [Number(item.latitude), Number(item.longitude)])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng))

    if (allPoints.length > 0) {
      map.fitBounds(L.latLngBounds(allPoints), { padding: [30, 30] })
    }

    setTimeout(() => map.invalidateSize(), 100)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [mapData])

  return <div ref={containerRef} className="geopulse-map" />
}

export default GeoMap
