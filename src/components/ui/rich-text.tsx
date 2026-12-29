"use client";

import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-md bg-jade/15 px-1.5 py-0.5 font-mono text-[0.88em] text-jade border border-jade/25"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function RichAiText({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="font-display text-sm font-bold text-jade pt-1 pb-0.5 tracking-tight"
            >
              {renderInline(line.slice(4))}
            </h4>
          );
        }

        if (line.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-jade/60 bg-jade/5 rounded-r-lg px-3 py-1.5 italic text-ink/90"
            >
              {renderInline(line.slice(2))}
            </blockquote>
          );
        }

        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-jade" />
              <span className="flex-1">{renderInline(line.slice(2))}</span>
            </div>
          );
        }

        const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (orderedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="font-mono text-[11px] font-bold text-amberlux shrink-0 mt-0.5">
                {orderedMatch[1]}.
              </span>
              <span className="flex-1">{renderInline(orderedMatch[2])}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
