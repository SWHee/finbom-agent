"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";

import { BrandLogo } from "./BrandLogo";
import { AlertIcon, ArrowUpIcon, RestartIcon } from "./icons";
import { AgentResult, readAgentStream, Stage, WAITING_MESSAGE } from "../lib/agent-stream";
import { createThreadId } from "../lib/thread-id";
import { mentionedOrder, uniqueArticles } from "../lib/article-links";
import { ArticleRow, EvidenceRail, RailMode } from "./EvidenceRail";
import { LinkedAnswer } from "./LinkedAnswer";

const MAX_QUESTION_LENGTH = 500;
const SEEDS = [
  "은행이 파산하면 내 예금은 얼마까지 보호받나요?",
  "1년 동안 가입할 예금·적금 상품을 비교해 주세요.",
  "가입 후 마음이 바뀌면 청약을 철회할 수 있나요?",
];

/** 질문, 답변, 근거를 한 묶음으로 보관. 이전 답변의 근거도 다시 볼 수 있는 이유 */
type Exchange = { question: string; answer: string; result: AgentResult | null; error: string };

const evidenceOf = (exchange: Exchange) => {
  const articles = uniqueArticles(exchange.result?.sources ?? []);
  return { articles, order: mentionedOrder(exchange.answer, articles) };
};

const hasEvidence = ({ result }: Exchange) =>
  Boolean(result && (result.sources.length > 0 || result.products.length > 0));

