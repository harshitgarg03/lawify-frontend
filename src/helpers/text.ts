export const capitalizeWords = (text: string): string => {
  if (!text) return text
  return text
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// remove the " from the start and the end of the string
export const removeQuotes = (text: string): string => {
  if (!text) return text
  return text.replace(/(^")|("$)/g, '')
}
