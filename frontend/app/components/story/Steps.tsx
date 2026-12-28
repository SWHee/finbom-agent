"use client";

import { useState } from "react";
import { Figure } from "../figures/Figure";
import { LawBook } from "../figures/LawBook";
import { LAWS } from "../../lib/laws";

/** 답변이 만들어지는 세 단계 소개 */
export function Steps() {
  const [tab, setTab] = useState<number | null>(null);

  return (
    <section className="steps" id="problem" aria-labelledby="steps-title">
      <h2 id="steps-title">포키가 답하는 순서</h2>
      <ol>
        <li>
          <Figure name="settle" theme="dark" label="흩어져 있던 조각들이 하나의 연결로 모이는 그림" />
          <h3>자료를 고릅니다</h3>
          <p>권리를 물으면 법령을, 금리를 물으면 금융감독원 공시를 찾아요.</p>
        </li>
        <li>
          <LawBook label="색인표를 짚으면 해당 법령이 펼쳐지는 법전" onTab={setTab} />
          <h3>조문을 찾습니다</h3>
          <p aria-live="off">{tab ? `${LAWS[tab - 1].name}. ${LAWS[tab - 1].covers}` : "예금자보호법, 금융소비자보호법과 각 시행령에서 찾아요."}</p>
        </li>
        <li>
          <Figure name="format" theme="dark" label="비뚤어진 문장들이 가지런히 정리되는 그림" />
          <h3>답변을 씁니다</h3>
          <p>답변에 나온 조문 번호를 누르면 그 조문이 열려요.</p>
        </li>
      </ol>
    </section>
  );
}
