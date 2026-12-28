"use client";

import { useEffect, useRef } from "react";

import { lawbook, LawbookFigure } from "./lawbook-figure";

type Props = {
  label: string;
  play?: boolean;
  openTab?: number | null;
  onTab?: (tab: number | null) => void;
  };

/** 색인표 4개가 법령 4개를 뜻하는 법전 그림. 색인표 번호는 onTab으로 전달 */
export function LawBook({ label, play = false, openTab = null, onTab }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const figure = useRef<LawbookFigure | null>(null);
  const notify = useRef(onTab);
  notify.current = onTab;

  useEffect(() => {
    if (!host.current) return;
    figure.current = lawbook(host.current, {
      onRead: (text) => notify.current?.(text.startsWith("tab ") ? Number(text.slice(4)) : null),
    });
    return () => figure.current?.destroy();
  }, []);

  useEffect(() => figure.current?.play(play), [play]);
  useEffect(() => figure.current?.open(openTab), [openTab]);

  return <div className="line-figure" ref={host} role="img" aria-label={label} />;
}