export function ChatConsole() {
  const [threadId, setThreadId] = useState("");
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [stage, setStage] = useState<Stage | null>(null);
  const [shown, setShown] = useState(0);
  const [activeArticle, setActiveArticle] = useState<number | null>(null);
  const [sheetArticle, setSheetArticle] = useState<number | null>(null);
  const sheetOpener = useRef<HTMLElement | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const message = stage ? WAITING_MESSAGE[stage] : "질문을 살펴보고 있어요";
  const evidence = useMemo(() => exchanges.map(evidenceOf), [exchanges]);
  const current = exchanges[shown];
  const isWaiting = isStreaming && shown === exchanges.length - 1;
  const mode: RailMode = !current
    ? "scope"
    : isWaiting
      ? "searching"
      : current.error
        ? "error"
        : hasEvidence(current)
          ? "evidence"
          : current.result?.tools.length
            ? "none"
            : "scope";

  useEffect(() => setThreadId(createThreadId()), []);

  useEffect(() => {
    transcript.current?.scrollTo({
      top: transcript.current.scrollHeight,
      behavior: isStreaming ? "auto" : "smooth",
    });
  }, [exchanges, isStreaming]);

  useEffect(() => {
    if (!input.current) return;
    input.current.style.height = "auto";
    input.current.style.height = `${input.current.scrollHeight}px`;
  }, [draft]);

  useEffect(() => {
    if (sheetArticle === null) return;
    const close = (event: globalThis.KeyboardEvent) => event.key === "Escape" && closeSheet();
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [sheetArticle]);

  /** 시트를 닫고 눌렀던 조문으로 초점 복귀 */
  function closeSheet() {
    setSheetArticle(null);
    sheetOpener.current?.focus({ preventScroll: true });
  }

  async function ask(question: string, retry = false) {
    const kept = retry ? exchanges.slice(0, -1) : exchanges;
    const update = (patch: Partial<Exchange>) =>
      setExchanges((all) => [...all.slice(0, -1), { ...all[all.length - 1], ...patch }]);

    setDraft("");
    setIsStreaming(true);
    setStage(null);
    setActiveArticle(null);
    setSheetArticle(null);
    setExchanges([...kept, { question, answer: "", result: null, error: "" }]);
    setShown(kept.length);

    let answer = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, threadId }),
      });
      if (!response.ok) throw new Error(await response.text());
      if (!response.body) throw new Error("스트리밍 응답을 읽을 수 없습니다.");

      for await (const event of readAgentStream(response.body)) {
        if (event.event === "status") setStage(event.stage);
        if (event.event === "token") update({ answer: (answer += event.text) });
        if (event.event === "result") update({ answer: (answer ||= event.result.answer), result: event.result });
        if (event.event === "error") throw new Error(event.message);
      }
      if (!answer) throw new Error("답변을 받지 못했어요.");
    } catch (cause) {
      update({ answer: "", error: cause instanceof Error ? cause.message : "답변을 불러오지 못했습니다." });
    } finally {
      setIsStreaming(false);
      setStage(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (question && !isStreaming && threadId) void ask(question);
  }

  function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  function restart() {
    setThreadId(createThreadId());
    setExchanges([]);
    setShown(0);
    setDraft("");
    setActiveArticle(null);
    setSheetArticle(null);
  }

  const sheet = sheetArticle !== null ? evidence[shown]?.articles[sheetArticle] : undefined;

  return (
    <div className="counsel-desk">
      <header className="counsel-bar">
        <BrandLogo />
        <p className="counsel-name">
          <strong>Finbom</strong>
          <span>예금과 적금 상담</span>
        </p>
        <button className="counsel-quiet" type="button" onClick={restart} disabled={isStreaming}>
          <RestartIcon />
          새 상담
        </button>
      </header>

      <div className="counsel-work">
        <section className="counsel-talk" aria-label="상담">
          <p className="sr-only" role="status">
            {isStreaming ? message : mode === "evidence" ? "답변과 근거가 도착했어요." : ""}
          </p>

          <div className="counsel-transcript scroll" ref={transcript}>
            <div className="counsel-measure">
              {exchanges.length === 0 && (
                <div className="counsel-opening">
                  <h3>질문을 고르거나 직접 적어 주세요.</h3>
                  <p>답변에 나온 조문 번호를 누르면 그 조문이 열려요.</p>
                  <ul className="counsel-seeds">
                    {SEEDS.map((seed) => (
                      <li key={seed}>
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(seed);
                            input.current?.focus();
                          }}
                        >
                          {seed}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exchanges.map((exchange, index) => {
                const { articles, order } = evidence[index];
                const isLast = index === exchanges.length - 1;
                return (
                  <div className="counsel-exchange" key={index}>
                    <h3 className="counsel-question">{exchange.question}</h3>
                    {exchange.error ? (
                      <div className="counsel-error" role="alert">
                        <AlertIcon />
                        <div>
                          <p>{exchange.error}</p>
                          {isLast && (
                            <button className="counsel-quiet" type="button" onClick={() => void ask(exchange.question, true)}>
                              같은 질문 다시 보내기
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <article className="counsel-answer">
                        <p className="counsel-speaker">
                          <BrandLogo variant="avatar" />
                          포키
                        </p>
                        {exchange.answer ? (
                          <LinkedAnswer
                            content={exchange.answer}
                            isStreaming={isLast && isStreaming}
                            articles={articles}
                            order={order}
                            activeArticle={shown === index ? activeArticle : null}
                            onArticle={(position, open) => {
                              setShown(index);
                              setActiveArticle(position);
                              if (open) {
                                sheetOpener.current = document.activeElement as HTMLElement;
                                setSheetArticle(position);
                              }
                            }}
                          />
                        ) : (
                          <p className="counsel-pending">{message}</p>
                        )}
                        {exchange.result && (
                          <p className="counsel-foot" data-none={!hasEvidence(exchange)}>
                            {hasEvidence(exchange) ? (
                              <button
                                type="button"
                                aria-pressed={shown === index}
                                onClick={() => {
                                  setShown(index);
                                  setActiveArticle(null);
                                }}
                              >
                                {shown === index ? "지금 이 답변의 근거가 열려 있어요" : "이 답변의 근거 보기"}
                              </button>
                            ) : exchange.result.tools.length > 0 ? (
                              "근거를 찾지 못했어요"
                            ) : null}
                          </p>
                        )}
                      </article>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="counsel-composer">
            <form onSubmit={submit}>
              <textarea
                ref={input}
                name="question"
                aria-label="상담 질문"
                placeholder="예: 은행이 파산하면 예금을 얼마까지 돌려받나요?"
                value={draft}
                rows={1}
                maxLength={MAX_QUESTION_LENGTH}
                disabled={isStreaming}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={submitOnEnter}
              />
              <button className="counsel-send" type="submit" aria-label="질문 보내기" disabled={!draft.trim() || isStreaming || !threadId}>
                <ArrowUpIcon />
              </button>
            </form>
            <p className="counsel-hint">
              <span>Enter로 보내고, Shift+Enter로 줄을 바꿔요</span>
              <span>
                {draft.length}/{MAX_QUESTION_LENGTH}
              </span>
            </p>
          </div>
        </section>

        <EvidenceRail
          mode={mode}
          message={message}
          question={current?.question ?? ""}
          result={current?.result ?? null}
          articles={evidence[shown]?.articles ?? []}
          order={evidence[shown]?.order ?? []}
          activeArticle={activeArticle}
        />
      </div>

      {sheet && (
        <div className="counsel-sheet" role="dialog" aria-label="근거 조문">
          <ArticleRow article={sheet} number={evidence[shown].order.indexOf(sheetArticle!) + 1} />
          <button className="counsel-solid" type="button" autoFocus onClick={closeSheet}>
            닫기
          </button>
        </div>
      )}

      <footer className="counsel-legal">
        본 서비스의 답변과 표시된 법령·공시 정보는 참고용이며, 법적 효력이나 법률·금융
        자문을 제공하지 않습니다. 최신 내용과 실제 가입·보호 여부는 관계 기관과 해당
        금융회사에서 확인해 주세요.
      </footer>
    </div>
  );
}
