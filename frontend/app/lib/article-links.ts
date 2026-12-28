/** 답변 속 조문 표기와 조회한 조문의 연결 */

export type ArticleRef = { law_name: string; article_no: string; effective_date: string };
export type LinkedPart = { text: string; source: number | null };

const ARTICLE = /(시행령\s*)?(제\d+조(?:의\d+)?)/g;
const DEPOSITOR = /예금자\s?보호법$/;
const CONSUMER = /금융\s?소비자\s?보호(?:에\s?관한\s?법률|법)$/;
const SAME_LAW = /(?:^|[^가-힣])(?:같은\s?|동\s?|이\s?)?법$/;
const OTHER_LAW = /[가-힣]법(?:률)?$/;
/** 법령 이름과 조문 번호 사이의 괄호, 따옴표, 시행일 표기 */
const TRAILING = /(?:[\s「」『』*]|\([^)]*\))+$/;

/** 같은 조문을 여러 번 조회한 결과의 중복 제거 */
export function uniqueArticles<T extends ArticleRef>(articles: T[]): T[] {
  const seen = new Set<string>();
  return articles.filter((article) => {
    const key = `${article.law_name}|${article.article_no}|${article.effective_date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 다른 법령 이름이 나오는 답변 여부. 이 경우 법령 이름 없는 "제28조"는 연결 보류 */
function mentionsOtherLaw(answer: string) {
  return [...answer.matchAll(/([가-힣]+법)(?:률)?\s*[」」*]*\s*(?:시행령\s*)?제\d+조/g)].some(
    ([, name]) => !/(예금자보호법|소비자보호법|같은법|^법)$/.test(name),
  );
}

/** 가리키는 조문이 하나로 정해질 때만 연결하고 애매하면 일반 글자로 유지 */
export function linkArticles(text: string, articles: ArticleRef[], answer = text): LinkedPart[] {
  const parts: LinkedPart[] = [];
  const skipBare = mentionsOtherLaw(answer);
  let cursor = 0;

  for (const match of text.matchAll(ARTICLE)) {
    const articleNo = match[2];
    const index = match.index ?? 0;
    const lead = text.slice(cursor, index).replace(TRAILING, "");
    const decree = Boolean(match[1]) || /시행령$/.test(lead);
    const before = lead.replace(/\s*시행령$/, "").replace(TRAILING, "");
    const named = before.match(DEPOSITOR) ?? before.match(CONSUMER);
    const law = DEPOSITOR.test(before) ? "예금자보호" : CONSUMER.test(before) ? "금융소비자" : null;

    if (!law && !SAME_LAW.test(before) && OTHER_LAW.test(before)) continue;
    if (!law && skipBare) continue;

    const found = articles.flatMap((article, position) => {
      const isDecree = article.law_name.endsWith("시행령");
      const fits =
        article.article_no === articleNo &&
        (!law || article.law_name.startsWith(law)) &&
        (decree ? isDecree : !law || !isDecree);
      return fits ? [position] : [];
    });
    if (found.length !== 1) continue;

    const start = named ? cursor + before.length - named[0].length : index;
    if (start > cursor) parts.push({ text: text.slice(cursor, start), source: null });
    cursor = index + match[0].length;
    parts.push({ text: text.slice(start, cursor), source: found[0] });
  }

  if (cursor < text.length) parts.push({ text: text.slice(cursor), source: null });
  return parts;
}

/** 답변에서 언급한 순서대로 정렬한 조문 번호 목록 */
export function mentionedOrder(answer: string, articles: ArticleRef[]): number[] {
  const plain = answer.replace(/\*\*/g, "");
  return [
    ...new Set(
      linkArticles(plain, articles).flatMap((part) => (part.source === null ? [] : [part.source])),
    ),
  ];
}
