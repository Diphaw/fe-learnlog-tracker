"use client";

import { Fragment, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";

type CodeTokenType = "plain" | "comment" | "string" | "keyword" | "number" | "decorator" | "type";

interface CodeToken {
  type: CodeTokenType;
  value: string;
}

const KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "export",
  "import",
  "from",
  "default",
  "async",
  "await",
  "class",
  "extends",
  "implements",
  "interface",
  "type",
  "public",
  "private",
  "protected",
  "new",
  "if",
  "else",
  "for",
  "while",
  "try",
  "catch",
  "throw",
  "true",
  "false",
  "null",
  "undefined",
  "super",
  "this",
  // SQL
  "SELECT",
  "FROM",
  "WHERE",
  "CREATE",
  "INDEX",
  "ALTER",
  "TABLE",
  "ADD",
  "COLUMN",
  "GENERATED",
  "ALWAYS",
  "AS",
  "STORED",
  "USING",
  "ON",
  "DESC",
  "ASC",
  "ORDER",
  "BY",
  "AND",
  "OR",
  "NOT",
  "INSERT",
  "INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE",
  "JOIN",
  // Bash
  "npm",
  "npx",
  "install",
  "git",
  "docker",
]);

const TOKEN_COLORS: Record<CodeTokenType, string> = {
  plain: "text-stone-200",
  comment: "text-stone-400 italic",
  string: "text-emerald-400",
  keyword: "text-amber-300 font-medium",
  number: "text-orange-300",
  decorator: "text-violet-300",
  type: "text-teal-300",
};

function tokenizeCodeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex =
    /(\/\/.*$|--.*$|#[^!].*$|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/gm;

  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(line);

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "plain", value: line.slice(lastIndex, match.index) });
    }

    const value = match[0];
    let type: CodeTokenType = "plain";

    if (value.startsWith("//") || value.startsWith("--") || value.startsWith("#")) {
      type = "comment";
    } else if (value.startsWith("'") || value.startsWith('"') || value.startsWith("`")) {
      type = "string";
    } else if (value.startsWith("@")) {
      type = "decorator";
    } else if (/^\d/.test(value)) {
      type = "number";
    } else if (KEYWORDS.has(value) || KEYWORDS.has(value.toUpperCase())) {
      type = "keyword";
    } else if (/^[A-Z][A-Za-z0-9_]*$/.test(value)) {
      type = "type";
    }

    tokens.push({ type, value });
    lastIndex = match.index + value.length;
    match = regex.exec(line);
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "plain", value: line.slice(lastIndex) });
  }

  return tokens.length ? tokens : [{ type: "plain", value: " " }];
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-[var(--code-border)] bg-[var(--code-bg)] text-stone-100">
      <div className="flex items-center justify-between border-b border-[var(--code-border)] bg-white/[0.03] px-3.5 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-stone-400">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs text-stone-400 transition-colors hover:bg-white/10 hover:text-stone-100"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
        <code>
          {lines.map((line, lineIdx) => (
            <div key={lineIdx} className="flex">
              <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-xs text-slate-600">
                {lineIdx + 1}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre">
                {tokenizeCodeLine(line).map((token, tokenIdx) => (
                  <span key={tokenIdx} className={TOKEN_COLORS[token.type]}>
                    {token.value}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let keyIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(<Fragment key={keyIdx++}>{text.slice(lastIndex, match.index)}</Fragment>);
    }

    const token = match[0];
    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={keyIdx++}
          className="rounded bg-surface-subtle border border-border px-1.5 py-0.5 font-mono text-[0.86em] text-text-primary"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-text-primary">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("~~")) {
      nodes.push(
        <del key={keyIdx++} className="line-through text-text-muted">
          {token.slice(2, -2)}
        </del>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={keyIdx++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent underline underline-offset-3 hover:text-accent-hover"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(<Fragment key={keyIdx++}>{token}</Fragment>);
      }
    }

    lastIndex = match.index + token.length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={keyIdx++}>{text.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}

type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "code"; language: string; code: string }
  | { type: "blockquote"; lines: string[] }
  | { type: "ul"; items: Array<{ text: string; checked?: boolean }> }
  | { type: "ol"; items: string[] }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

function parseMarkdown(content: string): Block[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    // Unordered or task list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: Array<{ text: string; checked?: boolean }> = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        const raw = lines[i].trim().replace(/^[-*+]\s+/, "");
        const taskMatch = raw.match(/^\[(x|X| )\]\s+(.+)$/);
        if (taskMatch) {
          items.push({ text: taskMatch[2], checked: taskMatch[1].toLowerCase() === "x" });
        } else {
          items.push({ text: raw });
        }
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
}

export function MarkdownRenderer({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-text-muted">
        Nothing to preview yet. Start writing in Markdown...
      </p>
    );
  }

  const blocks = parseMarkdown(content);

  return (
    <div className={cn("space-y-3.5 text-[15px] leading-7 text-text-secondary", className)}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading": {
            if (block.level === 1) {
              return (
                <h1
                  key={idx}
                  className="border-b border-border pb-2 pt-1 font-serif text-2xl font-medium tracking-tight text-text-primary"
                >
                  {renderInline(block.text)}
                </h1>
              );
            }
            if (block.level === 2) {
              return (
                <h2
                  key={idx}
                  className="pt-3 text-lg font-semibold tracking-tight text-text-primary"
                >
                  {renderInline(block.text)}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={idx} className="pt-2 text-base font-semibold text-text-primary">
                  {renderInline(block.text)}
                </h3>
              );
            }
            return (
              <h4 key={idx} className="pt-1 text-sm font-semibold text-text-primary">
                {renderInline(block.text)}
              </h4>
            );
          }

          case "code":
            return <CodeBlock key={idx} language={block.language} code={block.code} />;

          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="border-l-3 border-accent/60 bg-surface-subtle/70 px-4 py-2.5 rounded-r-lg text-sm text-text-secondary italic"
              >
                {block.lines.map((line, lIdx) => (
                  <p key={lIdx}>{renderInline(line)}</p>
                ))}
              </blockquote>
            );

          case "ul":
            return (
              <ul key={idx} className="space-y-1.5 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2.5">
                    {item.checked !== undefined ? (
                      <span
                        className={cn(
                          "mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px]",
                          item.checked
                            ? "border-success bg-success text-white"
                            : "border-border-strong bg-surface"
                        )}
                        aria-hidden="true"
                      >
                        {item.checked && <CheckIcon className="h-3 w-3" />}
                      </span>
                    ) : (
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-text-muted"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        "flex-1",
                        item.checked && "line-through text-text-muted"
                      )}
                    >
                      {renderInline(item.text)}
                    </span>
                  </li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol key={idx} className="list-decimal space-y-1.5 pl-6 marker:text-text-muted">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );

          case "hr":
            return <hr key={idx} className="my-5 border-border" />;

          case "paragraph":
            return <p key={idx}>{renderInline(block.text)}</p>;
        }
      })}
    </div>
  );
}
