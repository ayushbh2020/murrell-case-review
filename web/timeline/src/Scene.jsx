import { useState, useMemo, useRef, useLayoutEffect } from 'react'
import { range } from 'd3'
import { cases, colors, first, last, x, year, arrange } from './model'

const axis = range(first, last + 1)
const guideYears = [1993, 1998, 2003, 2008, 2013, 2018, 2023, 2026]
const maxOffset = Math.max(...arrange(cases).map((p) => Math.abs(p.offset)))

export default function Scene({ rows, active, onPick }) {
  const host = useRef()
  const [[width, height], resize] = useState([800, 450])
  const [hover, show] = useState(null)
  useLayoutEffect(() => {
    const ob = new ResizeObserver(([e]) => resize([e.contentRect.width, e.contentRect.height]))
    ob.observe(host.current)
    return () => ob.disconnect()
  }, [])

  const points = useMemo(() => arrange(rows), [rows])
  const ticks = width < 500 ? [1993, 2000, 2007, 2014, 2021, 2026] : guideYears
  const scale = Math.min((width - 38) / axis.length, (height - 76) / 12)
  const center = height / 2
  // Leave space for the tooltip and selection ring, even on the tallest stack.
  const verticalScale = Math.min(scale, (center - 44) / (maxOffset + 0.9))
  const screenX = (yr) => width / 2 + x(yr) * scale
  const screenY = (point) => center - point.offset * verticalScale
  const chosen = points.find((p) => p.id === hover) || points.find((p) => p.id === active?.id)
  const cx = chosen && screenX(year(chosen))
  const cy = chosen && screenY(chosen)

  // Use the closest block so narrow year columns are still easy to tap.
  function hit(e) {
    const rect = host.current.getBoundingClientRect()
    let best
    let distance = Math.max(11, scale * 0.8)
    for (const p of points) {
      const dx = screenX(year(p)) - e.clientX + rect.left
      const dy = screenY(p) - e.clientY + rect.top
      const d = Math.hypot(dx, dy)
      if (d < distance) {
        distance = d
        best = p
      }
    }
    return best
  }

  return (
    <div className="stage" ref={host}>
      <svg
        className="labels"
        width={width}
        height={height}
        style={{ cursor: hover ? 'pointer' : 'default' }}
        onPointerMove={(e) => show(hit(e)?.id)}
        onPointerLeave={() => show(null)}
        onClick={(e) => {
          const target = hit(e)
          if (target) onPick(target)
          show(null)
        }}
      >
        {axis.map((yr) => (
          <g key={yr} transform={'translate(' + screenX(yr) + ',0)'}>
            <path
              d={'M0 ' + (height - 28) + 'V' + center}
              stroke="#9aaecc"
              opacity={ticks.includes(yr) ? 0.16 : 0.06}
              strokeDasharray="2 5"
            />
            <circle cy={center} r={1.7} fill="#89a1b9" />
            {ticks.includes(yr) && (
              <text y={height - 11} textAnchor="middle">
                {yr}
              </text>
            )}
          </g>
        ))}
        <path d={'M15 ' + center + 'H' + (width - 15)} stroke="#637f92" />
        {points.map((p) => (
          <rect
            key={p.id}
            x={screenX(year(p)) - 0.4 * scale}
            y={screenY(p) - 0.59 * verticalScale}
            width={0.8 * scale}
            height={1.18 * verticalScale}
            rx="2"
            fill={colors[p.side]}
          />
        ))}
        {chosen && (
          <g>
            <circle
              cx={cx}
              cy={cy}
              r={Math.max(8, verticalScale * 0.89)}
              stroke="#f0fffa"
              strokeWidth="1.4"
              fill="none"
            />
            <line
              x1={cx}
              x2={cx}
              y1={cy + (cy < center ? -1 : 1) * verticalScale * 0.9}
              y2={cy < center ? 40 : height - 51}
              stroke="#d5edec"
              opacity=".56"
              strokeDasharray="3 3"
            />
          </g>
        )}
      </svg>
      {chosen && (
        <div
          className="tooltip"
          style={{
            left: Math.max(Math.min(width - 122, cx), 122),
            [cy < center ? 'top' : 'bottom']: cy < center ? 4 : 26,
          }}
        >
          <b style={{ color: colors[chosen.side] }}>{year(chosen)}</b> {chosen.title}
        </div>
      )}
    </div>
  )
}
