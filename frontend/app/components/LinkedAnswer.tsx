"use client";

import { Block, Inline } from "../lib/answer-format";
import { AnswerBlock, parseAnswer } from "../lib/answer-blocks";
import { ArticleRef, linkArticles } from "../lib/article-links";

type Props = {
  content: string;
  isStreaming: boolean;
  articles: ArticleRef[];
  /** 언급 순서대로 정렬한 조문 위치. 화면의 근거 번호 기준 */
  order: number[];
  activeArticle: number | null;
  onArticle: (position: number, open: boolean) => void;
};

type InlineProps = Omit<Props, "content" | "isStreaming"> & { answer: string };

function Parts({ parts, ...props }: InlineProps & { parts: Inline[] }) {
  return parts.map((part, index) => {
    if (part.kind === "citation") return null;
    const linked = linkArticles(part.text, props.articles, props.answer).map((piece, position) => {
      if (piece.source === null) return <span key={position}>{piece.text}</span>;
      const source = piece.source;
      return (
        <button
          key={position}
          type="button"
          className="article-ref"
          data-active={props.activeArticle === source}
          aria-label={`${piece.text}, 근거 ${props.order.indexOf(source) + 1} 보기`}
          onMouseEnter={() => props.onArticle(source, false)}
          onFocus={() => props.onArticle(source, false)}
          onClick={() => props.onArticle(source, true)}
        >
          {piece.text}
          <span aria-hidden="true">{props.order.indexOf(source) + 1}</span>
        </button>
      );
    });
    return part.kind === "strong" ? <strong key={index}>{linked}</strong> : <span key={index}>{linked}</span>;
  });
}

function PlainBlock({ block, start, ...props }: InlineProps & { block: Block; start?: number }) {
  if (block.kind === "heading") {
    const Tag = block.level === 2 ? "h3" : "h4";
    return <Tag><Parts parts={block.content} {...props} /></Tag>;
  }
  if (block.kind === "list") {
    const items = block.items.map((item, index) => <li key={index}><Parts parts={item} {...props} /></li>);
    return block.ordered ? <ol start={start}>{items}</ol> : <ul>{items}</ul>;
  }
  if (block.kind === "table") {
    return (
      <div className="answer-table-region" role="region" aria-label="답변의 비교 표" tabIndex={0}>
        <table className="answer-table">
          <thead>
            <tr>
              {block.header.map((cell, index) => (
                <th key={index} scope="col" data-align={block.alignments[index] ?? undefined}>
                  <Parts parts={cell} {...props} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) => (
                  <td key={index} data-align={block.alignments[index] ?? undefined}>
                    <Parts parts={cell} {...props} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <p><Parts parts={block.content} {...props} /></p>;
}

function AnswerPart({ part, ...props }: InlineProps & { part: AnswerBlock }) {
  if (part.kind === "block") return <PlainBlock block={part.block} start={part.start} {...props} />;
  const blocks = part.blocks.map((block, index) => <PlainBlock key={index} block={block} {...props} />);
  return part.kind === "quote" ? (
    <blockquote className="answer-quote">{blocks}</blockquote>
  ) : (
    <div className="answer-nested">{blocks}</div>
  );
}

export function LinkedAnswer({ content, isStreaming, ...props }: Props) {
  return (
    <div className="answer">
      {parseAnswer(content).map((part, index) => (
        <AnswerPart key={index} part={part} answer={content} {...props} />
      ))}
      {isStreaming && <span className="caret" aria-hidden="true" />}
    </div>
  );
}
