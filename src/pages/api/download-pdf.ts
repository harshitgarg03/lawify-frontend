import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { url, filename } = req.query

  // Validate required parameters
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'PDF URL is required' })
  }

  // Validate URL format
  try {
    const pdfUrl = new URL(url)
    if (pdfUrl.protocol !== 'http:' && pdfUrl.protocol !== 'https:') {
      return res.status(400).json({ error: 'Invalid URL protocol' })
    }
  } catch (error) {
    return res.status(400).json({ error: 'Invalid URL format' })
  }

  try {
    // Fetch the PDF from the external URL
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PDF-Downloader/1.0)'
      }
    })

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Failed to fetch PDF: ${response.statusText}`
      })
    }

    // Check if the response is actually a PDF
    const contentType = response.headers.get('content-type')
    if (contentType && !contentType.includes('application/pdf')) {
      return res.status(400).json({ error: 'URL does not point to a PDF file' })
    }

    // Get content length for progress tracking
    const contentLength = response.headers.get('content-length')

    // Set response headers to force download
    const downloadFilename = (filename as string) || 'document.pdf'
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`)
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')

    if (contentLength) {
      res.setHeader('Content-Length', contentLength)
    }

    // Stream the PDF data to the client
    if (response.body) {
      const reader = response.body.getReader()

      try {
        let done = false
        while (!done) {
          const result = await reader.read()
          done = result.done

          if (!done && result.value) {
            res.write(result.value)
          }
        }

        res.end()
      } catch (streamError) {
        console.error('Error streaming PDF:', streamError)
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error streaming PDF data' })
        }
      } finally {
        reader.releaseLock()
      }
    } else {
      // Fallback for environments that don't support streams
      const arrayBuffer = await response.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      res.send(buffer)
    }
  } catch (error) {
    console.error('Error downloading PDF:', error)

    if (!res.headersSent) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        res.status(500).json({ error: 'Network error: Unable to fetch PDF' })
      } else {
        res.status(500).json({ error: 'Internal server error while downloading PDF' })
      }
    }
  }
}
