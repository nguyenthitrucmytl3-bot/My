import React from 'react';

interface AtelierMarkdownProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#111111]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[13px] bg-[#EFEFEB] px-1.5 py-0.5 text-[#111111]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('http://') || token.startsWith('https://')) {
      return (
        <a
          key={idx}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#111111]/40 underline-offset-2 hover:decoration-[#111111]"
        >
          {token}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function AtelierMarkdown({ content }: AtelierMarkdownProps) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Compact Markdown Table
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseCells = (row: string) =>
        row
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(tableLines[0]);
      const dataRows = tableLines
        .slice(2)
        .filter((r) => !/^\|[\s:-]+\|$/.test(r))
        .map(parseCells);

      blocks.push(
        <div key={`tbl-${i}`} className="my-2.5 overflow-x-auto border border-[#E2E2DC]">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#EFEFEB] border-b border-[#E2E2DC]">
                {headers.map((h, hi) => (
                  <th key={hi} className="px-2.5 py-1.5 font-semibold text-[#111111] whitespace-nowrap">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E2DC] bg-white">
              {dataRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-2.5 py-1.5 text-[#333330] tabular-nums">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet List
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-4 list-disc marker:text-[#5C5C57]">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed text-[#222220]">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered List
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-5 list-decimal marker:text-[#5C5C57] marker:font-mono marker:text-xs">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed text-[#222220]">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Subheading (### or ##)
    if (/^#{1,3}\s+/.test(line)) {
      const headingText = line.replace(/^#{1,3}\s+/, '');
      blocks.push(
        <p key={`h-${i}`} className="mt-2.5 mb-1 font-semibold text-[#111111]">
          {renderInline(headingText)}
        </p>
      );
      i += 1;
      continue;
    }

    // Regular paragraph
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed text-[#222220] my-1.5 first:mt-0 last:mb-0">
        {renderInline(line)}
      </p>
    );
    i += 1;
  }

  return <div className="text-[14.5px]">{blocks}</div>;
}
