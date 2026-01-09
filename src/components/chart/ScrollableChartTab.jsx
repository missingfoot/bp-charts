import { useRef, useEffect, useState } from 'react'
import { useDragScroll } from '../../hooks/useDragScroll'

export function ScrollableChartTab({
  // Data
  data,
  centerReading,
  onCenterReadingChange,

  // Dimensions
  basePointSpacing = 12,
  zoom = 1,
  setZoom,
  minWidth = 800,

  // Day picker
  uniqueDates,
  selectedDay,
  onDaySelect,
  formatDateLabel,

  // Render props
  renderReadingDisplay,
  renderChart,
  renderYAxis,
  renderLegend,
  extraControls,
  sidebar,
  showSidebar,
}) {
  const scrollRef = useRef(null)
  const chartContainerRef = useRef(null)
  const prevZoomRef = useRef(zoom)
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom

  const [chartHeight, setChartHeight] = useState(window.innerHeight - 300)
  const { createDragHandlers } = useDragScroll()
  const dragHandlers = createDragHandlers(scrollRef)

  const chartWidth = Math.max(minWidth, data.length * basePointSpacing * zoom)

  // Measure container height
  useEffect(() => {
    if (!chartContainerRef.current) return
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const height = entry.contentRect.height
        if (height > 0) setChartHeight(height)
      }
    })
    observer.observe(chartContainerRef.current)
    return () => observer.disconnect()
  }, [])

  // Handle scroll to update center reading
  const handleScroll = () => {
    if (!scrollRef.current) return
    const currentZoom = zoomRef.current
    const currentChartWidth = Math.max(minWidth, data.length * basePointSpacing * currentZoom)
    const scrollLeft = scrollRef.current.scrollLeft
    const marginLeft = 10
    const plotWidth = currentChartWidth - 20
    const pointSpacing = plotWidth / (data.length - 1)
    const centerIndex = Math.round((scrollLeft - marginLeft) / pointSpacing)
    const clampedIndex = Math.max(0, Math.min(data.length - 1, centerIndex))

    if (data[clampedIndex] && data[clampedIndex] !== centerReading) {
      onCenterReadingChange(data[clampedIndex])
    }
  }

  useEffect(() => {
    const ref = scrollRef.current
    if (ref) {
      ref.addEventListener('scroll', handleScroll)
      return () => ref.removeEventListener('scroll', handleScroll)
    }
  }, [chartWidth, data])

  // Adjust scroll position when zoom changes
  useEffect(() => {
    if (!scrollRef.current || prevZoomRef.current === zoom) return

    const prevZoom = prevZoomRef.current
    const prevChartWidth = Math.max(minWidth, data.length * basePointSpacing * prevZoom)
    const scrollLeft = scrollRef.current.scrollLeft
    const prevPlotWidth = prevChartWidth - 20
    const prevPointSpacing = prevPlotWidth / (data.length - 1)
    const centerIndex = Math.round((scrollLeft - 10) / prevPointSpacing)

    prevZoomRef.current = zoom

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!scrollRef.current) return
        const newChartWidth = Math.max(minWidth, data.length * basePointSpacing * zoom)
        const newPlotWidth = newChartWidth - 20
        const newPointSpacing = newPlotWidth / (data.length - 1)
        const newScrollLeft = 10 + centerIndex * newPointSpacing
        scrollRef.current.scrollLeft = newScrollLeft
      })
    })
  }, [zoom, data.length, basePointSpacing, minWidth])

  // Scroll to specific day
  const scrollToDay = (date) => {
    const startIndex = data.findIndex(d => d.date === date)
    if (startIndex !== -1 && scrollRef.current) {
      const marginLeft = 10
      const plotWidth = chartWidth - 20
      const pointSpacing = plotWidth / (data.length - 1)
      const scrollPos = marginLeft + startIndex * pointSpacing
      scrollRef.current.scrollTo({ left: scrollPos, behavior: 'smooth' })
    }
    if (onDaySelect) {
      onDaySelect(date)
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden bg-white">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Current Reading Display */}
        <div className="flex-shrink-0 px-4 py-3 bg-white">
          {renderReadingDisplay(centerReading)}
        </div>

        {/* Chart Area */}
        <div className="flex-1 relative overflow-hidden" ref={chartContainerRef}>
          {/* Sticky Y-Axis */}
          {renderYAxis && renderYAxis(chartHeight)}

          {/* Center Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-900 opacity-30 z-10 pointer-events-none" style={{transform: 'translateX(-50%)'}}></div>
          <div className="absolute left-1/2 top-2 z-10 pointer-events-none" style={{transform: 'translateX(-50%)'}}>
            <div className="w-3 h-3 bg-gray-900 opacity-30 rotate-45"></div>
          </div>

          <div
            ref={scrollRef}
            className="h-full scroll-container overflow-x-auto overflow-y-hidden flex"
            style={{WebkitOverflowScrolling: 'touch', cursor: 'grab'}}
            {...dragHandlers}
          >
            <div style={{ minWidth: '50%', flexShrink: 0 }}></div>
            <div style={{ width: chartWidth, height: chartHeight, flexShrink: 0 }}>
              {renderChart(chartWidth, chartHeight)}
            </div>
            <div style={{ minWidth: '50%', flexShrink: 0 }}></div>
          </div>

          {/* Legend */}
          {renderLegend && (
            <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 py-2 bg-white/90 text-xs">
              {renderLegend()}
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="flex-shrink-0 bg-white border-t border-gray-200">
          {/* Day Picker */}
          {uniqueDates && (
            <div className="px-3 py-2 border-b border-gray-100 overflow-x-auto scroll-hide">
              <div className="flex gap-2 flex-nowrap">
                {uniqueDates.map(date => (
                  <button
                    key={date}
                    onClick={() => scrollToDay(date)}
                    className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedDay === date ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 active:bg-gray-200'}`}
                  >
                    {formatDateLabel ? formatDateLabel(date) : date}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zoom Controls + Extra Controls */}
          {setZoom && (
            <div className="px-3 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={() => setZoom(Math.max(0.5, zoom - 0.5))} className="w-12 h-12 rounded-full bg-gray-100 text-xl font-bold active:bg-gray-200">−</button>
                <span className="text-sm font-medium w-10 text-center text-gray-500">{zoom}x</span>
                <button onClick={() => setZoom(Math.min(4, zoom + 0.5))} className="w-12 h-12 rounded-full bg-gray-100 text-xl font-bold active:bg-gray-200">+</button>
              </div>

              {extraControls}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      {showSidebar && sidebar && (
        <div className="hidden lg:flex w-72 flex-shrink-0 border-l border-gray-200 overflow-y-auto bg-white p-4">
          {sidebar}
        </div>
      )}
    </div>
  )
}
