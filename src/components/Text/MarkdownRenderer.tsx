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
          h1: ({ node, ...props }) => <div className="text-2xl mb-6" {...props} />,
          h2: ({ node, ...props }) => <div className="text-xl mt-7 mb-5" {...props} />,
          h3: ({ node, ...props }) => <div className="text-lg mt-7 mb-5" {...props} />,
          h4: ({ node, ...props }) => <div className="text-base mt-7 mb-5" {...props} />,
          h5: ({ node, ...props }) => <div className="text-sm mt-7 mb-5" {...props} />,
          h6: ({ node, ...props }) => <div className="text-xs mt-7 mb-5" {...props} />,
          strong: ({ node, ...props }) => <strong className="font-medium" {...props} />
        }}
      >
        {markdownContent}
      </ReactMarkdown>
    </div>
  )
}
