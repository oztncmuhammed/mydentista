import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'

// Simple SVG-based Odontogram Component
// This is a basic representation - can be enhanced with more detailed tooth states

const TOOTH_NUMBERS = {
  // Upper jaw (1-16, right to left)
  upper: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  // Lower jaw (17-32, left to right)
  lower: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
}

const TOOTH_STATES = {
  healthy: { color: '#10b981', label: 'Sağlıklı' },
  decayed: { color: '#ef4444', label: 'Çürük' },
  filled: { color: '#3b82f6', label: 'Dolgu' },
  missing: { color: '#9ca3af', label: 'Eksik' },
  crown: { color: '#f59e0b', label: 'Kron' },
  rootCanal: { color: '#8b5cf6', label: 'Kanal Tedavisi' },
  implant: { color: '#06b6d4', label: 'İmplant' },
}

export const Odontogram = ({ patientId, onToothClick }) => {
  const [toothStates, setToothStates] = useState({})

  const handleToothClick = (toothNumber) => {
    const currentState = toothStates[toothNumber]
    const states = Object.keys(TOOTH_STATES)
    const currentIndex = states.indexOf(currentState || 'healthy')
    const nextIndex = (currentIndex + 1) % states.length
    const nextState = states[nextIndex]

    setToothStates({
      ...toothStates,
      [toothNumber]: nextState,
    })

    onToothClick?.(toothNumber, nextState)
  }

  const getToothColor = (toothNumber) => {
    const state = toothStates[toothNumber] || 'healthy'
    return TOOTH_STATES[state].color
  }

  const Tooth = ({ number, x, y }) => (
    <g onClick={() => handleToothClick(number)} className="cursor-pointer">
      <rect
        x={x}
        y={y}
        width="24"
        height="32"
        rx="4"
        fill={getToothColor(number)}
        stroke="#1f2937"
        strokeWidth="1"
        className="hover:opacity-80 transition-opacity"
      />
      <text
        x={x + 12}
        y={y + 20}
        textAnchor="middle"
        className="text-xs font-semibold fill-white pointer-events-none"
        fontSize="10"
      >
        {number}
      </text>
    </g>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Odontogram (Diş Haritası)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-4">
          <svg width="600" height="400" viewBox="0 0 600 400" className="border rounded-lg">
            {/* Upper Jaw */}
            <text x="300" y="30" textAnchor="middle" className="text-sm font-semibold" fontSize="14">
              Üst Çene
            </text>
            <g transform="translate(100, 50)">
              {TOOTH_NUMBERS.upper.map((number, index) => (
                <Tooth
                  key={number}
                  number={number}
                  x={index * 28}
                  y={0}
                />
              ))}
            </g>

            {/* Lower Jaw */}
            <text x="300" y="280" textAnchor="middle" className="text-sm font-semibold" fontSize="14">
              Alt Çene
            </text>
            <g transform="translate(100, 300)">
              {TOOTH_NUMBERS.lower.map((number, index) => (
                <Tooth
                  key={number}
                  number={number}
                  x={index * 28}
                  y={0}
                />
              ))}
            </g>
          </svg>

          {/* Legend */}
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {Object.entries(TOOTH_STATES).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: value.color }}
                />
                <span className="text-sm">{value.label}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground text-center mt-2">
            Diş üzerine tıklayarak durumunu değiştirebilirsiniz
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

