import assert from "node:assert/strict";
import test from "node:test";

import { linkArticles, mentionedOrder, uniqueArticles } from "../app/lib/article-links.ts";

const article = (law_name: string, article_no: string) => ({ law_name, article_no, effective_date: "20260102" });
const DEPOSITOR = article("예금자보호법", "제32조");
const DEPOSITOR_DECREE = article("예금자보호법 시행령", "제18조");
const CONSUMER = article("금융소비자 보호에 관한 법률", "제46조");
const CONSUMER_DECREE = article("금융소비자 보호에 관한 법률 시행령", "제37조");
const ALL = [DEPOSITOR, DEPOSITOR_DECREE, CONSUMER, CONSUMER_DECREE];

const linked = (text: string, articles = ALL) =>
  linkArticles(text, articles).flatMap((part) => (part.source === null ? [] : [[part.text, part.source]]));

test("법령 이름과 조문 번호를 조회한 조문에 연결한다", () => {
  assert.deepEqual(linked("금융소비자보호법 제46조에 따라 철회할 수 있어요."), [["금융소비자보호법 제46조", 2]]);
  assert.deepEqual(linked("예금자보호법 시행령 제18조를 보세요."), [["예금자보호법 시행령 제18조", 1]]);
});

test("연결해도 답변의 글자는 바뀌지 않는다", () => {
  const answer = "먼저 예금자보호법 제32조, 그다음 금융소비자보호법 제46조입니다.";
  assert.equal(linkArticles(answer, ALL).map((part) => part.text).join(""), answer);
});

test("조회하지 않은 조문이나 다른 법령의 조문은 연결하지 않는다", () => {
  assert.deepEqual(linked("예금자보호법 제99조"), []);
  assert.deepEqual(linked("은행법 제46조"), []);
  assert.deepEqual(linked("예금자보호법 제46조"), []);
});

test("법령 이름이 없고 같은 번호의 조문이 둘이면 연결하지 않는다", () => {
  assert.deepEqual(linked("제32조를 보세요.", [DEPOSITOR, article("금융소비자 보호에 관한 법률", "제32조")]), []);
  assert.deepEqual(linked("제32조를 보세요."), [["제32조", 0]]);
});

test("근거 번호는 답변에 나온 순서를 따르고 같은 조문은 한 번만 센다", () => {
  assert.deepEqual(mentionedOrder("**금융소비자보호법 제46조**와 예금자보호법 제32조, 다시 금융소비자보호법 제46조", ALL), [2, 0]);
  assert.equal(uniqueArticles([CONSUMER, DEPOSITOR, { ...CONSUMER }]).length, 2);
});
