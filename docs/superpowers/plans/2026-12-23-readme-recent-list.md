# README 최근 글 목록 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 커밋할 때 README에 최근 글 7개의 제목과 한 줄 요약이 저절로 적히게 하고, 그래프와 태그는 뺀다.

**Architecture:** `scripts/readme.mjs`가 노트의 머리말과 `## 한 줄` 절을 읽어 README의 표시 사이를 다시 쓴다. 커밋 훅이 이 스크립트를 돌리고 `README.md`를 커밋에 올린다. `scripts/graph.mjs`에서 읽기와 표시 바꾸기만 가져오고 그리는 코드는 버린다.

**Tech Stack:** Node.js 내장 모듈, `node --test`, sh 훅

**Spec:** `docs/superpowers/specs/2026-12-23-readme-recent-list-design.md`

## Global Constraints

- 의존하는 패키지는 없다. 같은 노트에서는 언제 돌려도 같은 결과가 나온다 (오늘 날짜를 쓰지 않는다).
- README에 그래프나 태그를 넣지 않는다. 노트 파일은 고치지 않는다.
- node가 없거나 스크립트가 실패해도 커밋은 막지 않는다.
- `http(s)`가 아닌 주소는 링크로 만들지 않는다.
- 주석과 테스트 이름은 지금처럼 한국어로 쓴다.

## Review Focus

- 요약이 `- `, `1. `, `---`로 시작한다 → 목록이나 제목이 되지 않고 글자 그대로 보인다. (Task 1 "특수 문자")
- 요약에 확장이 붙인 백슬래시(`\$20`, `\<div`)나 `**굵게**`가 있다 → 백슬래시와 별표가 보이지 않는다. (Task 1 "요약의 꾸밈")
- 날짜가 없는 노트가 있다 → 사라지지 않고 맨 아래 "날짜 없이 남긴 글"에 접힌다. (Task 1 "달별 접기")
- 노트가 7개 이하다 → 빈 접기가 생기지 않는다. (Task 1 "달별 접기")
- `assets`가 없는 저장소에서 커밋한다 → README가 그 커밋에 들어간다. (Task 2 훅 테스트)

---

### Task 1: `scripts/readme.mjs`

**Files:**
- Create: `scripts/readme.mjs`, `scripts/readme.test.mjs`
- Delete: `scripts/graph.mjs`, `scripts/graph.test.mjs`

**Interfaces:**
- Produces:
  - `parseNote(text: string, file: string): { file, title, url, saved, source, summary } | null` (모두 문자열, 없으면 `""`)
  - `collect(root?: string): Note[]` 최근 날짜가 앞, 같은 날이면 `localeCompare(…, "ko")` 이름순, 날짜 없는 것은 맨 뒤
  - `renderSection(notes: Note[]): string` 표시까지 포함한다
  - `updateReadme(readme: string, section: string): string`
  - `write(root?: string): { notes: Note[], changed: boolean }`
  - 표시: `<!-- notes:start -->`, `<!-- notes:end -->`

- [ ] **Step 1: 실패하는 테스트를 쓴다** (`scripts/readme.test.mjs`. `vault()` 도우미와 README·폴더 테스트는 `graph.test.mjs`에서 옮긴다)

노트 도우미: `note({ url, saved, summary, heading = "한 줄" })`가 머리말, `## 내 메모`, `## {heading}`, `## 인사이트`, `## 원문`을 만든다.

| 테스트 | 확인하는 것 |
| --- | --- |
| 머리말과 한 줄을 읽는다 | `source` = `"example.com"` (`www.`는 뗀다), `summary` = 그 절의 글만. `In one line`도 읽는다. 절이 없으면 `""` |
| GeekNews | `https://news.hada.io/topic?id=1`, 파일 `2026-12-04 제목 GeekNews.md` → `title` `"제목"`, `source` `"GeekNews"`. 다른 사이트의 글이면 제목을 그대로 둔다 |
| 노트가 아닌 것 | 머리말이 없거나, 닫히지 않았거나, 날짜와 주소가 모두 없으면 `null`. 날짜는 파일 이름에서도 읽는다. `javascript:` 주소는 `url` `""` |
| 요약의 꾸밈 | `**굵게** \$20 \<div [글](https://x.y)` → `굵게 $20 <div 글` |
| 최근 글 | 글 하나가 `**[제목](링크)**<br>요약<br><sub>12.23 · [출처](주소)</sub>` 한 줄. 요약이 없으면 `**[제목](링크)**<br><sub>…</sub>`. 주소가 없으면 `<sub>12.23</sub>` |
| 달별 접기 | 12월 8개, 11월 2개, 날짜 없음 1개 → 최근 7개 뒤에 `2026년 12월에 읽은 나머지 1개`, `2026년 11월에 읽은 글 2개`, `날짜 없이 남긴 글 1개` 순서. 7개뿐이면 `<details>`가 없다 |
| 특수 문자 | 제목 `a  b [x](y) & c`, 요약 `- <b>x</b> 1`이 이스케이프되고 줄 첫머리에 오지 않는다. 주소의 괄호는 `%28`, `%29` |
| 그래프와 태그가 없다 | 태그 `LLM`이 있는 노트로 만든 글에 `<picture`, `LLM`이 없다 |
| 표시 사이만 바뀐다 | 옮긴 테스트. 두 번 해도 같다 |
| 보지 않는 폴더 | `README.md`, `_x`, `.obsidian`, `scripts`, `assets`, `docs` |
| 두 번 돌리기 | 두 번째 `write(root).changed === false` |
| 노트 0개 | `아직 남긴 글이 없다.` |

