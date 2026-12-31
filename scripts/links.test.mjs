// node --test scripts/links.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { linkRelated, stagedNotes } from "./links.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const note = (related, { heading = "관련 글", original = "본문" } = {}) => `---\nurl: "https://example.com/a"\nsaved: 2026-12-31\n---\n## 한 줄\n\n요약이다.\n\n## ${heading}\n\n${related}\n\n## 원문\n\n${original}\n`;
const all = () => true;

test("관련 글의 [[이름]] 을 GitHub 에서도 눌리는 링크로 바꾼다", () => {
  assert.equal(linkRelated(note("- [[2026-12-09 Projections]] (Code-Review, AI-Agents)"), all), note("- [2026-12-09 Projections](2026-12-09%20Projections.md) (Code-Review, AI-Agents)"));
  assert.equal(linkRelated(note("- [[A]] (X)", { heading: "Related" }), all), note("- [A](A.md) (X)", { heading: "Related" }));
});

test("이름에 든 특수한 글자가 링크를 깨지 않는다", () => {
  assert.equal(linkRelated(note("- [[It’s (not) a_b 🌅]] (X)"), all), note("- [It’s \\(not\\) a\\_b 🌅](It%E2%80%99s%20%28not%29%20a_b%20%F0%9F%8C%85.md) (X)"));
});

test("관련 글 밖은 건드리지 않는다: 메모, 원문", () => {
  const memo = "---\nurl: \"https://example.com/a\"\n---\n## 내 메모\n\n- [[A]] (X)\n\n## 원문\n\n## 관련 글\n\n- [[A]] (X)\n";
  assert.equal(linkRelated(memo, all), memo);
  const text = note("- [[A]] (X)", { original: "- [[A]] (X)" });
  assert.equal(linkRelated(text, all), note("- [A](A.md) (X)", { original: "- [[A]] (X)" }));
});

test("없는 노트, 별명, 소제목 링크는 그대로 둔다", () => {
  for (const line of ["- [[A]] (X)"]) assert.equal(linkRelated(note(line), () => false), note(line));
  for (const line of ["- [[A|별명]] (X)", "- [[A#절]] (X)", "- ![[A]]"]) assert.equal(linkRelated(note(line), all), note(line));
});

test("직접 덧붙인 줄은 남고, 그 안의 링크도 눌린다", () => {
  assert.equal(linkRelated(note("- [[A]] (X)\n\n[[B]] 와 같이 볼 것"), all), note("- [A](A.md) (X)\n\n[B](B.md) 와 같이 볼 것"));
});

test("같은 글을 다시 남겨 새 링크와 옛 링크가 겹치면 하나만 남긴다. 다른 글의 링크는 지우지 않는다", () => {
  const again = note("- [[A]] (X, Y)\n- [[B]] (X)\n\n- [A](A.md) (X)\n- [C](C.md) (X)");
  assert.equal(linkRelated(again, all), note("- [A](A.md) (X, Y)\n- [B](B.md) (X)\n\n- [C](C.md) (X)"));
});

test("두 번 돌려도 같고, 줄 끝(CRLF)과 BOM 을 지킨다", () => {
  const once = linkRelated(note("- [[A]] (X)\n- [[B]] (X)"), all);
  assert.equal(linkRelated(once, all), once);
  const crlf = `\uFEFF${note("- [[A]] (X)").replace(/\n/g, "\r\n")}`;
  assert.equal(linkRelated(crlf, all), `\uFEFF${note("- [A](A.md) (X)").replace(/\n/g, "\r\n")}`);
});

test("올린 노트만 고른다: 새 글, 고친 글, 이름을 바꾼 글. 지운 글과 올린 뒤 더 고친 글은 뺀다", () => {
  const status = ["A  읽은 글/새.md", "M  읽은 글/고친.md", "R  읽은 글/새 이름.md", "읽은 글/M  옛 이름.md", "MM 읽은 글/일부만.md", "AM 읽은 글/더 쓴.md", " M 읽은 글/안 올린.md", "D  읽은 글/지운.md", "?? 읽은 글/모르는.md", "A  읽은 글/그림.png", ""].join("\0");
  assert.deepEqual(stagedNotes(status), ["읽은 글/새.md", "읽은 글/고친.md", "읽은 글/새 이름.md"]);
  assert.deepEqual(stagedNotes(""), []);
});

test("커밋할 때: 올린 노트만 바꿔 함께 커밋하고, 일부만 올린 노트는 건드리지 않는다", () => {
  const root = mkdtempSync(join(tmpdir(), "links-"));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const path = (name) => join(root, "읽은 글", `${name}.md`);
  try {
    git("init", "-q");
    for (const [key, value] of [["user.name", "t"], ["user.email", "t@example.com"], ["core.autocrlf", "false"], ["core.hooksPath", ".githooks"]]) git("config", key, value);
    cpSync(HERE, join(root, "scripts"), { recursive: true });
    cpSync(join(HERE, "..", ".githooks"), join(root, ".githooks"), { recursive: true });
    mkdirSync(join(root, "읽은 글"));
    for (const name of ["A", "올린 글", "일부만", "안 올린 글"]) writeFileSync(path(name), note(name === "A" ? "" : "- [[A]] (X)"));
    git("add", "읽은 글/A.md", "읽은 글/올린 글.md", "읽은 글/일부만.md");
    writeFileSync(path("일부만"), `${note("- [[A]] (X)")}쓰는 중\n`);
    git("commit", "-q", "-m", "x");
    assert.equal(git("show", "HEAD:읽은 글/올린 글.md"), note("- [A](A.md) (X)"));
    assert.equal(readFileSync(path("올린 글"), "utf8"), note("- [A](A.md) (X)"));
    assert.equal(git("show", "HEAD:읽은 글/일부만.md"), note("- [[A]] (X)"));
    assert.equal(readFileSync(path("일부만"), "utf8"), `${note("- [[A]] (X)")}쓰는 중\n`);
    assert.equal(readFileSync(path("안 올린 글"), "utf8"), note("- [[A]] (X)"));
    assert.match(git("show", "HEAD:README.md"), /글 4개/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
