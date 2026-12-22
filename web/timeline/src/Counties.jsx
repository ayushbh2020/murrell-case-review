import { useRef, useEffect } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { geography } from './model'
const centers = {
  'Los Angeles': [-118.22, 34.42],
  'San Bernardino': [-116.1, 34.99],
  'San Diego': [-116.75, 33.08],
}
export default function Counties({ rows, choose }) {
  const host = useRef(),
    markers = useRef([]),
    action = useRef()
  action.current = choose
  useEffect(() => {
    const map = new maplibregl.Map({
      container: host.current,
      attributionControl: false,
      renderWorldCopies: false,
      style: {
        version: 8,
        sources: { counties: { type: 'geojson', data: geography } },
        layers: [
          { id: 'back', type: 'background', paint: { 'background-color': '#0a1321' } },
          {
            id: 'land',
            type: 'fill',
            source: 'counties',
            paint: {
              'fill-color': ['match', ['get', 'name'], Object.keys(centers), '#225054', '#152538'],
            },
          },
          {
            id: 'borders',
            type: 'line',
            source: 'counties',
            paint: { 'line-color': '#597187', 'line-width': 1 },
          },
        ],
      },
      bounds: [
        [-119.5, 32.4],
        [-114.45, 35.95],
      ],
      fitBoundsOptions: { padding: 20 },
      pitch: 16,
      dragRotate: false,
    })
    markers.current = Object.entries(centers).map(([county, location]) => {
      const button = document.createElement('button')
      button.className = 'pin'
      button.onclick = () => action.current(county)
      new maplibregl.Marker({ element: button }).setLngLat(location).addTo(map)
      return { county, button }
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    return () => map.remove()
  }, [])
  useEffect(() => {
    for (const { county, button } of markers.current) {
      const count = rows.filter((r) => r.county === county).length
      button.textContent = county + ' · ' + count
      button.setAttribute('aria-label', button.textContent)
      button.disabled = !count
    }
  }, [rows])
  return (
    <div className="stage">
      <div className="map" ref={host} />
      <small className="credit">County boundaries · U.S. Census Bureau, 2017 via us-atlas</small>
    </div>
  )
}
