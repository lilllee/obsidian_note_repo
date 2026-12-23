// node --test scripts/readme.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseNote, collect, renderSection, updateReadme, write } from "./readme.mjs";

const note = ({ url = "https://example.com/a", saved = "2026-12-04", summary = "요약이다.", heading = "한 줄" } = {}) =>
  [
    "---",
    ...(url ? [`url: "${url}"`] : []),
    ...(saved ? [`saved: ${saved}`] : []),
    "tags:",
    "  - LLM",
    "---",
    "## 내 메모",
    "",
    "메모다.",
    "",
    ...(summary ? [`## ${heading}`, "", summary, ""] : []),
    "## 인사이트",
    "",
    "- 인사이트다.",
    "",
    "## 원문",
    "",
    "원문이다.",
    "",
  ].join("\n");

function vault(files) {
  const root = mkdtempSync(join(tmpdir(), "readme-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const drop = (root) => rmSync(root, { recursive: true, force: true });
const day = (n) => String(n).padStart(2, "0");

test("머리말에서 주소와 날짜를, 본문에서 한 줄 요약을 읽는다", () => {
  assert.deepEqual(parseNote(note({ url: "https://www.example.com/a" }), "읽은 글/2026-12-04 Hello.md"), {
    file: "읽은 글/2026-12-04 Hello.md",
    title: "Hello",
    url: "https://www.example.com/a",
    saved: "2026-12-04",
    source: "example.com",
    summary: "요약이다.",
  });
  assert.equal(parseNote(note({ heading: "In one line", summary: "One line." }), "a.md").summary, "One line.");
  assert.equal(parseNote(note({ summary: "" }), "a.md").summary, "");
  assert.equal(parseNote(note({ summary: "첫 줄\n둘째 줄" }).replaceAll("\n", "\r\n"), "a.md").summary, "첫 줄 둘째 줄");
});

test("GeekNews 글은 제목 끝의 사이트 이름을 떼고 출처에 적는다", () => {
  const geek = parseNote(note({ url: "https://news.hada.io/topic?id=1" }), "2026-12-04 제목 GeekNews.md");
  assert.equal(geek.title, "제목");
  assert.equal(geek.source, "GeekNews");
  assert.equal(parseNote(note(), "2026-12-04 제목 GeekNews.md").title, "제목 GeekNews");
});

test("머리말이 없거나, 닫히지 않았거나, 날짜와 주소가 모두 없으면 읽은 글이 아니다", () => {
  assert.equal(parseNote("# 그냥 글\n", "a.md"), null);
  assert.equal(parseNote("---\nsaved: 2026-12-01\n", "a.md"), null);
  assert.equal(parseNote("---\ntitle: x\n---\n", "a.md"), null);
  const named = parseNote("---\nurl: javascript:alert(1)\n---\n", "2026-11-30 제목.md");
  assert.equal(named.saved, "2026-11-30");
  assert.equal(named.url, "");
  assert.equal(named.source, "");
});

test("요약의 꾸밈과 확장이 붙인 백슬래시는 보이지 않는다", () => {
  const { summary } = parseNote(note({ summary: "**굵게** \\$20 \\<div [글](https://x.y) `code`" }), "a.md");
  assert.equal(summary, "굵게 $20 <div 글 code");
  const read = (text) => parseNote(note({ summary: text }), "a.md").summary;
  assert.equal(read("2**10 은 1024, src/**/*.ts"), "2**10 은 1024, src/**/*.ts"); // 짝이 없는 별표는 글자다
  assert.equal(read("[**굵게** a\\_b](https://x.y)"), "굵게 a_b"); // 링크 이름 안의 꾸밈도 뗀다
});

test("최근 글은 제목, 요약, 날짜와 출처를 한 줄에 적는다", () => {
  const make = (options) => renderSection([parseNote(note({ saved: "2026-12-23", ...options }), "2026-12-23 A.md")]);
  assert.ok(make().includes("\n**[A](2026-12-23%20A.md)**<br>요약이다.<br><sub>12.23 · [example.com](https://example.com/a)</sub>\n"), make());
  assert.ok(make({ summary: "" }).includes("**[A](2026-12-23%20A.md)**<br><sub>12.23 · "));
  assert.ok(make({ url: "" }).includes("<br><sub>12.23</sub>\n"));
});

test("최근 7개 밖의 글은 달별로 접고, 날짜 없는 글은 맨 아래에 접는다", () => {
  const files = { "읽은 글/날짜 없음.md": note({ saved: "" }) };
  for (let n = 1; n <= 8; n++) files[`읽은 글/2026-12-${day(n)} D${n}.md`] = note({ saved: `2026-12-${day(n)}` });
  for (let n = 1; n <= 2; n++) files[`읽은 글/2026-11-${day(n)} N${n}.md`] = note({ saved: `2026-11-${day(n)}` });
  const root = vault(files);
  const notes = collect(root);
  const section = renderSection(notes);
  assert.deepEqual([...section.matchAll(/<summary>(.*)<\/summary>/g)].map((m) => m[1]), [
    "2026년 12월에 읽은 나머지 1개",
    "2026년 11월에 읽은 글 2개",
    "날짜 없이 남긴 글 1개",
  ]);
  assert.ok(section.includes("글 11개 · 마지막 2026-12-08"));
  assert.ok(section.includes("\n- [D1](%EC%9D%BD%EC%9D%80%20%EA%B8%80/2026-12-01%20D1.md) <sub>12.01</sub>\n"), section);
  assert.ok(section.indexOf("[D8]") < section.indexOf("[D2]") && section.indexOf("[D2]") < section.indexOf("<details>"));
  assert.ok(!renderSection(notes.slice(0, 7)).includes("<details>"));
  drop(root);
});

test("제목과 요약에 든 특수 문자가 README 를 깨지 않는다", () => {
  const parsed = parseNote(note({ url: "https://example.com/a_(b)?q=<x>", summary: "- <b>x</b> 1" }), "읽은 글/2026-12-04 a  b [x](y) & c.md");
  const section = renderSection([parsed]);
  assert.ok(section.includes("**[a b \\[x\\]\\(y\\) & c]("), section);
  assert.ok(section.includes("(%EC%9D%BD%EC%9D%80%20%EA%B8%80/2026-12-04%20a%20%20b%20%5Bx%5D%28y%29%20%26%20c.md)"), section);
  assert.ok(section.includes("https://example.com/a_%28b%29?q=%3Cx%3E"), section);
  assert.ok(section.includes("<br>- \\<b\\>x\\</b\\> 1<br>"), section); // 줄 첫머리가 아니므로 목록이 되지 않는다
});

test("그래프와 태그는 README 에 넣지 않는다", () => {
  const section = renderSection([parseNote(note(), "2026-12-04 A.md")]);
  assert.ok(!/<picture|<img|LLM/.test(section), section);
});

test("README 는 표시 사이만 바뀌고, 표시가 없으면 끝에 붙는다", () => {
  const section = "<!-- notes:start -->\n새 내용\n<!-- notes:end -->";
  assert.equal(updateReadme("# 제목\n\n앞\n\n<!-- notes:start -->\n옛 내용\n<!-- notes:end -->\n\n뒤\n", section), `# 제목\n\n앞\n\n${section}\n\n뒤\n`);
  const appended = updateReadme("# 제목\n", section);
  assert.equal(appended, `# 제목\n\n${section}\n`);
  assert.equal(updateReadme(appended, section), appended); // 다시 해도 같다
});

test("README, 점이나 밑줄로 시작하는 폴더, scripts, assets, docs 는 보지 않는다", () => {
  const root = vault({
    "README.md": note(),
    "읽은 글/2026-12-04 A.md": note(),
    "_dualtr-test/2026-12-04 B.md": note(),
    ".obsidian/x.md": note(),
    "scripts/x.md": note(),
    "assets/x.md": note(),
    "docs/x.md": note(),
  });
  assert.deepEqual(collect(root).map((n) => n.file), ["읽은 글/2026-12-04 A.md"]);
  drop(root);
});

test("두 번 돌리면 두 번째에는 바뀌는 것이 없다", () => {
  const root = vault({ "README.md": "# x\n", "읽은 글/2026-12-04 A.md": note(), "읽은 글/2026-12-04 가.md": note() });
  assert.equal(write(root).changed, true);
  const once = readFileSync(join(root, "README.md"), "utf8");
  assert.equal(write(root).changed, false);
  assert.equal(readFileSync(join(root, "README.md"), "utf8"), once);
  drop(root);
});

test("노트가 없어도 만들어진다", () => {
  assert.ok(renderSection([]).includes("아직 남긴 글이 없다."));
});

// 훅은 실패해도 조용하다: README 가 커밋에서 빠져도 알 수 없으므로 진짜 저장소로 확인한다.
test("커밋하면 README 가 그 커밋에 함께 들어간다", () => {
  const here = (path) => readFileSync(join(fileURLToPath(import.meta.url), "..", "..", path), "utf8");
  const root = vault({
    "README.md": "# x\n",
    ".gitattributes": here(".gitattributes"),
    ".githooks/pre-commit": here(".githooks/pre-commit"),
    "scripts/readme.mjs": here("scripts/readme.mjs"),
  });
  chmodSync(join(root, ".githooks", "pre-commit"), 0o755);
  // 커밋하는 중에 이 테스트를 돌려도 바깥 저장소를 건드리지 않게 GIT_ 변수를 뺀다.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-q", "-m", "first");
  git("config", "core.hooksPath", ".githooks");
  mkdirSync(join(root, "읽은 글"));
  writeFileSync(join(root, "읽은 글", "2026-12-04 새 글.md"), note());
  git("add", "--", "읽은 글");
  git("commit", "-q", "-m", "second");
  assert.ok(git("show", "HEAD:README.md").includes("[새 글]"));
  assert.equal(git("status", "--porcelain", "--", "README.md"), "");
  drop(root);
});
