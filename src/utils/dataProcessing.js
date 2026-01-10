import { NIGHT_START_MINUTES, NIGHT_END_MINUTES, MORNING_START, MORNING_END, CKD_TARGET_SYSTOLIC, CKD_TARGET_DIASTOLIC } from './constants'

export const processData = (data) => {
  return data.map((reading, index) => {
    const [hours, mins] = reading.time.split(':').map(Number)
    const totalMinutes = hours * 60 + mins
    const isNight = totalMinutes >= NIGHT_START_MINUTES || totalMinutes < NIGHT_END_MINUTES
    const isMorning = hours >= MORNING_START && hours < MORNING_END
    const pulsePressure = reading.sbp - reading.dbp
    return { ...reading, index, isNight, isMorning, pulsePressure, hour: hours }
  })
}

export const calculateCKDMetrics = (data) => {
  const aboveTarget = data.filter(d => d.sbp >= CKD_TARGET_SYSTOLIC || d.dbp >= CKD_TARGET_DIASTOLIC).length
  const atTarget = data.filter(d => d.sbp < CKD_TARGET_SYSTOLIC && d.dbp < CKD_TARGET_DIASTOLIC).length

  let sbpChanges = []
  for (let i = 1; i < data.length; i++) {
    sbpChanges.push(Math.abs(data[i].sbp - data[i-1].sbp))
  }
  const arv = sbpChanges.reduce((a, b) => a + b, 0) / sbpChanges.length

  const meanSbp = data.reduce((a, b) => a + b.sbp, 0) / data.length
  const variance = data.reduce((a, b) => a + Math.pow(b.sbp - meanSbp, 2), 0) / data.length
  const sd = Math.sqrt(variance)
  const avgPulsePressure = data.reduce((a, b) => a + b.pulsePressure, 0) / data.length

  const daytime = data.filter(d => !d.isNight)
  const nighttime = data.filter(d => d.isNight)
  const dayMean = daytime.reduce((a, b) => a + b.sbp, 0) / daytime.length
  const nightMean = nighttime.reduce((a, b) => a + b.sbp, 0) / nighttime.length
  const dipPercent = ((dayMean - nightMean) / dayMean) * 100

  const morningReadings = data.filter(d => d.isMorning)
  const morningAvg = morningReadings.length ? morningReadings.reduce((a, b) => a + b.sbp, 0) / morningReadings.length : 0
  const lowestNight = nighttime.length ? Math.min(...nighttime.map(d => d.sbp)) : 0
  const morningSurge = morningAvg - lowestNight

  const above140 = data.filter(d => d.sbp >= 140).length
  const above160 = data.filter(d => d.sbp >= 160).length

  return {
    aboveTarget, atTarget,
    percentAtTarget: Math.round((atTarget / data.length) * 100),
    arv: Math.round(arv * 10) / 10,
    sd: Math.round(sd * 10) / 10,
    avgPulsePressure: Math.round(avgPulsePressure),
    dipPercent: Math.round(dipPercent * 10) / 10,
    morningSurge: Math.round(morningSurge),
    above140, above160,
    meanSbp: Math.round(meanSbp),
    dayMean: Math.round(dayMean),
    nightMean: Math.round(nightMean),
  }
}

export const calculateHourlyData = (chartData) => {
  const hourlyData = []
  for (let h = 0; h < 24; h++) {
    const hourReadings = chartData.filter(d => d.hour === h)
    if (hourReadings.length > 0) {
      hourlyData.push({
        hour: h,
        hourLabel: `${h.toString().padStart(2, '0')}:00`,
        avgSbp: Math.round(hourReadings.reduce((a, b) => a + b.sbp, 0) / hourReadings.length),
        avgDbp: Math.round(hourReadings.reduce((a, b) => a + b.dbp, 0) / hourReadings.length),
        count: hourReadings.length,
      })
    }
  }
  return hourlyData
}

