import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeBlock({ language, children }) {
  const [copied, setCopied] = useState(false);
  const text = String(children).replace(/\n$/, "");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard API unavailable — silently ignore
    }
  }

  return (
    <div className="group relative">
      {language && (
        <div className="absolute right-2 top-2 flex items-center gap-2">
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-canvas/50">
            {language}
          </span>
          <button
            onClick={handleCopy}
            className="rounded bg-white/10 p-1 text-canvas/60 opacity-0 transition hover:bg-white/20 hover:text-canvas group-hover:opacity-100"
            aria-label="Copy code"
            type="button"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
        </div>
      )}
      <pre>
        <code>{text}</code>
      </pre>
    </div>
  );
}
