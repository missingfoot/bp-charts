import { getWeekObservations } from '../../utils/dataProcessing'

export const WeeklySummary = ({ week, medications = [] }) => {
  if (!week) return null

  // Filter medications active during this week
  const activeMeds = medications.filter(med => {
    if (med.startDate > week.weekEnd) return false
    if (med.endDate && med.endDate < week.weekStart) return false
    return true
  })

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }

  return (
    <div className="w-full">
      <div className="mb-4">
        <div className="text-sm text-gray-400">Week Summary</div>
        <div className="text-base font-semibold text-gray-900">
          {formatDate(week.weekStart)} – {formatDate(week.weekEnd)}
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        <div className="py-2.5 flex justify-between items-center">
          <span className="text-sm text-gray-500">Average BP</span>
          <span className="text-lg font-bold">
            <span className="text-red-500">{week.avgSbp}</span>
            <span className="text-gray-400">/</span>
            <span className="text-blue-500">{week.avgDbp}</span>
          </span>
        </div>

        <div className="grid grid-cols-2">
          <div className="py-2.5 pr-2 flex justify-between items-center">
            <span className="text-sm text-gray-500">High</span>
            <span className="text-lg font-bold text-red-500">{week.maxSbp}</span>
          </div>
          <div className="py-2.5 pl-2 flex justify-between items-center border-l border-gray-100">
            <span className="text-sm text-gray-500">Low</span>
            <span className="text-lg font-bold text-green-500">{week.minSbp}</span>
          </div>
        </div>

        <div className="py-2.5 flex justify-between items-center">
          <span className="text-sm text-gray-500">At Target</span>
          <span className="text-base"><span className="font-bold text-gray-900">{week.percentAtTarget}%</span> <span className="text-gray-400">({week.atTarget}/{week.readings})</span></span>
        </div>

        <div className="py-2.5 flex justify-between items-center">
          <span className="text-sm text-gray-500">Avg HR</span>
          <span className="text-lg font-bold text-teal-500">{week.avgHr}</span>
        </div>

        <div className="py-2.5 flex justify-between items-center">
          <span className="text-sm text-gray-500">Readings</span>
          <span className="text-lg font-bold text-gray-900">{week.readings}</span>
        </div>
      </div>

      {activeMeds.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-400 mb-2">Medications</div>
          <div className="space-y-2">
            {activeMeds.map((med) => (
              <div key={med.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: med.color }}></div>
                  <span className="text-sm font-medium text-gray-700">{med.name}</span>
                </div>
                <span className="text-xs text-gray-400">{med.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(() => {
        const observations = getWeekObservations(week)
        if (observations.length === 0) return null
        return (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-400 mb-2">Observations</div>
            <ul className="space-y-2">
              {observations.map((obs, i) => (
                <li key={i} className="text-sm text-gray-600 flex gap-2">
                  <span className="text-gray-300">•</span>
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })()}
    </div>
  )
}
