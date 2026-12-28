"use client";

import { useEffect, useRef, useState } from "react";
import { EvidencePanel } from "./EvidencePanel";
import { AgentResult, Source } from "../lib/agent-stream";
import { Figure } from "./figures/Figure";
import { LawBook } from "./figures/LawBook";
import { articleUrl, LAWS } from "../lib/laws";

export type RailMode = "scope" | "searching" | "evidence" | "none" | "error";

const date = (value: string) => value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1.$2.$3");

export function ArticleRow({ article, number, active }: { article: Source; number?: number; active?: boolean }) {
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    if (active) card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  return (
    <article className="counsel-article" data-active={active} ref={card}>
      <h4>
        {number && <span className="counsel-number">{number}</span>}
        {article.law_name} {article.article_no}
      </h4>
      <p className="counsel-article-foot">
        <span>{date(article.effective_date)} 시행</span>
        <a href={articleUrl(article.law_name, article.article_no)} target="_blank" rel="noreferrer">
          공식 원문
        </a>
      </p>
    </article>
  );
}

function Scope({ searching, message }: { searching: boolean; message: string }) {
  const [readTab, setReadTab] = useState<number | null>(null);
  const [listTab, setListTab] = useState<number | null>(null);

  return (
    <div className="counsel-scope">
      <LawBook
        label="색인표 네 개가 달린 법전. 색인표마다 핀봄이 찾아보는 법령 하나를 뜻합니다."
        play={searching}
        openTab={listTab}
        onTab={setReadTab}
      />
      {searching && <p className="counsel-status">{message}</p>}
      <ol className="counsel-laws" onMouseLeave={() => setListTab(null)}>
        {LAWS.map((law, index) => (
          <li key={law.name} data-active={readTab === index + 1} onMouseEnter={() => setListTab(index + 1)}>
            <strong>{law.name}</strong>
            <span>{law.covers}</span>
          </li>
        ))}
      </ol>
      {!searching && <p className="counsel-note">예금과 적금 금리는 금융감독원 공시에서 찾아요.</p>}
    </div>
  );
}

type Props = {
  mode: RailMode;
  message: string;
  question: string;
  result: AgentResult | null;
  articles: Source[];
  order: number[];
  activeArticle: number | null;
};

const HEAD: Record<RailMode, [string, string]> = {
  scope: ["답변에 쓰는 법령 네 개", "조문은 이 네 개에서 찾아요."],
  searching: ["근거를 찾고 있어요", "조문을 찾으면 여기에 표시해요."],
  evidence: ["이 답변의 근거", ""],
  none: ["근거를 찾지 못했어요", "이 답변에는 조문도 금리 공시도 없어요."],
  error: ["답변을 받지 못했어요", "질문은 남아 있어요. 다시 보낼 수 있어요."],
};

export function EvidenceRail({ mode, message, question, result, articles, order, activeArticle }: Props) {
  const others = articles.map((_, index) => index).filter((index) => !order.includes(index));
  const [title, description] = HEAD[mode];

  return (
    <section className="counsel-rail" data-mode={mode} aria-label={title}>
      <header>
        <h3>{title}</h3>
        <p className={mode === "evidence" ? "counsel-asked" : undefined}>
          {mode === "evidence" ? question : description}
        </p>
      </header>

      <div className="counsel-rail-body scroll">
        {(mode === "scope" || mode === "searching") && <Scope searching={mode === "searching"} message={message} />}

        {mode === "none" && (
          <div className="counsel-empty">
            <Figure name="drawer" theme="light" label="칸막이만 있고 비어 있는 서류함" />
            <p>결정하기 전에 해당 금융회사나 금융감독원에 확인하세요.</p>
          </div>
        )}

        {mode === "error" && (
          <div className="counsel-empty">
            <Figure name="plug" theme="light" label="콘센트에서 빠져 있는 플러그" />
          </div>
        )}

        {mode === "evidence" && result && (
          <>
            {articles.length > 0 && (
              <div className="counsel-group">
                <p className="counsel-count">{order.length > 0 ? `답변이 언급한 조문 ${order.length}개` : "답변에 조문 번호가 없어요"}</p>
                {order.length === 0 && <p className="counsel-note">포키가 찾은 조문은 아래와 같아요.</p>}
                {(order.length > 0 ? order : others).map((position, index) => (
                  <ArticleRow
                    key={position}
                    article={articles[position]}
                    number={order.length > 0 ? index + 1 : undefined}
                    active={activeArticle === position}
                  />
                ))}
              </div>
            )}
            {order.length > 0 && others.length > 0 && (
              <details className="counsel-others">
                <summary>찾았지만 답변에 나오지 않은 조문 {others.length}개</summary>
                <ul>
                  {others.map((position) => (
                    <li key={position}>
                      <a href={articleUrl(articles[position].law_name, articles[position].article_no)} target="_blank" rel="noreferrer">
                        {articles[position].law_name} {articles[position].article_no}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {result.products.length > 0 && (
              <div className="counsel-products">
                <EvidencePanel result={{ ...result, sources: [] }} activeSourceId={null} />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
