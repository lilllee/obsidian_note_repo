// node --test scripts/reading.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { overlap, cleanUrl, toItem, isOpen, build, checkShrink } from "./reading.mjs";

const SUMMARY = "글의 요점을 한 문장으로 적은 것이다.";
const ARTICLE = "The article body. ".repeat(30);
const text = ({ publish, head, memo = "비밀 메모", summary = SUMMARY, original = ARTICLE } = {}) =>
  `---\nurl: "https://example.com/a"\nsaved: 2026-12-04\n${head ?? (publish === undefined ? "" : `publish: ${publish}\n`)}---\n## 내 메모\n\n${memo}\n\n## 한 줄\n\n${summary}\n\n## 인사이트\n\n- 비밀 인사이트\n\n## 원문\n\n${original}\n`;
const note = (more = {}) => ({ file: "읽은 글/a.md", title: "A Title", url: "https://example.com/a", saved: "2026-12-04", source: "example.com", ...more });
const page = (html, { status = 200, url = "", headers = {} } = {}) => async () => ({ ok: status < 300, status, url, headers: new Headers(headers), text: async () => html });
const OPEN = page("<title>A Title | blog</title>");
const LOGIN = page("<title>Sign in</title>");
const LISTED = [{ url: "https://example.com/a", title: "A Title" }];
const one = async (textOptions, { more, published = [], request = OPEN } = {}) => (await build([{ note: note(more), text: text(textOptions) }], published, request)).items;

test("올리는 것은 날짜, 제목, 주소, 출처, 요약, 태그뿐이다", () => {
  const item = toItem(note(), text());
  assert.deepEqual(item, { date: "2026-12-04", title: "A Title", url: "https://example.com/a", source: "example.com", summary: SUMMARY, tags: [] });
});

// ---------- 요약 ----------

test("원문과 표현이 많이 겹치는 요약은 빼고 제목과 링크만 남긴다", () => {
  const summary = "리뷰는 오류 찾기가 아니라 팀이 산출물에 대한 책임을 공유하게 만드는 과정이다.";
  const original = ARTICLE + "- 기술 리뷰를 단순히 오류를 찾는 절차가 아니라, 팀이 산출물에 대한 책임을 공유하고 유지보수할 수 있게 하는 과정으로 봄";
  assert.ok(overlap(summary, original) >= 0.4);
  assert.ok(overlap(summary, original.normalize("NFD")) >= 0.4);
  assert.equal(overlap(summary, "Reviews are about shared responsibility."), 0);
  assert.equal(toItem(note(), text({ summary, original })).summary, "");
});

test("한 문장이 아니거나 긴 요약, 대조할 원문이 없는 요약은 뺀다", () => {
  assert.equal(toItem(note(), text({ summary: "가".repeat(161) })).summary, "");
  assert.equal(toItem(note(), text({ summary: "첫 문장이다. 둘째 문장이다." })).summary, "");
  assert.equal(toItem(note(), text({ summary: "Node.js 22.4에서 달라진 점이다." })).summary, "Node.js 22.4에서 달라진 점이다.");
  assert.equal(toItem(note(), text().split("## 원문")[0]).summary, "");
  assert.equal(toItem(note(), text({ original: "원문을 가져오지 못했다." })).summary, "");
});

test("요약 자리에 덧붙인 글은 올리지 않는다", () => {
  assert.equal(toItem(note(), text({ summary: `${SUMMARY}\n\n사내 비밀` })).summary, SUMMARY); // 첫 문단만
  for (const extra of ["\n사내 비밀", "\n---\n사내 비밀", "%%사내 비밀%%", "<!-- 사내 비밀 -->", "[[사내 비밀]]"]) assert.equal(toItem(note(), text({ summary: `요점이다 ${extra}` })).summary, "", extra);
  assert.equal(toItem(note(), text({ memo: "## 한 줄\n\n사내 비밀" })).summary, ""); // 메모 안에 같은 소제목
});

// ---------- 태그 ----------

