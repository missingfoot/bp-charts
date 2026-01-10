import { dailyReports } from '../../data/dailyReports'

export const DailySummary = ({ day, medications = [] }) => {
  if (!day) return null

  // Filter medications active on this day
  const activeMeds = medications.filter(med => {
    if (med.startDate > day.fullDate) return false
    if (med.endDate && med.endDate < day.fullDate) return false
    return true
  })

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })
  }

  return (
    <div className="w-full">
      <div className="mb-4">
        <div className="text-sm text-gray-400">Daily Summary</div>
        <div className="text-base font-semibold text-gray-900">
          {formatDate(day.fullDate)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <div className="text-sm text-gray-500 mb-1">Average BP</div>
          <div className="text-2xl font-bold">
            <span className="text-red-500">{day.avgSbp}</span>
            <span className="text-gray-400">/</span>
            <span className="text-blue-500">{day.avgDbp}</span>
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500 mb-1">High</div>
          <div className="text-xl font-bold text-red-500">{day.maxSbp}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 mb-1">Low</div>
          <div className="text-xl font-bold text-green-500">{day.minSbp}</div>
        </div>

        <div>
          <div className="text-sm text-gray-500 mb-1">At Target</div>
          <div className="text-xl font-bold text-gray-900">{day.percentAtTarget}%</div>
          <div className="text-xs text-gray-400">{day.atTarget}/{day.readings}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 mb-1">Avg HR</div>
          <div className="text-xl font-bold text-teal-500">{day.avgHr}</div>
        </div>

        <div>
          <div className="text-sm text-gray-500 mb-1">Readings</div>
          <div className="text-xl font-bold text-gray-900">{day.readings}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 mb-1">Range</div>
          <div className="text-xl font-bold text-gray-900">{day.range}<span className="text-sm font-normal text-gray-400 ml-1">mmHg</span></div>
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
        const observations = dailyReports[day.fullDate] || []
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
