import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { AlertTriangle } from "lucide-react";
import CodeBlock from "./CodeBlock";

export default function MarkdownRenderer({ content }) {
  return (
    <div className="doc-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          pre({ children }) {
            const codeEl = children;
            const className = codeEl?.props?.className || "";
            const match = /language-(\w+)/.exec(className);
            return (
              <CodeBlock language={match?.[1]}>{codeEl?.props?.children}</CodeBlock>
            );
          },
          code({ className, children, ...props }) {
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          table({ children }) {
            return (
              <div className="my-4 overflow-x-auto rounded-lg border border-line">
                <table>{children}</table>
              </div>
            );
          },
          blockquote({ children }) {
            return (
              <blockquote>
                <div className="flex gap-2.5">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />
                  <div className="min-w-0 [&_p]:my-0">{children}</div>
                </div>
              </blockquote>
            );
          },
          a({ href, children }) {
            const external = /^https?:\/\//.test(href || "");
            return (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