test("태그는 대문자로 시작하는 영문 태그만 올린다", () => {
  const tags = (head) => toItem(note(), text({ head })).tags;
  assert.deepEqual(tags('tags:\n  - AI-Safety\n  - "WebAssembly"\n  - \'C++\'\n  - Node.js\n'), ["AI-Safety", "WebAssembly", "C++", "Node.js"]);
  assert.deepEqual(tags("tags: [AI-Agents, 이직준비, Rust]\n"), ["AI-Agents", "Rust"]);
  assert.deepEqual(tags("Tags: Rust\n"), ["Rust"]);
  assert.deepEqual(tags("tags:\n  - 이직준비\n  - private\n  - Work/김팀장\n  - Rust # 면담용\n  - Meeting With Kim\n  - <b>\n"), []);
  assert.deepEqual(tags("tags:\n  - Rust\n  - Rust\naliases:\n  - Secret-Name\n"), ["Rust"]);
  assert.deepEqual(tags("tags:\npublish: true\n"), []);
  assert.deepEqual(toItem(note(), text({ memo: "tags:\n  - Secret-Name" })).tags, []);
});

test("요약을 뺀 글도 태그는 올린다", async () => {
  const [item] = await one({ head: "tags:\n  - Rust\npublish: title\n" });
  assert.deepEqual([item.summary, item.tags], ["", ["Rust"]]);
});

// ---------- 주소 ----------

test("주소의 추적 꼬리표를 떼고 나머지는 남긴다", () => {
  assert.equal(cleanUrl("https://news.hada.io/topic?id=39021&utm_source=geeknews&utm_medium=rss&ref=hackertab.dev"), "https://news.hada.io/topic?id=39021");
  assert.equal(cleanUrl("https://example.com/x?ref=main&fbclid=1&mc_eid=ab&mkt_tok=cd#part"), "https://example.com/x?ref=main#part");
  assert.equal(cleanUrl("https://example.com/x#:~:text=copied%20words"), "https://example.com/x");
  assert.equal(cleanUrl("https://example.com/x#access_token=abc"), "https://example.com/x");
});

test("개인 열쇠가 든 것 같은 주소는 publish: true 여도 올리지 않는다", async () => {
  for (const query of ["token=abc", "sk=abc", "access_token=abc", "authuser=me", "to=me@corp.com", "X-Amz-Signature=abc", "key=abc"]) {
    assert.deepEqual(await one({ publish: "true" }, { more: { url: `https://example.com/a?${query}` } }), [], query);
  }
  assert.deepEqual(await one({ publish: "true" }, { more: { url: "https://me:pw@example.com/a" } }), []);
  assert.equal((await one({ publish: "true" }, { more: { url: "https://example.com/a?id=3&page=2" } })).length, 1);
});

test("주소나 날짜가 잘못된 노트가 있어도 나머지는 올린다", async () => {
  const bad = [...["not a url", "javascript:alert(1)", "file:///C:/a.html", ""].map((url) => ({ url })), ...["", "2026-02-30", "2026-13-01"].map((saved, i) => ({ saved, url: `https://example.com/${i}` }))];
  const { items } = await build([...bad, {}].map((more) => ({ note: note(more), text: text({ publish: "true" }) })), [], OPEN);
  assert.deepEqual(items.map((item) => [item.url, item.date]), [["https://example.com/a", "2026-12-04"]]);
});

// ---------- 공개된 글인지 ----------

test("로그인 없이 열리고 페이지 제목이 같은 글만 공개된 글로 본다", async () => {
  assert.equal(await isOpen(note({ title: "It’s already too late" }), page("<title>It&#8217;s already too late | blog</title>")), true);
  assert.equal(await isOpen(note(), page(`<title>blog</title><meta content="A Title" property="og:title">`)), true);
  assert.equal(await isOpen(note(), LOGIN), false);
  assert.equal(await isOpen(note(), page("<title>A Title</title>", { status: 404 })), false);
  assert.equal(await isOpen(note(), async () => { throw new Error("timeout"); }), false);
});

test("로그인 화면에 제목이 섞여 있어도 공개된 글로 보지 않는다", async () => {
  assert.equal(await isOpen(note(), page(`<title>Welcome</title><a href="/auth?next=%2Fa-title">A Title</a>`)), false);
  assert.equal(await isOpen(note(), page("<title>A Title - Log in</title>")), false);
  assert.equal(await isOpen(note(), page("<title>A Title</title>", { url: "https://login.other.com/a" })), false);
  assert.equal(await isOpen(note(), page("<title>A Title</title>", { url: "https://example.com/signin?next=/a" })), false);
  assert.equal(await isOpen(note(), page("<title>A Title</title>", { url: "https://www.example.com/a/" })), true);
});

