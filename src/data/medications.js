// Medication configuration
// Add/remove medications here to track them on charts

export const medications = [
  {
    name: 'Atorvastatin',
    time: '18:30',           // HH:MM - time medication is taken
    startDate: '2026-01-07', // YYYY-MM-DD - when started taking
    endDate: null,           // YYYY-MM-DD or null if ongoing
    color: '#8b5cf6',        // violet
  },
  {
    name: 'Amlodipine',
    time: '07:30',           // HH:MM - time medication is taken
    startDate: '2025-12-23', // YYYY-MM-DD - when started taking
    endDate: '2026-01-06',           // YYYY-MM-DD or null if ongoing
    color: '#FF78BB',        // violet
  },
  // Example of a medication with an end date:
  // {
  //   name: 'Ramipril',
  //   time: '08:00',
  //   startDate: '2025-01-05',
  //   endDate: '2025-01-10',
  //   color: '#10b981',      // emerald
  // },
]
