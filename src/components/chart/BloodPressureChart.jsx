import { useState } from 'react'
import { ComposedChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, ReferenceArea, Bar } from 'recharts'
import { rawData } from '../../data/readings'
import { medications } from '../../data/medications'
import { processData, calculateHourlyData, calculateDailyData, calculateWeeklyData, calculateCKDMetrics } from '../../utils/dataProcessing'
import { getWeekKey, getWeekEnd } from '../../utils/weekCalculations'
import { generateNightZones, getDayBounds, getDayBoundaryIndices, getNoonIndices, getMedicationIndices, getMedicationHours, getMedicationDates, formatDateLabel } from '../../utils/chartHelpers'
import { WeeklySummary } from '../sidebar/WeeklySummary'
import { ScrollableChartTab } from './ScrollableChartTab'

// Process all data
const chartData = processData(rawData)
const uniqueDates = [...new Set(rawData.map(d => d.date))]
const hourlyData = calculateHourlyData(chartData)
const dailyData = calculateDailyData(chartData, uniqueDates)
const weeklyData = calculateWeeklyData(chartData, getWeekKey, getWeekEnd)
const ckdMetrics = calculateCKDMetrics(chartData)
const nightZones = generateNightZones(chartData)
const dayBoundaries = getDayBoundaryIndices(chartData)
const noonIndices = getNoonIndices(chartData)
const medicationData = getMedicationIndices(chartData, medications)
const medicationHours = getMedicationHours(medications)
const medicationDates = getMedicationDates(dailyData, medications)

