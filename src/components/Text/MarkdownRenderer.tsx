import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type MarkdownRendererProps = {
  markdownContent: string
}

export default function MarkdownRenderer({ markdownContent }: MarkdownRendererProps) {
  return (
    <div className="prose prose-sm">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ node, ...props }) => <p className="mb-4" {...props} />
        }}
      >
        {markdownContent}
      </ReactMarkdown>
    </div>
  )
}
