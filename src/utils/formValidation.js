export const onlyDigits = (value, maxLength = Infinity) =>
  String(value || '').replace(/\D/g, '').slice(0, maxLength)

export const countWords = (value) => {
  const trimmed = String(value || '').trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export const isWordCountInRange = (value, minWords, maxWords) => {
  const words = countWords(value)
  return words >= minWords && words <= maxWords
}

export const collectMissingFields = (checks) =>
  checks.filter((check) => !check.valid).map((check) => check.label)