export const calculateDailyData = (chartData, uniqueDates) => {
  return uniqueDates.map(date => {
    const dayReadings = chartData.filter(d => d.date === date)
    const maxSbp = Math.max(...dayReadings.map(d => d.sbp))
    const minSbp = Math.min(...dayReadings.map(d => d.sbp))

    const nightReadings = dayReadings.filter(r => r.isNight)
    const dayTimeReadings = dayReadings.filter(r => !r.isNight)

    const peakReading = dayReadings.reduce((max, r) => r.sbp > max.sbp ? r : max, dayReadings[0])
    const lowestReading = dayReadings.reduce((min, r) => r.sbp < min.sbp ? r : min, dayReadings[0])

    const atTarget = dayReadings.filter(r => r.sbp < 130 && r.dbp < 80).length

    return {
      date: date.slice(5),
      fullDate: date,
      maxSbp,
      minSbp,
      avgSbp: Math.round(dayReadings.reduce((a, b) => a + b.sbp, 0) / dayReadings.length),
      avgDbp: Math.round(dayReadings.reduce((a, b) => a + b.dbp, 0) / dayReadings.length),
      avgHr: Math.round(dayReadings.reduce((a, b) => a + b.hr, 0) / dayReadings.length),
      range: maxSbp - minSbp,
      readings: dayReadings.length,
      atTarget,
      percentAtTarget: Math.round((atTarget / dayReadings.length) * 100),
      nightAvgSbp: nightReadings.length ? Math.round(nightReadings.reduce((a, b) => a + b.sbp, 0) / nightReadings.length) : null,
      dayAvgSbp: dayTimeReadings.length ? Math.round(dayTimeReadings.reduce((a, b) => a + b.sbp, 0) / dayTimeReadings.length) : null,
      peakReading,
      lowestReading,
      highReadings: dayReadings.filter(r => r.sbp >= 160).length,
    }
  })
}

export const calculateWeeklyData = (chartData, getWeekKey, getWeekEnd) => {
  const weekGroups = {}
  chartData.forEach(reading => {
    const weekKey = getWeekKey(reading.date)
    if (!weekGroups[weekKey]) weekGroups[weekKey] = []
    weekGroups[weekKey].push(reading)
  })

  return Object.entries(weekGroups).map(([weekStart, readings]) => {
    const avgSbp = Math.round(readings.reduce((a, b) => a + b.sbp, 0) / readings.length)
    const avgDbp = Math.round(readings.reduce((a, b) => a + b.dbp, 0) / readings.length)

    const peakReading = readings.reduce((max, r) => r.sbp > max.sbp ? r : max, readings[0])
    const lowestReading = readings.reduce((min, r) => r.sbp < min.sbp ? r : min, readings[0])

    const mid = Math.floor(readings.length / 2)
    const firstHalfAvg = readings.slice(0, mid).reduce((a, b) => a + b.sbp, 0) / mid
    const secondHalfAvg = readings.slice(mid).reduce((a, b) => a + b.sbp, 0) / (readings.length - mid)
    const trendDiff = secondHalfAvg - firstHalfAvg
    const trend = trendDiff > 5 ? 'rising' : trendDiff < -5 ? 'falling' : 'stable'

    const nightReadings = readings.filter(r => r.isNight)
    const dayReadings = readings.filter(r => !r.isNight)
    const nightAvgSbp = nightReadings.length ? Math.round(nightReadings.reduce((a, b) => a + b.sbp, 0) / nightReadings.length) : null
    const dayAvgSbp = dayReadings.length ? Math.round(dayReadings.reduce((a, b) => a + b.sbp, 0) / dayReadings.length) : null

    const highReadings = readings.filter(r => r.sbp >= 160).length

    return {
      weekStart,
      weekEnd: getWeekEnd(new Date(weekStart)).toISOString().split('T')[0],
      readings: readings.length,
      avgSbp,
      avgDbp,
      maxSbp: Math.max(...readings.map(r => r.sbp)),
      minSbp: Math.min(...readings.map(r => r.sbp)),
      avgHr: Math.round(readings.reduce((a, b) => a + b.hr, 0) / readings.length),
      atTarget: readings.filter(r => r.sbp < 130 && r.dbp < 80).length,
      percentAtTarget: Math.round((readings.filter(r => r.sbp < 130 && r.dbp < 80).length / readings.length) * 100),
      peakReading,
      lowestReading,
      trend,
      nightAvgSbp,
      dayAvgSbp,
      highReadings,
    }
  }).sort((a, b) => a.weekStart.localeCompare(b.weekStart))
}

