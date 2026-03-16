export const formatRupees = (amount) => {
  // Format number as Indian rupees with commas
  // e.g. 580000 → ₹5,80,000
  // Use Indian numbering system (lakhs, not millions)
  return '₹' + Number(amount).toLocaleString('en-IN')
}

export const formatPct = (value) => {
  // Format to 1 decimal place with % sign
  // e.g. 15.5 → "15.5%"
  return Number(value).toFixed(1) + '%'
}

export const formatDate = (dateString) => {
  // Format SQLite datetime to readable format
  // e.g. "2026-03-16 15:45:00" → "16 Mar 2026, 3:45 PM"
  const date = new Date(dateString)
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
