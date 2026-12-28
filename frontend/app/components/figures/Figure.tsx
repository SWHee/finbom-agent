"use client";

import { drawer, format, plug, settle } from "@lucasmarkes/hairline";
import { useEffect, useRef } from "react";

const FIGURES = { drawer, format, plug, settle };

type Props = { name: keyof typeof FIGURES; theme: "light" | "dark"; label: string };

/** hairline 그림 하나. `/react` 경로는 33종을 모두 내려받게 해서 쓰는 그림만 직접 연결 */
export function Figure({ name, theme, label }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const figure = FIGURES[name](host.current, { theme, label });
    return () => figure.destroy();
  }, [name, theme, label]);

  return <div className="line-figure" ref={host} style={{ aspectRatio: "5 / 4" }} />;
}
