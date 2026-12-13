import type { ReactNode } from "react";

const SAFE_LINK = /^https?:\/\/[^\s)]+$/i;

export function AssistantMarkdown({ text }: { text: string }) {
  const blocks = text.replaceAll("\r\n", "\n").split(/\n{2,}/);
  return (
    <div className="grid gap-2 break-words">
      {blocks.map((block, index) => (
        <MarkdownBlock block={block} key={`${index}-${block.slice(0, 12)}`} />
      ))}
    </div>
  );
}

function MarkdownBlock({ block }: { block: string }) {
  const lines = block.split("\n");
  const items = lines.filter((line) => /^\s*[-*]\s+\S/.test(line));
  if (items.length === lines.filter((line) => line.trim().length > 0).length && items.length > 0) {
    return (
      <ul className="list-disc space-y-1 pl-5">
        {items.map((line, index) => (
          <li key={`${index}-${line}`}>{inlineNodes(line.replace(/^\s*[-*]\s+/, ""), line)}</li>
        ))}
      </ul>
    );
  }
  return <p>{inlineNodes(softenUnsafeLinks(block), block)}</p>;
}

function softenUnsafeLinks(value: string): string {
  let result = "";
  let index = 0;
  while (index < value.length) {
    const start = value.indexOf("[", index);
    const labelEnd = start >= 0 ? value.indexOf("](", start) : -1;
    if (start < 0 || labelEnd < 0) {
      result += value.slice(index);
      break;
    }
    let cursor = labelEnd + 2;
    let depth = 1;
    while (cursor < value.length && depth > 0) {
      if (value[cursor] === "(") depth += 1;
      if (value[cursor] === ")") depth -= 1;
      cursor += 1;
    }
    const url = value.slice(labelEnd + 2, Math.max(labelEnd + 2, cursor - 1));
    result += value.slice(index, start);
    result += SAFE_LINK.test(url) ? value.slice(start, cursor) : value.slice(start + 1, labelEnd);
    index = cursor;
  }
  return result;
}

function inlineNodes(value: string, keyPrefix: string): ReactNode[] {
  const source = softenUnsafeLinks(value);
  const pattern = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match = pattern.exec(source);
  let index = 0;
  while (match) {
    if (match.index > cursor) nodes.push(...withBreaks(source.slice(cursor, match.index), index));
    if (match[1]) {
      nodes.push(<strong key={`${keyPrefix}-strong-${index}`}>{match[1]}</strong>);
    } else if (match[2] && match[3] && SAFE_LINK.test(match[3])) {
      nodes.push(
        <a
          className="underline"
          href={match[3]}
          key={`${keyPrefix}-link-${index}`}
          rel="noopener noreferrer nofollow"
          target="_blank"
        >
          {match[2]}
        </a>,
      );
    } else {
      nodes.push(match[0]);
    }
    cursor = match.index + match[0].length;
    index += 1;
    match = pattern.exec(source);
  }
  if (cursor < source.length) nodes.push(...withBreaks(source.slice(cursor), index));
  return nodes;
}

function withBreaks(value: string, seed: number): ReactNode[] {
  const lines = value.split("\n");
  return lines.flatMap((line, index) =>
    index === 0 ? [line] : [<br key={`break-${seed}-${index}`} />, line],
  );
}
