/**
 * Parses timestamps in the format <timestamp=XXXXXXXX> and converts them to readable date format
 * @param text - The text containing timestamps to parse
 * @returns The text with timestamps converted to dd/mm/yy hh:mm format (LOCAL TIME)
 */
export const parseTimestamps = (text: string): string => {
  const timestampRegex = /<timestamp=(\d+)>/g

  return text.replace(timestampRegex, (_, timestamp) => {
    const date = new Date(parseInt(timestamp) * 1000) // Convert to milliseconds

    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear().toString().slice(-2)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')

    return `${day}/${month}/${year} ${hours}:${minutes}`
  })
}

/**
 * Parses timestamps in the format <timestamp=XXXXXXXX> and converts them to readable date format
 * @param text - The text containing timestamps to parse
 * @returns The text with timestamps converted to dd/mm/yy hh:mm format (UTC TIME)
 */
export const parseTimestampsUTC = (text: string): string => {
  const timestampRegex = /<timestamp=(\d+)>/g

  return text.replace(timestampRegex, (match, timestamp) => {
    const date = new Date(parseInt(timestamp) * 1000) // Convert to milliseconds

    const day = date.getUTCDate().toString().padStart(2, '0')
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0')
    const year = date.getUTCFullYear().toString().slice(-2)
    const hours = date.getUTCHours().toString().padStart(2, '0')
    const minutes = date.getUTCMinutes().toString().padStart(2, '0')

    return `${day}/${month}/${year} ${hours}:${minutes}`
  })
}

/**
 * Removes timestamps in the format [<timestamp=10.55>] from text
 * @param text - The text containing timestamps to remove
 * @returns The text with all timestamps removed
 */
export const removeTimestamps = (text: string): string => {
  const timestampRegex = /\[<timestamp=[\d.]+>\] /g
  return text.replace(timestampRegex, '')
}

/**
 * Utility function to extract all timestamps from text
 * @param text - The text to extract timestamps from
 * @returns Array of timestamp objects with original match and parsed date
 */
export const extractTimestamps = (
  text: string
): Array<{ original: string; timestamp: number; formatted: string }> => {
  const timestampRegex = /<timestamp=(\d+)>/g
  const results: Array<{ original: string; timestamp: number; formatted: string }> = []
  let match

  while ((match = timestampRegex.exec(text)) !== null) {
    const timestamp = parseInt(match[1])
    const date = new Date(timestamp * 1000)

    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear().toString().slice(-2)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')

    results.push({
      original: match[0],
      timestamp: timestamp,
      formatted: `${day}/${month}/${year} ${hours}:${minutes}`
    })
  }

  return results
}