- [ ] **Step 2: 돌려서 실패를 본다**

Run: `node --test scripts/readme.test.mjs`
Expected: FAIL, `Cannot find module …readme.mjs`

- [ ] **Step 3: `scripts/readme.mjs`를 쓴다**

`RECENT = 7`. 섹션의 모양 (빈 줄까지 이대로):

```
<!-- notes:start -->

글 20개 · 마지막 2026-12-23

### 최근 글

**[제목](링크)**<br>요약<br><sub>12.23 · [GeekNews](주소)</sub>

<details>
<summary>2026년 12월에 읽은 나머지 13개</summary>

- [제목](링크) <sub>12.15</sub>

</details>

<!-- notes:end -->
```

글 하나를 한 줄에 쓰는 까닭: 요약이 줄 첫머리에 오면 `- `나 `---`가 목록이나 제목으로 읽힌다. 명령으로 돌리면 `readme: 글 20개 — README를 고쳤다` 또는 `… 바뀐 것이 없다`를 적는다.

- [ ] **Step 4: 돌려서 통과를 본다**

Run: `node --test scripts/readme.test.mjs`
Expected: 모두 PASS

- [ ] **Step 5: `graph.mjs`, `graph.test.mjs`를 지우고 커밋한다** (이 커밋에서는 옛 훅이 `graph.mjs`를 찾지 못해 "그대로 커밋합니다"라고 알린다)

### Task 2: 훅과 README에 잇기

**Files:**
- Modify: `.githooks/pre-commit`, `.gitattributes`, `README.md`, `scripts/readme.test.mjs`
- Delete: `assets/graph-dark-bd90845e.svg`, `assets/graph-light-875c4562.svg`

**Interfaces:**
- Consumes: `node scripts/readme.mjs`, 표시 `<!-- notes:start -->` / `<!-- notes:end -->`

- [ ] **Step 1: 실패하는 테스트를 쓴다**: "커밋하면 README가 그 커밋에 함께 들어간다". 임시 저장소에 `scripts/readme.mjs`와 `.githooks/pre-commit`을 복사하고 `core.hooksPath`를 `.githooks`로 둔다. `assets` 없이 노트 하나만 `git add` 해서 커밋한 뒤, `git show HEAD:README.md`에 노트 제목이 있고 `git status --porcelain -- README.md`가 비어 있는지 본다.

- [ ] **Step 2: 돌려서 실패를 본다**

Run: `node --test scripts/readme.test.mjs`
Expected: 새 테스트만 FAIL (옛 훅은 `graph.mjs`를 부른다)

- [ ] **Step 3: 훅을 고친다**: `node scripts/readme.mjs`를 부르고 `git add -- README.md`만 올린다. 알림의 앞머리는 `readme:`. node가 없거나 실패하면 지금처럼 알리고 `exit 0`.

- [ ] **Step 4: README와 `.gitattributes`를 고치고 옛 그림을 지운다**: README는 `# 읽은 글`, 표시 한 쌍, `---`, `<sub>[ai-dual-translate](https://github.com/lilllee/ai-dual-translate)의 "Obsidian에 남기기"로 쌓는다.</sub>`만 남기고 `node scripts/readme.mjs`를 돌린다. `.gitattributes`에서 svg 줄을 지운다.

- [ ] **Step 5: 돌려서 통과를 본다**

Run: `node --test scripts/readme.test.mjs && node scripts/readme.mjs`
Expected: 모두 PASS, `readme: 글 20개 — 바뀐 것이 없다`

- [ ] **Step 6: GitHub 모양으로 그려 시안 A와 견주고 커밋한다**