export function BloodPressureChart() {
  const [showHR, setShowHR] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [activeTab, setActiveTab] = useState('chart')

  // Main chart state
  const [mainZoom, setMainZoom] = useState(1)
  const [mainSelectedDay, setMainSelectedDay] = useState(null)
  const [centerReading, setCenterReading] = useState(chartData[0])

  // Circadian chart state
  const [circadianZoom, setCircadianZoom] = useState(1)
  const [centerHourReading, setCenterHourReading] = useState(hourlyData[0])

  // Variability chart state
  const [variabilityZoom, setVariabilityZoom] = useState(1)
  const [centerDailyReading, setCenterDailyReading] = useState(dailyData[0])

  // Pulse chart state
  const [pulseZoom, setPulseZoom] = useState(1)
  const [pulseSelectedDay, setPulseSelectedDay] = useState(null)
  const [centerPulseReading, setCenterPulseReading] = useState(chartData[0])

  // Computed values
  const selectedBounds = mainSelectedDay ? getDayBounds(mainSelectedDay, chartData) : null
  const currentWeekKey = centerReading ? getWeekKey(centerReading.date) : null
  const currentWeek = weeklyData.find(w => w.weekStart === currentWeekKey)

  // Y-axis renderer for main chart
  const renderMainYAxis = (chartHeight) => {
    const margin = 10
    const plotHeight = chartHeight - margin * 2
    const range = 180 - 50
    const getY = (val) => margin + ((180 - val) / range) * plotHeight
    return (
      <div className="absolute left-0 top-0 bottom-0 w-10 z-20 pointer-events-none">
        <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(180) - 6}}>180</span>
        <span className="absolute text-xs text-red-400 text-right pr-2 w-full font-medium" style={{top: getY(140) - 6}}>140</span>
        <span className="absolute text-xs text-orange-400 text-right pr-2 w-full font-medium" style={{top: getY(130) - 6}}>130</span>
        <span className="absolute text-xs text-blue-400 text-right pr-2 w-full font-medium" style={{top: getY(90) - 6}}>90</span>
        <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(50) - 6}}>50</span>
      </div>
    )
  }

  // Y-axis renderer for pulse chart
  const renderPulseYAxis = (chartHeight) => {
    const margin = 10
    const plotHeight = chartHeight - margin * 2
    const range = 90 - 30
    const getY = (val) => margin + ((90 - val) / range) * plotHeight
    const minPP = Math.min(...chartData.map(d => d.pulsePressure))
    const maxPP = Math.max(...chartData.map(d => d.pulsePressure))
    return (
      <div className="absolute left-0 top-0 bottom-0 w-10 z-20 pointer-events-none">
        <span className="absolute text-xs text-orange-500 font-medium text-right pr-2 w-full" style={{top: getY(60) - 6}}>60</span>
        <span className="absolute text-xs text-teal-500 font-medium text-right pr-2 w-full" style={{top: getY(ckdMetrics.avgPulsePressure) - 6}}>Avg</span>
        <span className="absolute text-xs text-blue-500 font-medium text-right pr-2 w-full" style={{top: getY(minPP) - 6}}>Min</span>
        <span className="absolute text-xs text-red-500 font-medium text-right pr-2 w-full" style={{top: getY(maxPP) - 6}}>Max</span>
      </div>
    )
  }

  return (
    <div className="w-full h-screen-safe flex flex-col bg-gray-100">
      {/* Tab Bar */}
      <div className="bg-gray-200 px-4 pt-2 flex-shrink-0">
        <div className="flex gap-1">
          {[
            { id: 'chart', label: 'Blood Pressure' },
            { id: 'pulse', label: 'Pulse' },
            { id: 'circadian', label: 'Circadian' },
            { id: 'variability', label: 'Variability' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg ${activeTab === tab.id ? 'bg-white text-gray-900' : 'text-gray-500'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart Tab */}
      {activeTab === 'chart' && (
        <ScrollableChartTab
          data={chartData}
          centerReading={centerReading}
          onCenterReadingChange={setCenterReading}
          basePointSpacing={12}
          zoom={mainZoom}
          setZoom={setMainZoom}
          minWidth={800}
          uniqueDates={uniqueDates}
          selectedDay={mainSelectedDay}
          onDaySelect={(date) => setMainSelectedDay(mainSelectedDay === date ? null : date)}
          formatDateLabel={formatDateLabel}
          showSidebar={showSidebar}
          sidebar={<WeeklySummary week={currentWeek} medications={medications} />}
          renderReadingDisplay={(reading) => (
            <div>
              <div className="text-gray-500 mb-1">
                <div className="text-sm font-medium">{reading?.date ? new Date(reading.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''}</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-700">{reading?.time}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${reading?.isNight ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>
                    {reading?.isNight ? 'Sleeping' : 'Awake'}
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-red-500">{reading?.sbp}</span>
                  <span className="text-lg text-blue-500">/{reading?.dbp}</span>
                  <span className="text-xs text-gray-400 ml-1">mmHg</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-semibold text-teal-500">{reading?.hr}</span>
                  <span className="text-xs text-gray-400">bpm</span>
                </div>
              </div>
            </div>
          )}
          renderYAxis={renderMainYAxis}
          renderChart={(width, height) => (
            <ComposedChart width={width} height={height} data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              {nightZones.map((zone, i) => (
                <ReferenceArea key={`night-${i}`} x1={zone.start} x2={zone.end} fill="#818cf8" fillOpacity={0.25} />
              ))}
              {selectedBounds && (
                <ReferenceArea x1={selectedBounds.start} x2={selectedBounds.end} fill="#fef08a" fillOpacity={0.3} />
              )}
              {dayBoundaries.map((index, i) => (
                <ReferenceLine key={`day-${i}`} x={index} stroke="#9ca3af" strokeWidth={1} strokeDasharray="4 4" />
              ))}
              {noonIndices.map((index, i) => (
                <ReferenceLine key={`noon-${i}`} x={index} stroke="#eab308" strokeWidth={1} strokeDasharray="2 2" />
              ))}
              {medicationData.map((med) =>
                med.indices.map((index, i) => (
                  <ReferenceLine
                    key={`pill-${med.name}-${i}`}
                    x={index}
                    stroke={med.color}
                    strokeWidth={2}
                    label={{
                      position: 'top',
                      content: ({ viewBox }) => (
                        <g transform={`translate(${viewBox.x - 14}, 2)`}>
                          <circle cx="14" cy="14" r="14" fill={med.color} />
                          <g transform="translate(6, 6) scale(0.65)" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>
                          </g>
                        </g>
                      )
                    }}
                  />
                ))
              )}
              <ReferenceLine y={140} stroke="#ef4444" strokeDasharray="5 5" />
              <ReferenceLine y={130} stroke="#f97316" strokeDasharray="3 3" />
              <ReferenceLine y={90} stroke="#3b82f6" strokeDasharray="3 3" />
              <XAxis dataKey="index" hide />
              <YAxis domain={[50, 180]} hide />
              <Line type="monotone" dataKey="sbp" stroke="#ef4444" strokeWidth={2} dot={false} name="Systolic" />
              <Line type="monotone" dataKey="dbp" stroke="#3b82f6" strokeWidth={2} dot={false} name="Diastolic" />
              {showHR && (
                <Line type="monotone" dataKey="hr" stroke="#14b8a6" strokeWidth={1.5} strokeDasharray="4 2" dot={false} name="Heart Rate" />
              )}
            </ComposedChart>
          )}
          renderLegend={() => (
            <>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-gray-500">Sys</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span className="text-gray-500">Dia</span>
              </div>
              {showHR && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                  <span className="text-gray-500">HR</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <div className="w-2 h-0.5 bg-yellow-500"></div>
                <span className="text-gray-500">Noon</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-indigo-200 rounded"></div>
                <span className="text-gray-500">Sleep</span>
              </div>
              {medicationData.map((med) => (
                <div key={med.name} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: med.color }}></div>
                  <span className="text-gray-500">{med.name}</span>
                </div>
              ))}
            </>
          )}
          extraControls={
            <>
              <button
                onClick={() => setShowHR(!showHR)}
                className={`px-5 py-3 rounded-full text-sm font-medium transition-all ${showHR ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Heart Rate
              </button>
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className={`hidden lg:block px-5 py-3 rounded-full text-sm font-medium transition-all ${showSidebar ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Weekly
              </button>
            </>
          }
        />
      )}

      {/* Circadian Tab - 24-Hour Pattern */}
      {activeTab === 'circadian' && (
        <ScrollableChartTab
          data={hourlyData}
          centerReading={centerHourReading}
          onCenterReadingChange={setCenterHourReading}
          basePointSpacing={40}
          zoom={circadianZoom}
          setZoom={setCircadianZoom}
          minWidth={400}
          renderReadingDisplay={(reading) => (
            <div>
              <div className="text-gray-500 mb-1">
                <div className="text-sm font-medium">24-Hour Pattern</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-700">{reading?.hourLabel || '00:00'}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${(reading?.hour >= 23 || reading?.hour < 6) ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>
                    {(reading?.hour >= 23 || reading?.hour < 6) ? 'Night' : 'Day'}
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-red-500">{reading?.avgSbp || '-'}</span>
                  <span className="text-lg text-blue-500">/{reading?.avgDbp || '-'}</span>
                  <span className="text-xs text-gray-400 ml-1">mmHg</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-semibold text-gray-500">{reading?.count || 0}</span>
                  <span className="text-xs text-gray-400">readings</span>
                </div>
              </div>
            </div>
          )}
          renderChart={(width, height) => (
            <ComposedChart width={width} height={height} data={hourlyData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              {hourlyData.map((d, i) => (
                (d.hour >= 23 || d.hour < 6) && <ReferenceArea key={`hour-night-${i}`} x1={i - 0.5} x2={i + 0.5} fill="#818cf8" fillOpacity={0.25} />
              ))}
              {medicationHours.map((med) => (
                <ReferenceLine
                  key={`circ-med-${med.name}`}
                  x={med.hour}
                  stroke={med.color}
                  strokeWidth={3}
                  label={{
                    position: 'top',
                    content: ({ viewBox }) => (
                      <g transform={`translate(${viewBox.x - 10}, 2)`}>
                        <circle cx="10" cy="10" r="10" fill={med.color} />
                        <g transform="translate(4, 4) scale(0.5)" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>
                        </g>
                      </g>
                    )
                  }}
                />
              ))}
              <XAxis dataKey="hourLabel" hide />
              <YAxis domain={[60, 150]} hide />
              <ReferenceLine y={130} stroke="#ef4444" strokeDasharray="5 5" />
              <Bar dataKey="avgSbp" fill="#ef4444" radius={[4, 4, 0, 0]} name="Avg Systolic" />
              <Bar dataKey="avgDbp" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Avg Diastolic" />
            </ComposedChart>
          )}
          renderLegend={() => (
            <>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-red-500"></div>
                <span className="text-gray-500">Sys</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-blue-500"></div>
                <span className="text-gray-500">Dia</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-indigo-200 rounded"></div>
                <span className="text-gray-500">Night (23:00-06:00)</span>
              </div>
              {medicationHours.map((med) => (
                <div key={`circ-leg-${med.name}`} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: med.color }}></div>
                  <span className="text-gray-500">{med.name}</span>
                </div>
              ))}
            </>
          )}
          renderYAxis={(chartHeight) => {
            const margin = 10
            const plotHeight = chartHeight - margin * 2
            const range = 150 - 60
            const getY = (val) => margin + ((150 - val) / range) * plotHeight
            return (
              <div className="absolute left-0 top-0 bottom-0 w-10 z-20 pointer-events-none">
                <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(150) - 6}}>150</span>
                <span className="absolute text-xs text-red-400 text-right pr-2 w-full font-medium" style={{top: getY(130) - 6}}>130</span>
                <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(100) - 6}}>100</span>
                <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(60) - 6}}>60</span>
              </div>
            )
          }}
        />
      )}

      {/* Variability Tab */}
      {activeTab === 'variability' && (
        <ScrollableChartTab
          data={dailyData}
          centerReading={centerDailyReading}
          onCenterReadingChange={setCenterDailyReading}
          basePointSpacing={50}
          zoom={variabilityZoom}
          setZoom={setVariabilityZoom}
          minWidth={400}
          renderReadingDisplay={(reading) => (
            <div>
              <div className="text-gray-500 mb-1">
                <div className="text-sm font-medium">
                  {reading?.fullDate ? new Date(reading.fullDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-700">Range: {reading?.range || 0} mmHg</span>
                </div>
              </div>
              <div className="flex items-baseline gap-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-blue-500">{reading?.minSbp || '-'}</span>
                  <span className="text-gray-400">/</span>
                  <span className="text-3xl font-bold text-red-500">{reading?.avgSbp || '-'}</span>
                  <span className="text-gray-400">/</span>
                  <span className="text-xl font-bold text-yellow-500">{reading?.maxSbp || '-'}</span>
                  <span className="text-xs text-gray-400 ml-1">mmHg</span>
                </div>
              </div>
            </div>
          )}
          renderChart={(width, height) => (
            <ComposedChart width={width} height={height} data={dailyData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              {medicationDates.map((med) =>
                med.indices.map((index, i) => (
                  <ReferenceLine
                    key={`var-med-${med.name}-${i}`}
                    x={index}
                    stroke={med.color}
                    strokeWidth={2}
                    strokeOpacity={0.5}
                    label={{
                      position: 'top',
                      content: ({ viewBox }) => (
                        <g transform={`translate(${viewBox.x - 6}, 2)`}>
                          <circle cx="6" cy="6" r="6" fill={med.color} />
                          <g transform="translate(2, 2) scale(0.32)" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>
                          </g>
                        </g>
                      )
                    }}
                  />
                ))
              )}
              <XAxis dataKey="date" hide />
              <YAxis domain={[90, 180]} hide />
              <ReferenceLine y={130} stroke="#ef4444" strokeDasharray="5 5" />
              <Bar dataKey="minSbp" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Min" />
              <Bar dataKey="range" stackId="a" fill="#fbbf24" radius={[4, 4, 0, 0]} name="Range" />
              <Line type="monotone" dataKey="avgSbp" stroke="#ef4444" strokeWidth={2} dot={{fill:'#ef4444', r: 3}} name="Avg" />
            </ComposedChart>
          )}
          renderLegend={() => (
            <>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-blue-500"></div>
                <span className="text-gray-500">Min</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded bg-yellow-400"></div>
                <span className="text-gray-500">Range</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-gray-500">Avg</span>
              </div>
              {medicationDates.map((med) => (
                <div key={`var-leg-${med.name}`} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: med.color }}></div>
                  <span className="text-gray-500">{med.name}</span>
                </div>
              ))}
            </>
          )}
          renderYAxis={(chartHeight) => {
            const margin = 10
            const plotHeight = chartHeight - margin * 2
            const range = 180 - 90
            const getY = (val) => margin + ((180 - val) / range) * plotHeight
            return (
              <div className="absolute left-0 top-0 bottom-0 w-10 z-20 pointer-events-none">
                <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(180) - 6}}>180</span>
                <span className="absolute text-xs text-red-400 text-right pr-2 w-full font-medium" style={{top: getY(130) - 6}}>130</span>
                <span className="absolute text-xs text-gray-400 text-right pr-2 w-full" style={{top: getY(90) - 6}}>90</span>
              </div>
            )
          }}
        />
      )}

      {/* Pulse Pressure Tab */}
      {activeTab === 'pulse' && (
        <ScrollableChartTab
          data={chartData}
          centerReading={centerPulseReading}
          onCenterReadingChange={setCenterPulseReading}
          basePointSpacing={8}
          zoom={pulseZoom}
          setZoom={setPulseZoom}
          minWidth={600}
          uniqueDates={uniqueDates}
          selectedDay={pulseSelectedDay}
          onDaySelect={(date) => setPulseSelectedDay(pulseSelectedDay === date ? null : date)}
          formatDateLabel={formatDateLabel}
          renderReadingDisplay={(reading) => (
            <div>
              <div className="text-gray-500 mb-1">
                <div className="text-sm font-medium">{reading?.date ? new Date(reading.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''}</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-700">{reading?.time}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${reading?.isNight ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>
                    {reading?.isNight ? 'Sleeping' : 'Awake'}
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-teal-500">{reading?.pulsePressure}</span>
                  <span className="text-xs text-gray-400 ml-1">mmHg</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-semibold text-red-500">{reading?.sbp}</span>
                  <span className="text-lg text-blue-500">/{reading?.dbp}</span>
                  <span className="text-xs text-gray-400 ml-1">mmHg</span>
                </div>
              </div>
            </div>
          )}
          renderYAxis={renderPulseYAxis}
          renderChart={(width, height) => (
            <ComposedChart width={width} height={height} data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              {nightZones.map((zone, i) => (
                <ReferenceArea key={`pulse-night-${i}`} x1={zone.start} x2={zone.end} fill="#818cf8" fillOpacity={0.25} />
              ))}
              {medicationData.map((med) =>
                med.indices.map((index, i) => (
                  <ReferenceLine
                    key={`pulse-pill-${med.name}-${i}`}
                    x={index}
                    stroke={med.color}
                    strokeWidth={2}
                    label={{
                      position: 'top',
                      content: ({ viewBox }) => (
                        <g transform={`translate(${viewBox.x - 10}, 2)`}>
                          <circle cx="10" cy="10" r="10" fill={med.color} />
                          <g transform="translate(4, 4) scale(0.5)" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>
                          </g>
                        </g>
                      )
                    }}
                  />
                ))
              )}
              <XAxis dataKey="index" hide />
              <YAxis domain={[30, 90]} hide />
              <ReferenceLine y={60} stroke="#f97316" strokeDasharray="5 5" />
              <ReferenceLine y={ckdMetrics.avgPulsePressure} stroke="#14b8a6" strokeWidth={1.5} />
              <ReferenceLine y={Math.min(...chartData.map(d => d.pulsePressure))} stroke="#3b82f6" strokeDasharray="3 3" />
              <ReferenceLine y={Math.max(...chartData.map(d => d.pulsePressure))} stroke="#ef4444" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="pulsePressure" stroke="#14b8a6" strokeWidth={2} dot={false} name="PP" />
            </ComposedChart>
          )}
          renderLegend={() => (
            <>
              <div className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-teal-500"></div>
                <span className="text-gray-500">Pulse Pressure</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-orange-500" style={{backgroundImage: 'repeating-linear-gradient(90deg, #f97316 0, #f97316 3px, transparent 3px, transparent 6px)'}}></div>
                <span className="text-gray-500">60 mmHg threshold</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-indigo-200 rounded"></div>
                <span className="text-gray-500">Sleep</span>
              </div>
              {medicationData.map((med) => (
                <div key={`pulse-leg-${med.name}`} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: med.color }}></div>
                  <span className="text-gray-500">{med.name}</span>
                </div>
              ))}
            </>
          )}
        />
      )}
    </div>
  )
}