export const getDayObservations = (day) => {
  if (!day) return []
  const observations = []

  // Peak reading
  if (day.maxSbp >= 160) {
    observations.push(`Peak ${day.peakReading.sbp}/${day.peakReading.dbp} at ${day.peakReading.time}`)
  }

  // High readings count
  if (day.highReadings >= 3) {
    observations.push(`${day.highReadings} readings at Stage 2 (≥160)`)
  }

  // Target adherence
  if (day.percentAtTarget >= 50) {
    observations.push('Good target adherence today')
  } else if (day.percentAtTarget === 0 && day.readings > 2) {
    observations.push('No readings at target (<130/80)')
  }

  // Day/night pattern
  if (day.nightAvgSbp && day.dayAvgSbp) {
    const dip = ((day.dayAvgSbp - day.nightAvgSbp) / day.dayAvgSbp) * 100
    if (dip < 0) observations.push('Night BP higher than daytime')
    else if (dip >= 10) observations.push('Good night dipping')
  }

  // Variability
  if (day.range >= 40) {
    observations.push(`High variability: ${day.range} mmHg range`)
  }

  // Best reading
  if (day.minSbp < 125 && day.readings > 1) {
    observations.push(`Best: ${day.lowestReading.sbp}/${day.lowestReading.dbp} at ${day.lowestReading.time}`)
  }

  return observations.slice(0, 4)
}

export const getWeekObservations = (week) => {
  if (!week) return []
  const observations = []
  const formatShortDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

  if (week.trend === 'rising') observations.push('BP trending upward through week')
  else if (week.trend === 'falling') observations.push('BP improving through week')

  if (week.maxSbp >= 160) {
    observations.push(`Peak ${week.peakReading.sbp}/${week.peakReading.dbp} on ${formatShortDate(week.peakReading.date)} ${week.peakReading.time}`)
  }

  if (week.highReadings >= 5) {
    observations.push(`${week.highReadings} readings at Stage 2 (≥160)`)
  }

  if (week.percentAtTarget >= 40) {
    observations.push('Good target adherence this week')
  } else if (week.percentAtTarget < 10 && week.percentAtTarget > 0) {
    observations.push('Very few readings at target')
  } else if (week.percentAtTarget === 0) {
    observations.push('No readings at target (<130/80)')
  }

  if (week.nightAvgSbp && week.dayAvgSbp) {
    const dip = ((week.dayAvgSbp - week.nightAvgSbp) / week.dayAvgSbp) * 100
    if (dip < 0) observations.push('Reverse dipping: night BP higher than day')
    else if (dip < 5) observations.push('Non-dipping pattern overnight')
    else if (dip >= 10) observations.push('Healthy night dipping pattern')
  }

  if (week.minSbp < 120) {
    observations.push(`Best: ${week.lowestReading.sbp}/${week.lowestReading.dbp} on ${formatShortDate(week.lowestReading.date)}`)
  }

  return observations.slice(0, 4)
}

export const getBpDistribution = (chartData) => [
  { name: 'Optimal (<120)', value: chartData.filter(d => d.sbp < 120).length, color: '#22c55e' },
  { name: 'Normal (120-129)', value: chartData.filter(d => d.sbp >= 120 && d.sbp < 130).length, color: '#84cc16' },
  { name: 'High Normal (130-139)', value: chartData.filter(d => d.sbp >= 130 && d.sbp < 140).length, color: '#eab308' },
  { name: 'Grade 1 HTN (140-159)', value: chartData.filter(d => d.sbp >= 140 && d.sbp < 160).length, color: '#f97316' },
  { name: 'Grade 2 HTN (>=160)', value: chartData.filter(d => d.sbp >= 160).length, color: '#ef4444' },
]
