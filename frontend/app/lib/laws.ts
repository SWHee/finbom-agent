/** 색인된 법령 4개. 순서는 법전 그림의 색인표 번호와 동일 */
export const LAWS = [
  { name: "예금자보호법", covers: "금융회사가 예금을 돌려주지 못할 때의 보호" },
  { name: "예금자보호법 시행령", covers: "보호 한도와 계산 방법" },
  { name: "금융소비자보호법", covers: "설명 의무, 청약 철회, 계약 해지" },
  { name: "금융소비자보호법 시행령", covers: "철회와 영업 규칙의 세부 기준" },
];

/** 국가법령정보센터의 조문 주소 */
export function articleUrl(lawName: string, articleNo: string) {
  return `https://www.law.go.kr/법령/${lawName.replace(/\s/g, "")}/${articleNo}`;
}
