export const generateNightZones = (data) => {
  const zones = []
  let nightStart = null
  data.forEach((point, index) => {
    if (point.isNight && nightStart === null) nightStart = index
    else if (!point.isNight && nightStart !== null) {
      zones.push({ start: nightStart, end: index - 1 })
      nightStart = null
    }
  })
  if (nightStart !== null) zones.push({ start: nightStart, end: data.length - 1 })
  return zones
}

export const getDayBounds = (date, data) => {
  const indices = data.map((d, i) => d.date === date ? i : -1).filter(i => i >= 0)
  return indices.length > 0 ? { start: Math.min(...indices), end: Math.max(...indices) } : null
}

export const getDayBoundaryIndices = (data) => {
  const boundaries = []
  for (let i = 1; i < data.length; i++) {
    if (data[i].date !== data[i-1].date) {
      boundaries.push(i)
    }
  }
  return boundaries
}

export const getNoonIndices = (data) => {
  const noons = []
  let lastDate = null
  for (let i = 0; i < data.length; i++) {
    if (data[i].date !== lastDate && data[i].hour >= 12) {
      noons.push(i)
      lastDate = data[i].date
    } else if (data[i].date !== lastDate) {
      lastDate = null
    }
    if (lastDate === null && data[i].hour >= 12) {
      noons.push(i)
      lastDate = data[i].date
    }
  }
  return noons
}

// Find indices in chart data where medication markers should appear
export const getMedicationIndices = (data, medications) => {
  if (data.length === 0 || !medications || medications.length === 0) {
    return []
  }

  return medications.map(med => {
    const [targetH, targetM] = med.time.split(':').map(Number)
    const targetMins = targetH * 60 + targetM
    const indices = []
    let currentDate = null

    for (let i = 0; i < data.length; i++) {
      const pointDate = data[i].date

      // Check if this date is within medication's active period
      if (pointDate < med.startDate) continue
      if (med.endDate && pointDate > med.endDate) continue

      // Find closest reading to medication time for each day
      if (pointDate !== currentDate) {
        currentDate = pointDate
        let closestIdx = i
        let closestDiff = Infinity

        for (let j = i; j < data.length && data[j].date === currentDate; j++) {
          const [h, m] = data[j].time.split(':').map(Number)
          const mins = h * 60 + m
          const diff = Math.abs(mins - targetMins)
          if (diff < closestDiff) {
            closestDiff = diff
            closestIdx = j
          }
        }
        indices.push(closestIdx)
      }
    }

    return {
      name: med.name,
      color: med.color,
      time: med.time,
      indices
    }
  })
}

// Get medication hours for circadian chart (which hours have medications)
export const getMedicationHours = (medications) => {
  if (!medications || medications.length === 0) return []

  return medications.map(med => {
    const [h] = med.time.split(':').map(Number)
    return {
      name: med.name,
      color: med.color,
      hour: h
    }
  })
}

// Get dates when medications were active (for variability chart)
export const getMedicationDates = (dailyData, medications) => {
  if (!medications || medications.length === 0) return []

  return medications.map(med => {
    const activeDates = dailyData
      .filter(d => {
        if (d.fullDate < med.startDate) return false
        if (med.endDate && d.fullDate > med.endDate) return false
        return true
      })
      .map((d, idx) => dailyData.indexOf(d))

    return {
      name: med.name,
      color: med.color,
      indices: activeDates
    }
  })
}

export const formatDateLabel = (date) => {
  const d = new Date(date)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
