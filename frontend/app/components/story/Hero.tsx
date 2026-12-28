"use client";

import Image from "next/image";

import { ChevronDownIcon } from "../icons";
import { useReveal } from "../../lib/use-reveal";

export function Hero() {
  const { ref, revealed } = useReveal<HTMLElement>(0.1);

  return (
    <section className="story-section hero" ref={ref}>
      <div className="story-inner">
        <div className="hero-copy">
          <p className="reveal hero-eyebrow" data-revealed={revealed} style={{ "--i": 0 } as React.CSSProperties}>
            Finbom
          </p>
          <h1 className="reveal" data-revealed={revealed} style={{ "--i": 1 } as React.CSSProperties}>
            예금과 적금,
            <br />
            <em>근거</em>를 보고 결정하세요.
          </h1>
          <p className="reveal hero-lede" data-revealed={revealed} style={{ "--i": 2 } as React.CSSProperties}>
            궁금한 점을 물어보면 포키가 관련 법 조문과
            <br />
            금융감독원 공시 금리를 찾아 함께 보여 드려요.
          </p>
          <div className="hero-actions reveal" data-revealed={revealed} style={{ "--i": 3 } as React.CSSProperties}>
            <a className="hero-primary" href="#chat">
              바로 상담하기
            </a>
            <a className="scroll-cue" href="#problem">
              답하는 순서 보기
              <ChevronDownIcon />
            </a>
          </div>
        </div>

        <div className="hero-visual reveal" data-revealed={revealed} style={{ "--i": 2 } as React.CSSProperties}>
          <span className="hero-orbit hero-orbit-outer" aria-hidden="true" />
          <span className="hero-orbit hero-orbit-inner" aria-hidden="true" />
          <Image
            className="hero-character"
            src="/brand/financial-guide-waving-v2.png"
            alt="금융 질문을 안내하는 Finbom 마스코트 포키"
            width={1254}
            height={1254}
            loading="eager"
            priority
            unoptimized
          />
        </div>
      </div>
    </section>
  );
}
