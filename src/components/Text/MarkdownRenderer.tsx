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
          p: ({ node, ...props }) => <p className="mb-4" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-disc ml-12 mb-4" {...props} />,
          li: ({ node, ...props }) => <li className="mb-1" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal ml-12 mb-4" {...props} />,
          h1: ({ node, ...props }) => <h1 className="text-2xl font-medium mb-6" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-xl font-medium mb-5" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-lg font-medium mb-4" {...props} />,
          h4: ({ node, ...props }) => <h4 className="text-base font-medium mb-3" {...props} />,
          h5: ({ node, ...props }) => <h5 className="text-sm font-medium mb-2" {...props} />,
          h6: ({ node, ...props }) => <h6 className="text-xs font-medium mb-2" {...props} />
        }}
      >
        {markdownContent}
      </ReactMarkdown>
    </div>
  )
}
