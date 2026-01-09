export const getWeekStart = (date) => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export const getWeekEnd = (weekStart) => {
  const end = new Date(weekStart)
  end.setDate(end.getDate() + 6)
  return end
}

export const getWeekKey = (dateStr) => {
  return getWeekStart(new Date(dateStr)).toISOString().split('T')[0]
}
