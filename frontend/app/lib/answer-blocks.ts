/** 기존 해석기가 놓치는 인용문, 하위 목록, 구분선의 처리 */

import { Block, parseBlocks } from "./answer-format";

export type AnswerBlock =
  | { kind: "block"; block: Block; start?: number }
  | { kind: "nested"; blocks: Block[] }
  | { kind: "quote"; blocks: Block[] };

const QUOTE = /^\s*>\s?/;
const RULE = /^\s*(?:-{3,}|\*{3,})\s*$/;
const NESTED = /^\s{2,}(?:[-*]|\d+\.)\s+/;

export function parseAnswer(answer: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  let kind: "block" | "nested" | "quote" = "block";
  let lines: string[] = [];

  const flush = () => {
    const text = lines.join("\n");
    lines = [];
    if (!text.trim()) return;
    if (kind !== "block") {
      blocks.push({ kind, blocks: parseBlocks(text) });
      return;
    }
    // 하위 목록 뒤에 이어지는 번호가 1로 돌아가지 않도록 원래 번호 유지
    const start = Number(text.match(/^(\d+)\.\s/m)?.[1] ?? 1);
    let numbered = false;
    for (const block of parseBlocks(text)) {
      const first: boolean = block.kind === "list" && block.ordered && !numbered;
      numbered ||= first;
      blocks.push({ kind: "block", block, start: first ? start : undefined });
    }
  };

  for (const line of answer.split("\n")) {
    if (RULE.test(line)) {
      flush();
      continue;
    }
    const next = QUOTE.test(line) ? "quote" : NESTED.test(line) ? "nested" : "block";
    if (next !== kind) flush();
    kind = next;
    lines.push(kind === "quote" ? line.replace(QUOTE, "") : kind === "nested" ? line.trim() : line);
  }
  flush();
  return blocks;
}