test("링크를 받은 사람만 보라고 만든 문서는 올리지 않는다", async () => {
  assert.equal(await isOpen(note(), page(`<title>A Title</title><meta name="robots" content="noindex, nofollow">`)), false);
  assert.equal(await isOpen(note(), page("<title>A Title</title>", { headers: { "x-robots-tag": "noindex" } })), false);
  for (const url of ["https://docs.google.com/document/d/1", "https://team.notion.site/a", "https://chatgpt.com/share/1", "https://gist.github.com/a/1"]) assert.equal(await isOpen(note({ url }), OPEN), false, url);
});

test("집이나 회사 안의 주소는 요청해 보지도 않는다", async () => {
  for (const url of ["http://localhost:3000/a", "http://192.168.0.5/a", "http://wiki/a", "https://wiki.corp.internal/a", "https://example.com:8443/a", "https://me:pw@example.com/a", "http://[::1]/a"]) {
    let asked = false;
    assert.equal(await isOpen(note({ url }), async () => ((asked = true), OPEN())), false, url);
    assert.equal(asked, false, url);
  }
});

test("파일 이름에 덧붙인 말은 이미 올린 글이어도 올리지 않는다", async () => {
  const title = "A Title That Is Long Enough To Pass - 면담 준비용";
  const request = page("<title>A Title That Is Long Enough To Pass</title>");
  assert.deepEqual(await one({}, { more: { title }, request }), []);
  assert.deepEqual(await one({}, { more: { title }, request, published: LISTED }), []);
});

test("이미 올린 글은 다시 확인하지 않고, 노트에서 지운 글은 내린다", async () => {
  const published = [...LISTED, { url: "https://example.com/gone", title: "Gone" }];
  assert.deepEqual((await one({}, { published, request: page("", { status: 500 }) })).map((item) => item.url), ["https://example.com/a"]);
});

// ---------- publish 속성 ----------

test("publish: true 는 확인을 건너뛰고, title 은 요약 없이 올린다", async () => {
  assert.equal((await one({}, { request: LOGIN })).length, 0);
  assert.equal((await one({ publish: "true" }, { request: LOGIN })).length, 1);
  for (const head of ["publish: title\n", "Publish: Title\n", `"publish": "title"\n`]) assert.equal((await one({ head }))[0].summary, "", head);
});

test("publish 가 false 거나 모르는 값이면 어떻게 적었든 올리지 않고, 올린 글도 내린다", async () => {
  for (const publish of ["false", '"false"', "False", "no", "아니오", "", "truee", "false # 비공개"]) assert.deepEqual(await one({ publish }, { published: LISTED }), [], publish);
  for (const head of ["Publish: false\n", '"publish": false\n', "publish : false\n", " publish: false\n", "publish： false\n", "publish: true\npublish: false\n"]) assert.deepEqual(await one({ head }, { published: LISTED }), [], head);
  for (const change of [(t) => `\uFEFF${t}`, (t) => t.replace("---\n", "--- \n"), (t) => t.replace(/\n/g, "\r\n")]) {
    const { items } = await build([{ note: note(), text: change(text({ publish: "false" })) }], LISTED, OPEN);
    assert.deepEqual(items, []);
  }
});

test("본문에 적힌 publish 는 속성으로 보지 않는다", async () => {
  assert.deepEqual(await one({ memo: "publish: true\n\n---" }, { request: LOGIN }), []);
});

test("같은 글이 여럿이면 한 번만, 가장 엄격한 표시를 따른다", async () => {
  const pair = (a, b, url = "https://example.com/a") => build([{ note: note(), text: text({ publish: a }) }, { note: note({ url }), text: text({ publish: b }) }], LISTED, OPEN).then(({ items }) => items);
  assert.equal((await pair()).length, 1);
  assert.deepEqual([await pair("false"), await pair(undefined, "false"), await pair("true", "false", "http://www.example.com/a/?utm_source=x#top")], [[], [], []]);
  assert.equal((await pair("true", "title"))[0].summary, "");
});

// ---------- 목록 ----------

test("읽은 글 폴더 밖의 노트는 올리지 않는다", async () => {
  for (const file of ["일기/a.md", "a.md", "읽은 글 초안/a.md"]) assert.deepEqual(await one({ publish: "true" }, { more: { file } }), [], file);
});

test("목록이 갑자기 반 아래로 줄면 멈춘다", () => {
  assert.throws(() => checkShrink(20, 0));
  assert.throws(() => checkShrink(20, 9));
  assert.throws(() => checkShrink(1, 0));
  checkShrink(20, 10);
  checkShrink(3, 1);
  checkShrink(0, 0);
});
