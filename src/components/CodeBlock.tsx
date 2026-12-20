import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
}

export function CodeBlock({ code, filename, language = 'python' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable.
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#0f172a] text-slate-100 dark:border-night-line">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 font-mono text-slate-300">
          {filename && <span className="font-medium">{filename}</span>}
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="overflow-x-auto p-3.5 font-mono text-[12px] leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const trimmed = line.trim();
              const isComment = trimmed.startsWith('#');
              const isEqNote = isComment && /Eq\.?\s*\(\d+\)/i.test(trimmed);
              return (
                <tr key={idx} className={isEqNote ? 'bg-indigo-500/10' : undefined}>
                  <td className="w-8 select-none pr-3 text-right text-[11px] text-slate-500">
                    {idx + 1}
                  </td>
                  <td
                    className={`whitespace-pre ${
                      isEqNote
                        ? 'font-medium text-indigo-300'
                        : isComment
                        ? 'text-slate-400'
                        : 'text-slate-100'
                    }`}
                  >
                    {line || ' '}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
