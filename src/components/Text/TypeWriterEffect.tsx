import { LOADING_TEXT_SPEED, TYPE_WRITER_SPEED } from '@constants/chat.constants'
import React, { useState, useEffect } from 'react'

interface TypewriterProps {
  /**
   * A single string or an array of strings to type out.
   * - If array: the component types each string, waits 2s,
   *   and replaces it with the next string.
   */
  text: string | string[]
  /**
   * Delay (in milliseconds) for each character to appear.
   * @default TYPE_WRITER_SPEED
   */
  speed?: number

  classNameOverride?: string
  styleOverride?: React.CSSProperties
}

const Typewriter: React.FC<TypewriterProps> = ({
  text,
  speed = TYPE_WRITER_SPEED,
  classNameOverride,
  styleOverride
}) => {
  // Holds the string currently being typed in the UI
  const [displayedText, setDisplayedText] = useState('')

  useEffect(() => {
    let isCancelled = false

    // Convert to array if it's a single string
    const lines = Array.isArray(text) ? text : [text]

    // Helper function to type out a single string
    const typeLine = async (line: string) => {
      // Clear whatever was displayed before typing the new line
      setDisplayedText('')
      let current = ''

      for (let i = 0; i < line.length; i++) {
        if (isCancelled) return

        current += line[i]
        setDisplayedText(current)

        // Wait `speed` ms before the next character
        await new Promise((resolve) => setTimeout(resolve, speed))
      }
    }

    ;(async () => {
      for (let i = 0; i < lines.length; i++) {
        // Type out this line from scratch
        await typeLine(lines[i])

        // If there is a next line, wait 2s before typing it
        if (!isCancelled && i < lines.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, LOADING_TEXT_SPEED))
        }
      }
    })()

    // Cleanup if the component unmounts or `text` changes
    return () => {
      isCancelled = true
    }
  }, [text, speed])

  return (
    <div className={classNameOverride} style={styleOverride}>
      {displayedText}
    </div>
  )
}

export default Typewriter
