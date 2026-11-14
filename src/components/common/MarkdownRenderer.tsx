import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { toast } from 'sonner';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Code copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Helper to parse inline styles: bold, italic, inline code, links
  const renderInline = (text: string) => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      // Inline Code: `code`
      const codeMatch = remaining.match(/^(.*?)`([^`]+)`(.*)$/s);
      // Bold: **text**
      const boldMatch = remaining.match(/^(.*?)\*\*([^*]+)\*\*(.*)$/s);
      // Link: [text](url)
      const linkMatch = remaining.match(/^(.*?)\[([^\]]+)\]\(([^)]+)\)(.*)$/s);

      // Find the earliest match
      let firstMatch: { type: 'code' | 'bold' | 'link'; match: RegExpMatchArray; index: number } | null = null;

      if (codeMatch && codeMatch[1] !== undefined) {
        firstMatch = { type: 'code', match: codeMatch, index: codeMatch[1].length };
      }
      if (boldMatch && boldMatch[1] !== undefined) {
        if (!firstMatch || boldMatch[1].length < firstMatch.index) {
          firstMatch = { type: 'bold', match: boldMatch, index: boldMatch[1].length };
        }
      }
      if (linkMatch && linkMatch[1] !== undefined) {
        if (!firstMatch || linkMatch[1].length < firstMatch.index) {
          firstMatch = { type: 'link', match: linkMatch, index: linkMatch[1].length };
        }
      }

      if (!firstMatch) {
        parts.push(remaining);
        break;
      }

      if (firstMatch.type === 'code') {
        const [, prefix, codeContent, rest] = firstMatch.match;
        if (prefix) parts.push(prefix);
        parts.push(
          <code
            key={key++}
            className="px-1.5 py-0.5 rounded text-xs font-mono bg-[var(--bg-alt)] border border-[var(--border)] text-[var(--accent)] font-semibold"
          >
            {codeContent}
          </code>
        );
        remaining = rest;
      } else if (firstMatch.type === 'bold') {
        const [, prefix, boldContent, rest] = firstMatch.match;
        if (prefix) parts.push(prefix);
        parts.push(
          <strong key={key++} className="font-bold text-[var(--text)]">
            {boldContent}
          </strong>
        );
        remaining = rest;
      } else if (firstMatch.type === 'link') {
        const [, prefix, linkText, url, rest] = firstMatch.match;
        if (prefix) parts.push(prefix);
        parts.push(
          <a
            key={key++}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline font-semibold"
          >
            {linkText}
          </a>
        );
        remaining = rest;
      }
    }

    return parts;
  };

  // Split into lines/blocks
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';
  let inTable = false;
  let tableRows: string[][] = [];
  let blockIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block boundary
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // End of code block
        const codeText = codeBuffer.join('\n');
        const currentIndex = blockIndex++;
        elements.push(
          <div
            key={`code-${currentIndex}`}
            className="my-6 rounded-2xl overflow-hidden border border-[var(--border)] bg-[#111116] text-[#F5F5F5] shadow-lg"
          >
            <div className="flex items-center justify-between px-4 py-2 bg-[#18181E] border-b border-[#26262F] text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-[var(--accent)]" />
                <span className="uppercase tracking-wider font-semibold">
                  {codeLang || 'CODE'}
                </span>
              </div>
              <button
                onClick={() => handleCopyCode(codeText, currentIndex)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Copy Code"
              >
                {copiedIndex === currentIndex ? (
                  <>
                    <Check size={13} className="text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-zinc-200">
              <code>{codeText}</code>
            </pre>
          </div>
        );
        codeBuffer = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        // Start of code block
        inCodeBlock = true;
        codeLang = line.trim().replace(/^```/, '').trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    // Markdown Table check
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      // Check if separator line e.g. | :--- | :--- |
      if (!line.includes('---')) {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableRows.push(cells);
      }
      // If next line is not a table, flush
      if (i === lines.length - 1 || !lines[i + 1]?.trim().startsWith('|')) {
        const header = tableRows[0];
        const body = tableRows.slice(1);
        elements.push(
          <div key={`table-${blockIndex++}`} className="my-6 overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[var(--bg-alt)] border-b border-[var(--border)] text-[var(--text)] font-semibold font-mono uppercase text-xs">
                <tr>
                  {header?.map((h, hi) => (
                    <th key={hi} className="py-3 px-4">
                      {renderInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {body.map((row, ri) => (
                  <tr key={ri} className="hover:bg-[var(--bg-alt)] transition-colors">
                    {row.map((cell, ci) => (
                      <td key={ci} className="py-3 px-4 text-[var(--text-secondary)]">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        inTable = false;
        tableRows = [];
      }
      continue;
    }

    const trimmed = line.trim();

    // Empty lines
    if (!trimmed) {
      continue;
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1
          key={`h1-${blockIndex++}`}
          className="font-heading font-extrabold text-2xl sm:text-4xl text-[var(--text)] tracking-tight mt-8 mb-4 pt-2"
        >
          {renderInline(trimmed.replace(/^#\s+/, ''))}
        </h1>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h2
          key={`h2-${blockIndex++}`}
          className="font-heading font-bold text-xl sm:text-2xl text-[var(--text)] tracking-tight mt-8 mb-3 pt-2 border-b border-[var(--border-soft)] pb-2"
        >
          {renderInline(trimmed.replace(/^##\s+/, ''))}
        </h2>
      );
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h3
          key={`h3-${blockIndex++}`}
          className="font-heading font-bold text-lg sm:text-xl text-[var(--text)] tracking-tight mt-6 mb-2"
        >
          {renderInline(trimmed.replace(/^###\s+/, ''))}
        </h3>
      );
    } else if (trimmed.startsWith('> ')) {
      // Blockquote
      elements.push(
        <blockquote
          key={`quote-${blockIndex++}`}
          className="my-5 pl-4 border-l-4 border-[var(--accent)] italic text-[var(--text-secondary)] bg-[var(--bg-alt)] p-4 rounded-r-xl"
        >
          {renderInline(trimmed.replace(/^>\s+/, ''))}
        </blockquote>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      // Bullet list item
      elements.push(
        <li
          key={`li-${blockIndex++}`}
          className="flex items-start gap-2.5 my-1.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed pl-1"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0 mt-2.5" />
          <span>{renderInline(trimmed.replace(/^[-*]\s+/, ''))}</span>
        </li>
      );
    } else if (/^\d+\.\s+/.test(trimmed)) {
      // Numbered list item
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        elements.push(
          <li
            key={`oli-${blockIndex++}`}
            className="flex items-start gap-2.5 my-1.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed pl-1"
          >
            <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0 mt-1">
              {numMatch[1]}.
            </span>
            <span>{renderInline(numMatch[2])}</span>
          </li>
        );
      }
    } else {
      // Regular paragraph
      elements.push(
        <p
          key={`p-${blockIndex++}`}
          className="my-3.5 text-sm sm:text-base text-[var(--text-secondary)] leading-[1.8] font-normal"
        >
          {renderInline(trimmed)}
        </p>
      );
    }
  }

  return <div className="prose-swiss max-w-none text-[var(--text)]">{elements}</div>;
};
