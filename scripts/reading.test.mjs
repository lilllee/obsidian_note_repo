// node --test scripts/reading.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { overlap, cleanUrl, toItem, isOpen, build } from "./reading.mjs";

const text = ({ publish, original = "The article body." } = {}) =>
  `---\nurl: "https://example.com/a"\nsaved: 2026-12-04\n${publish === undefined ? "" : `publish: ${publish}\n`}---\n## 내 메모\n\n비밀 메모\n\n## 한 줄\n\n요약\n\n## 인사이트\n\n- 비밀 인사이트\n\n## 원문\n\n${original}\n`;
const note = (more = {}) => ({ file: "읽은 글/a.md", title: "A Title", url: "https://example.com/a", saved: "2026-12-04", source: "example.com", summary: "글의 요점을 한 문장으로 적은 것이다.", ...more });
const page = (body, { status = 200 } = {}) => async () => ({ ok: status < 300, status, text: async () => body });

test("올리는 것은 날짜, 제목, 주소, 출처, 요약뿐이다", () => {
  const item = toItem(note(), text());
  assert.deepEqual(item, { date: "2026-12-04", title: "A Title", url: "https://example.com/a", source: "example.com", summary: "글의 요점을 한 문장으로 적은 것이다." });
  assert.ok(!/비밀|article body/.test(JSON.stringify(item)));
});

test("원문과 표현이 많이 겹치는 요약은 빼고 제목과 링크만 남긴다", () => {
  const summary = "리뷰는 오류 찾기가 아니라 팀이 산출물에 대한 책임을 공유하게 만드는 과정이다.";
  const original = "- 기술 리뷰를 단순히 오류를 찾는 절차가 아니라, 팀이 산출물에 대한 책임을 공유하고 유지보수할 수 있게 하는 과정으로 봄";
  assert.ok(overlap(summary, original) >= 0.4);
  assert.equal(toItem(note({ summary }), text({ original })).summary, "");
  assert.equal(overlap(summary, "Reviews are about shared responsibility."), 0);
  assert.equal(toItem(note({ summary: "가".repeat(161) }), text()).summary, "");
});

test("원문을 찾지 못하면 대조할 수 없으므로 요약을 뺀다", () => {
  assert.equal(toItem(note(), "---\nsaved: 2026-12-04\n---\n## 한 줄\n\n요약\n").summary, "");
});

test("주소의 추적 꼬리표를 떼고 나머지는 남긴다", () => {
  assert.equal(cleanUrl("https://news.hada.io/topic?id=39021&utm_source=geeknews&utm_medium=rss&ref=hackertab.dev"), "https://news.hada.io/topic?id=39021");
  assert.equal(cleanUrl("https://example.com/x?ref=main&fbclid=1#part"), "https://example.com/x?ref=main#part");
});

test("로그인 없이 열리고 제목이 보이는 페이지만 공개된 글로 본다", async () => {
  assert.equal(await isOpen(note({ title: "It’s already too late" }), page("<title>It&#8217;s already too late | blog</title>")), true);
  assert.equal(await isOpen(note(), page("<title>Sign in</title>")), false);
  assert.equal(await isOpen(note(), page("A Title", { status: 404 })), false);
  assert.equal(await isOpen(note(), async () => { throw new Error("timeout"); }), false);
});

test("집이나 회사 안의 주소는 요청해 보지도 않는다", async () => {
  for (const url of ["http://localhost:3000/a", "http://192.168.0.5/a", "http://wiki/a", "https://wiki.corp.internal/a", "https://example.com:8443/a", "https://me:pw@example.com/a", "http://[::1]/a"]) {
    let asked = false;
    assert.equal(await isOpen(note({ url }), async () => ((asked = true), page("A Title")())), false, url);
    assert.equal(asked, false, url);
  }
});

test("publish: false 는 올리지 않고, publish: true 는 확인을 건너뛴다", async () => {
  const run = (publish, published = []) => build([{ note: note(), text: text({ publish }) }], published, page("Sign in"));
  assert.deepEqual((await run(undefined)).items, []);
  assert.deepEqual((await run(undefined)).held, ["A Title"]);
  assert.equal((await run("true")).items.length, 1);
  assert.deepEqual((await run("false", [{ url: "https://example.com/a" }])).items, []); // 이미 올린 글도 내린다
  assert.deepEqual((await run("false")).held, []);
});

test("publish: title 은 요약 없이 제목과 링크만 올린다", async () => {
  const { items } = await build([{ note: note(), text: text({ publish: "title" }) }], [], page("A Title"));
  assert.deepEqual(items.map((item) => [item.title, item.summary]), [["A Title", ""]]);
});

test("publish 에 모르는 값이 있으면 올리지 않는다", async () => {
  for (const publish of ["no", "False", '"false"', "아니오", "", "truee"]) {
    const { items } = await build([{ note: note(), text: text({ publish }) }], [{ url: "https://example.com/a" }], page("A Title"));
    assert.deepEqual(items, [], `publish: ${publish}`);
  }
});

test("본문에 적힌 publish 는 속성으로 보지 않는다", async () => {
  const body = text().replace("비밀 메모", "publish: true\n\n---");
  assert.deepEqual((await build([{ note: note(), text: body }], [], page("Sign in"))).items, []);
});

test("주소가 잘못된 노트가 있어도 나머지는 올린다", async () => {
  const entries = ["not a url", "javascript:alert(1)", "file:///C:/a.html", "https://example.com/a"].map((url) => ({ note: note({ url }), text: text({ publish: "true" }) }));
  const { items } = await build(entries, [], page("A Title"));
  assert.deepEqual(items.map((item) => item.url), ["https://example.com/a"]);
});

test("이미 올린 글은 다시 확인하지 않고, 노트에서 지운 글은 내린다", async () => {
  const published = [{ url: "https://example.com/a" }, { url: "https://example.com/gone" }];
  const { items } = await build([{ note: note(), text: text() }], published, page("", { status: 500 }));
  assert.deepEqual(items.map((item) => item.url), ["https://example.com/a"]);
});

test("주소나 날짜가 없는 노트는 올리지 않고, 같은 주소는 한 번만 올린다", async () => {
  const entries = [note(), note({ title: "Again" }), note({ url: "" }), note({ url: "https://example.com/b", saved: "" })].map((n) => ({ note: n, text: text() }));
  const { items } = await build(entries, [], page("A Title Again"));
  assert.deepEqual(items.map((item) => item.title), ["A Title"]);
});
