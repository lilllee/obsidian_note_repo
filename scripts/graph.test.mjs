// node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseNote, collect, recency, build, updateReadme } from "./graph.mjs";

const note = ({ url = "https://example.com/a", saved = "2026-12-04", tags = ["LLM"] } = {}) =>
  `---\nurl: "${url}"\nsaved: ${saved}\ntags:\n${tags.map((tag) => `  - ${tag}`).join("\n")}\n---\n## 한 줄\n글.\n`;

function vault(files) {
  const root = mkdtempSync(join(tmpdir(), "graph-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

test("머리말에서 주소, 날짜, 태그를 읽는다", () => {
  assert.deepEqual(parseNote(note({ tags: ["LLM", "AI-safety"] }), "읽은 글/2026-12-04 Hello.md"), {
    file: "읽은 글/2026-12-04 Hello.md",
    title: "Hello",
    url: "https://example.com/a",
    saved: "2026-12-04",
    tags: ["LLM", "AI-safety"],
  });
});

test("태그는 목록, 대괄호, 쉼표 어느 모양이든 읽고, 같은 것은 한 번만 센다", () => {
  const read = (line) => parseNote(`---\nsaved: 2026-12-01\n${line}\n---\n`, "a.md").tags;
  assert.deepEqual(read("tags: [LLM, RAG]"), ["LLM", "RAG"]);
  assert.deepEqual(read("tags: LLM, RAG"), ["LLM", "RAG"]);
  assert.deepEqual(read('tags:\n  - "#LLM"\n  - llm\n  - RAG'), ["LLM", "RAG"]);
  assert.deepEqual(read("Tags:\r\n  - LLM"), ["LLM"]);
});

test("머리말이 없거나 태그도 날짜도 없으면 그래프에 올리지 않는다", () => {
  assert.equal(parseNote("# 그냥 글\n", "a.md"), null);
  assert.equal(parseNote("---\ntitle: x\n---\n", "a.md"), null);
  assert.equal(parseNote("---\nsaved: 2026-12-01\n", "a.md"), null); // 닫히지 않은 머리말
});

test("날짜가 머리말에 없으면 파일 이름에서 읽고, http 가 아닌 주소는 버린다", () => {
  const parsed = parseNote("---\nurl: javascript:alert(1)\ntags: [x]\n---\n", "2026-11-30 제목.md");
  assert.equal(parsed.saved, "2026-11-30");
  assert.equal(parsed.url, "");
});

test("README, 점이나 밑줄로 시작하는 폴더, scripts 와 assets 는 보지 않는다", () => {
  const root = vault({
    "README.md": note(),
    "읽은 글/2026-12-04 A.md": note(),
    "_dualtr-test/2026-12-04 B.md": note(),
    ".obsidian/x.md": note(),
    "scripts/x.md": note(),
    "assets/x.md": note(),
  });
  assert.deepEqual(collect(root).map((n) => n.file), ["읽은 글/2026-12-04 A.md"]);
  rmSync(root, { recursive: true, force: true });
});

test("읽은 때는 가장 최근 노트를 기준으로 네 단계다", () => {
  assert.equal(recency("2026-12-04", "2026-12-04"), 3);
  assert.equal(recency("2026-11-30", "2026-12-04"), 3); // 같은 주 (월요일부터)
  assert.equal(recency("2026-11-20", "2026-12-04"), 2);
  assert.equal(recency("2026-10-01", "2026-12-04"), 1);
  assert.equal(recency("2026-06-01", "2026-12-04"), 0);
  assert.equal(recency("", "2026-12-04"), 0);
});

test("같은 노트에서는 언제 만들어도 같은 결과다", () => {
  const root = vault({ "읽은 글/2026-12-04 A.md": note({ tags: ["LLM", "RAG"] }), "읽은 글/2026-11-01 B.md": note({ saved: "2026-11-01", tags: ["LLM"] }) });
  const first = build(root);
  const second = build(root);
  assert.equal(first.light, second.light);
  assert.equal(first.dark, second.dark);
  assert.equal(first.section, second.section);
  assert.notEqual(first.light, first.dark);
  rmSync(root, { recursive: true, force: true });
});

test("제목과 태그에 든 특수 문자가 그림과 README 를 깨지 않는다", () => {
  const root = vault({
    "읽은 글/2026-12-04 a  b [x](y) & c.md": note({ tags: ["C&C", "a`b"], url: "https://example.com/a_(b)?q=<x>" }),
  });
  const { light, section } = build(root);
  assert.ok(!/<script|<img/i.test(light));
  assert.ok(light.includes("C&amp;C") && !light.includes("C&C<"), "그림 안의 글자는 XML 로 이스케이프한다");
  assert.ok(section.includes("a b \\[x\\]\\(y\\) & c"), section); // 제목은 글자 그대로 보인다
  assert.ok(section.includes("(%EC%9D%BD%EC%9D%80%20%EA%B8%80/2026-12-04%20a%20%20b%20%5Bx%5D%28y%29%20%26%20c.md)"), section); // 파일로 가는 링크
  assert.ok(section.includes("https://example.com/a_%28b%29?q=%3Cx%3E"), section);
  assert.ok(section.includes("`ab`") && !section.includes("a`b"));
  rmSync(root, { recursive: true, force: true });
});

test("README 는 표시 사이만 바뀌고, 표시가 없으면 끝에 붙는다", () => {
  const section = "<!-- graph:start -->\n새 내용\n<!-- graph:end -->";
  assert.equal(updateReadme("# 제목\n\n앞\n\n<!-- graph:start -->\n옛 내용\n<!-- graph:end -->\n\n뒤\n", section), `# 제목\n\n앞\n\n${section}\n\n뒤\n`);
  const appended = updateReadme("# 제목\n", section);
  assert.equal(appended, `# 제목\n\n${section}\n`);
  assert.equal(updateReadme(appended, section), appended); // 다시 해도 같다
});

test("노트가 없어도 만들어진다", () => {
  const root = vault({ "README.md": "# x\n" });
  const { section, light } = build(root);
  assert.ok(section.includes("아직 남긴 글이 없다."));
  assert.ok(light.startsWith("<svg"));
  rmSync(root, { recursive: true, force: true });
});
