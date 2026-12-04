// 노트의 머리말(tags, saved)로 README 의 그래프를 만든다.
//   node scripts/graph.mjs            README.md 와 assets/graph-*.svg 를 다시 쓴다
// 의존하는 패키지는 없다. 같은 노트에서는 언제 돌려도 같은 결과가 나온다 (오늘 날짜를 쓰지 않는다).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const START = "<!-- graph:start -->";
const END = "<!-- graph:end -->";
const SKIP_DIRS = new Set(["assets", "scripts", "node_modules"]); // 여기에 더해 "." 이나 "_" 로 시작하는 폴더는 보지 않는다
const DAY = 86400000;

// ---------- 노트 읽기 ----------

const unquote = (value) => value.trim().replace(/^(["'])(.*)\1$/, "$2").trim();

// 머리말에서 url, saved, tags 를 읽는다. 머리말이 없으면 null.
export function parseNote(text, file) {
  const lines = String(text).replace(/^﻿/, "").split(/\r?\n/);
  if (lines[0]?.trimEnd() !== "---") return null;
  const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === "---");
  if (end < 0) return null;
  const front = lines.slice(1, end);
  let url = "";
  let saved = "";
  const tags = [];
  for (let i = 0; i < front.length; i++) {
    const match = front[i].match(/^([A-Za-z_]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "url") url = unquote(value);
    else if (key === "saved" || key === "date") saved ||= unquote(value).slice(0, 10);
    else if (key === "tags" || key === "tag") {
      if (value.startsWith("[")) tags.push(...value.replace(/^\[|\]$/g, "").split(","));
      else if (value) tags.push(...value.split(","));
      else for (let j = i + 1; j < front.length && /^\s*-\s+/.test(front[j]); j++) tags.push(front[j].replace(/^\s*-\s+/, ""));
    }
  }
  const name = file.split(/[\\/]/).pop().replace(/\.md$/i, "");
  const dated = name.match(/^(\d{4}-\d{2}-\d{2})\s+(.*)$/);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(saved)) saved = dated?.[1] ?? "";
  const seen = new Set();
  const clean = tags
    .map((tag) => unquote(tag).replace(/^#/, ""))
    .filter((tag) => tag && !seen.has(tag.toLowerCase()) && seen.add(tag.toLowerCase()));
  if (!saved && clean.length === 0) return null; // 그래프에 올릴 것이 없는 노트
  return { file: file.split(sep).join("/"), title: (dated?.[2] ?? name).trim(), url: /^https?:\/\//i.test(url) ? url : "", saved, tags: clean };
}

export function collect(root = ROOT) {
  const notes = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!/^[._]/.test(entry.name) && !SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name));
      } else if (/\.md$/i.test(entry.name) && !(dir === root && /^readme\.md$/i.test(entry.name))) {
        const path = join(dir, entry.name);
        const note = parseNote(readFileSync(path, "utf8"), relative(root, path));
        if (note) notes.push(note);
      }
    }
  };
  walk(root);
  // 최근 것이 앞. 같은 날이면 이름순 (결과가 흔들리지 않게).
  return notes.sort((a, b) => b.saved.localeCompare(a.saved) || a.file.localeCompare(b.file));
}

// ---------- 그래프 만들기 ----------

const time = (date) => Date.parse(`${date}T00:00:00Z`);
const weekStart = (ms) => ms - (((new Date(ms).getUTCDay() + 6) % 7) * DAY); // 그 주의 월요일

// 읽은 때를 네 단계로 나눈다. 기준은 오늘이 아니라 가장 최근 노트다.
export function recency(saved, latest) {
  if (!saved) return 0;
  const weeks = (weekStart(time(latest)) - weekStart(time(saved))) / (7 * DAY);
  return weeks <= 0 ? 3 : weeks <= 4 ? 2 : weeks <= 12 ? 1 : 0;
}

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AREA = { width: 1200, height: 560, padX: 96, padY: 44 };

// 태그와 글을 점으로, 글에 붙은 태그를 선으로. 자리는 힘으로 밀고 당겨서 정한다 (씨앗이 이름이라 늘 같은 자리).
export function layout(notes) {
  const latest = notes.find((note) => note.saved)?.saved ?? "";
  const counts = new Map();
  for (const note of notes) for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  // 태그의 크기: 글 수의 제곱근에 비례 (넓이가 글 수를 따른다). 가장 큰 것도 20을 넘지 않는다.
  const most = Math.max(1, ...counts.values());
  const grow = Math.min(3.2, 15 / Math.sqrt(most));
  const tagNodes = [...counts].map(([name, count]) => ({ id: `tag:${name}`, kind: "tag", name, count, r: 5 + grow * Math.sqrt(count) }));
  const dot = notes.length > 120 ? 3 : notes.length > 40 ? 3.8 : 4.5; // 글이 많으면 점을 줄인다
  const noteNodes = notes.map((note) => ({ id: `note:${note.file}`, kind: "note", name: note.title, count: note.tags.length, r: dot, level: recency(note.saved, latest), saved: note.saved }));
  const nodes = [...tagNodes, ...noteNodes];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const links = notes.flatMap((note) => note.tags.map((tag) => ({ a: byId.get(`note:${note.file}`), b: byId.get(`tag:${tag}`) })));
  const degree = new Map();
  for (const { a, b } of links) for (const node of [a, b]) degree.set(node, (degree.get(node) ?? 0) + 1);

  const { width, height } = AREA;
  const dense = Math.max(0.4, Math.min(1.25, Math.sqrt(48 / Math.max(1, nodes.length)))); // 많을수록 덜 민다
  for (const node of nodes) {
    const rnd = random(hash(node.id));
    const angle = rnd() * Math.PI * 2;
    const radius = Math.sqrt(rnd()) * height * 0.36;
    node.x = width / 2 + Math.cos(angle) * radius * 1.5;
    node.y = height / 2 + Math.sin(angle) * radius;
    node.vx = node.vy = 0;
  }
  const STEPS = 320;
  for (let step = 0; step < STEPS; step++) {
    const alpha = 1 - step / STEPS;
    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i];
      const charge = (p.kind === "tag" ? 300 + p.r * 14 : 110) * dense;
      for (let j = i + 1; j < nodes.length; j++) {
        const q = nodes[j];
        let dx = q.x - p.x;
        let dy = q.y - p.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) (dx = ((i * 7 + j) % 5) - 2 || 1), (dy = ((i + j * 3) % 5) - 2 || 1), (d2 = dx * dx + dy * dy);
        const other = (q.kind === "tag" ? 300 + q.r * 14 : 110) * dense;
        const push = (alpha * Math.sqrt(charge * other)) / d2;
        p.vx -= dx * push;
        p.vy -= dy * push;
        q.vx += dx * push;
        q.vy += dy * push;
      }
    }
    for (const { a, b } of links) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const want = 38 * dense + b.r + 10;
      const pull = ((d - want) / d) * alpha * 0.55;
      const share = degree.get(a) / (degree.get(a) + degree.get(b)); // 선이 많은 쪽이 덜 움직인다
      a.vx += dx * pull * (1 - share);
      a.vy += dy * pull * (1 - share);
      b.vx -= dx * pull * share;
      b.vy -= dy * pull * share;
    }
    for (const node of nodes) {
      node.vx += (width / 2 - node.x) * 0.012 * alpha;
      node.vy += (height / 2 - node.y) * 0.03 * alpha; // 가로로 긴 그림이라 세로로 더 모은다
      node.vx *= 0.6;
      node.vy *= 0.6;
      node.x += node.vx;
      node.y += node.vy;
    }
  }

  // 그림 안에 맞춘다. 점이 몇 개뿐이어도 화면 가득 늘리지는 않는다.
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cap = nodes.length < 20 ? 2.2 : 1.5;
  let sx = Math.min(cap, (width - 2 * AREA.padX) / Math.max(1, maxX - minX));
  let sy = Math.min(cap, (height - 2 * AREA.padY) / Math.max(1, maxY - minY));
  sx = Math.min(sx, sy * 1.5);
  sy = Math.min(sy, sx * 1.5);
  for (const node of nodes) {
    node.x = width / 2 + (node.x - (minX + maxX) / 2) * sx;
    node.y = height / 2 + (node.y - (minY + maxY) / 2) * sy;
  }
  // 겹친 점을 떼어 놓는다.
  for (let pass = 0; pass < 40; pass++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const p = nodes[i];
        const q = nodes[j];
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const gap = p.r + q.r + 3;
        if (d >= gap) continue;
        const move = (gap - d) / 2 / d;
        p.x -= dx * move;
        p.y -= dy * move;
        q.x += dx * move;
        q.y += dy * move;
      }
    }
  }
  for (const node of nodes) {
    node.x = Math.max(node.r + 4, Math.min(width - node.r - 4, node.x));
    node.y = Math.max(node.r + 4, Math.min(height - node.r - 4, node.y));
  }
  return { nodes, links, latest, tagCount: tagNodes.length, noteCount: noteNodes.length };
}

// ---------- 이름표 ----------

// 글자 폭을 어림한다: 한글·한자는 넓고, 영문·숫자는 좁다.
const textWidth = (text, size) => [...text].reduce((sum, ch) => sum + (/[ᄀ-￿]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? 0.68 : /[ilj.,:;'|! ]/.test(ch) ? 0.3 : 0.56), 0) * size;
const shorten = (text, max) => ([...text].length > max ? `${[...text].slice(0, max - 1).join("").trimEnd()}…` : text);

// 이름표를 겹치지 않게 놓는다. 많이 쓰인 태그가 먼저 자리를 잡고, 자리가 없으면 그 이름표는 뺀다.
export function placeLabels({ nodes }) {
  // 피하는 것은 다른 이름표와 다른 태그의 동그라미다. 글의 점과 선 위에는 놓아도 된다 (이름표에 바탕색 테두리가 있다).
  const boxes = nodes.filter((n) => n.kind === "tag").map((n) => ({ x0: n.x - n.r + 2, x1: n.x + n.r - 2, y0: n.y - n.r + 2, y1: n.y + n.r - 2, owner: n }));
  const labels = [];
  const hits = (box, owner) => boxes.some((b) => b.owner !== owner && box.x0 < b.x1 && box.x1 > b.x0 && box.y0 < b.y1 && box.y1 > b.y0);
  const tags = nodes.filter((n) => n.kind === "tag").sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const allNotes = nodes.filter((n) => n.kind === "note");
  const recent = allNotes.length <= 12 ? allNotes.slice(0, 6) : []; // 글이 적을 때만, 최근 몇 개에 제목을 붙인다
  const wanted = [
    ...tags.map((node) => ({ node, text: shorten(node.name, 26), size: node.count >= 3 ? 14 : 12.5, kind: "tag" })),
    ...recent.map((node) => ({ node, text: shorten(node.name, 22), size: 11, kind: "note" })),
  ];
  for (const { node, text, size, kind } of wanted) {
    const w = textWidth(text, size);
    const h = size * 1.25;
    const gap = node.r + 5;
    const inside = { x: node.x, y: node.y + h * 0.3, anchor: "middle" };
    const fits = kind === "tag" && w <= node.r * 2 - 6; // 이름이 동그라미 안에 다 들어가는가
    const slant = gap * 0.75;
    const spots = [
      ...(fits ? [inside] : []),
      { x: node.x, y: node.y + gap + h * 0.75, anchor: "middle" },
      { x: node.x, y: node.y - gap - h * 0.2, anchor: "middle" },
      { x: node.x + gap, y: node.y + h * 0.3, anchor: "start" },
      { x: node.x - gap, y: node.y + h * 0.3, anchor: "end" },
      { x: node.x + slant, y: node.y + slant + h * 0.6, anchor: "start" },
      { x: node.x - slant, y: node.y + slant + h * 0.6, anchor: "end" },
      { x: node.x + slant, y: node.y - slant, anchor: "start" },
      { x: node.x - slant, y: node.y - slant, anchor: "end" },
      // 둘레가 붐벼도 많이 쓴 태그의 이름은 빠지지 않게, 마지막에는 동그라미 위에 적는다.
      ...(kind === "tag" && !fits && node.r >= 9 ? [inside] : []),
    ];
    for (const spot of spots) {
      const x0 = spot.anchor === "middle" ? spot.x - w / 2 : spot.anchor === "start" ? spot.x : spot.x - w;
      const box = { x0: x0 - 2, x1: x0 + w + 2, y0: spot.y - h * 0.8, y1: spot.y + h * 0.25, owner: node };
      if (box.x0 < 2 || box.x1 > AREA.width - 2 || box.y0 < 2 || box.y1 > AREA.height - 2 || hits(box, node)) continue;
      boxes.push(box);
      labels.push({ ...spot, text, size, kind });
      break;
    }
  }
  return labels;
}

// ---------- 그리기 ----------

// 읽은 때의 색: 한 색의 네 단계 (오래된 것 → 최근). 밝은 바탕과 어두운 바탕에서 따로 골랐다.
const THEMES = {
  light: { surface: "#ffffff", text: "#1f2328", muted: "#656d76", line: "#8c959f", ring: "#57606a", ramp: ["#84b9f3", "#519ced", "#257de0", "#0f4a96"] },
  dark: { surface: "#0d1117", text: "#e6edf3", muted: "#8b949e", line: "#6e7681", ring: "#9ea7b3", ramp: ["#1757ac", "#338ced", "#6aabf1", "#b6d5f8"] },
};
const LEVELS = ["그 전", "석 달 안", "한 달 안", "이번 주"]; // recency() 의 0~3
const WEEKS = 26;
const xml = (text) => String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const n1 = (value) => Math.round(value * 10) / 10;

export function renderSvg(model, labels, notes, themeName) {
  const theme = THEMES[themeName];
  const { width } = AREA;
  const stripTop = AREA.height + 8;
  const total = stripTop + 132;
  const font = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans KR', 'Malgun Gothic', sans-serif`;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${total}" width="${width}" height="${total}" font-family="${font}" role="img" aria-label="${xml(`읽은 글 ${model.noteCount}개와 태그 ${model.tagCount}개의 그래프`)}">`);

  // 선 → 글 → 태그 → 이름표 순으로 쌓는다.
  const faint = n1(Math.max(0.1, Math.min(0.38, 0.38 * Math.sqrt(140 / Math.max(1, model.links.length))))); // 선이 많으면 흐리게
  out.push(`<g stroke="${theme.line}" stroke-opacity="${faint}" stroke-width="1">`);
  for (const { a, b } of model.links) out.push(`<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}"/>`);
  out.push("</g>");
  out.push(`<g stroke="${theme.surface}" stroke-width="${model.noteCount > 120 ? 1 : 2}">`);
  for (const node of model.nodes) if (node.kind === "note") out.push(`<circle cx="${n1(node.x)}" cy="${n1(node.y)}" r="${node.r}" fill="${theme.ramp[node.level]}"/>`);
  out.push("</g>");
  out.push(`<g fill="${theme.surface}" stroke="${theme.ring}" stroke-width="1.5">`);
  for (const node of model.nodes) if (node.kind === "tag") out.push(`<circle cx="${n1(node.x)}" cy="${n1(node.y)}" r="${n1(node.r)}"/>`);
  out.push("</g>");
  // 이름표 뒤에 바탕색 테두리를 둘러, 선 위에 놓여도 읽힌다.
  out.push(`<g stroke="${theme.surface}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">`);
  for (const label of labels) {
    const tag = label.kind === "tag";
    out.push(`<text x="${n1(label.x)}" y="${n1(label.y)}" text-anchor="${label.anchor}" font-size="${label.size}" fill="${tag ? theme.text : theme.muted}"${tag && label.size > 13 ? ' font-weight="600"' : ""}>${xml(label.text)}</text>`);
  }
  out.push("</g>");

  // 아래 띠: 한 주가 한 칸, 글 하나가 네모 하나. 색은 위 그림의 글 색과 같다.
  const left = 64;
  const right = width - 64;
  const base = stripTop + 84;
  const cell = (right - left) / WEEKS;
  const size = 10;
  const maxStack = 6;
  const lastWeek = model.latest ? weekStart(time(model.latest)) : 0;
  const columns = Array.from({ length: WEEKS }, () => []);
  let older = 0;
  for (const note of notes) {
    if (!note.saved) continue;
    const back = Math.round((lastWeek - weekStart(time(note.saved))) / (7 * DAY));
    if (back >= 0 && back < WEEKS) columns[WEEKS - 1 - back].push(recency(note.saved, model.latest));
    else older++;
  }
  out.push(`<line x1="${left}" y1="${base + 0.5}" x2="${right}" y2="${base + 0.5}" stroke="${theme.line}" stroke-opacity="0.45"/>`);
  // 한 주에 여섯 개를 넘게 읽은 주가 있으면, 네모 하나가 글 여러 개를 뜻하게 한다 (범례에 적는다).
  const unit = Math.max(1, Math.ceil(Math.max(...columns.map((levels) => levels.length)) / maxStack));
  columns.forEach((levels, index) => {
    const cx = left + cell * (index + 0.5);
    for (let row = 0; row < Math.ceil(levels.length / unit); row++) {
      out.push(`<rect x="${n1(cx - size / 2)}" y="${base - (row + 1) * (size + 2)}" width="${size}" height="${size}" rx="2.5" fill="${theme.ramp[levels[0]]}"/>`);
    }
    // 그 주에 1일이 들어 있으면 달 이름을 적는다.
    const monday = lastWeek - (WEEKS - 1 - index) * 7 * DAY;
    for (let day = 0; day < 7; day++) {
      const date = new Date(monday + day * DAY);
      if (date.getUTCDate() !== 1) continue;
      out.push(`<line x1="${n1(cx - cell / 2)}" y1="${base}" x2="${n1(cx - cell / 2)}" y2="${base + 5}" stroke="${theme.line}" stroke-opacity="0.6"/>`);
      out.push(`<text x="${n1(cx - cell / 2 + 4)}" y="${base + 17}" font-size="11" fill="${theme.muted}">${date.getUTCMonth() === 0 ? `${date.getUTCFullYear()}년 ` : ""}${date.getUTCMonth() + 1}월</text>`);
    }
  });
  // 범례: 점의 뜻과 색의 뜻.
  const legendY = base + 40;
  let x = left;
  const put = (drawMark, text, markWidth) => {
    out.push(drawMark(x));
    out.push(`<text x="${x + markWidth + 6}" y="${legendY + 4}" font-size="11.5" fill="${theme.muted}">${xml(text)}</text>`);
    x += markWidth + 6 + textWidth(text, 11.5) + 22;
  };
  put((at) => `<circle cx="${at + 7}" cy="${legendY}" r="6" fill="${theme.surface}" stroke="${theme.ring}" stroke-width="1.5"/>`, "태그 (클수록 글이 많다)", 14);
  put((at) => `<circle cx="${at + 5}" cy="${legendY}" r="4.5" fill="${theme.ramp[2]}"/>`, "글 (색은 읽은 때)", 10);
  [3, 2, 1, 0].forEach((level) => put((at) => `<rect x="${at}" y="${legendY - 5}" width="10" height="10" rx="2.5" fill="${theme.ramp[level]}"/>`, LEVELS[level], 10));
  const span = `최근 ${WEEKS}주${unit > 1 ? `, 네모 하나는 글 ${unit}개까지` : ""}${older ? ` (그 전에 읽은 글 ${older}개는 띠에 없다)` : ""}`;
  out.push(`<text x="${right}" y="${legendY + 4}" text-anchor="end" font-size="11.5" fill="${theme.muted}">${xml(span)}</text>`);
  out.push("</svg>");
  return out.join("\n") + "\n";
}

// ---------- README ----------

const md = (text) => String(text).replace(/\s+/g, " ").replace(/[\\`*_{}[\]<>()#+!|~]/g, "\\$&");
const pathLink = (file) => file.split("/").map((part) => encodeURIComponent(part).replace(/[()]/g, (ch) => `%${ch.charCodeAt(0).toString(16)}`)).join("/");
function safeUrl(url) {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) ? parsed.href.replace(/[()<>]/g, (ch) => `%${ch.charCodeAt(0).toString(16)}`) : "";
  } catch {
    return "";
  }
}

// files: 그림 파일 이름 { light, dark }.
export function renderSection(notes, model, files = { light: "graph-light.svg", dark: "graph-dark.svg" }) {
  const lines = [START, ""];
  if (notes.length === 0) {
    lines.push("아직 남긴 글이 없다.", "", END);
    return lines.join("\n");
  }
  const alt = `읽은 글 ${model.noteCount}개와 태그 ${model.tagCount}개를 이은 그래프`;
  lines.push(
    "<picture>",
    `  <source media="(prefers-color-scheme: dark)" srcset="assets/${files.dark}">`,
    `  <img src="assets/${files.light}" alt="${xml(alt)}" width="100%">`,
    "</picture>",
    "",
  );
  lines.push(`글 ${model.noteCount}개, 태그 ${model.tagCount}개. 마지막으로 남긴 날은 ${model.latest || "알 수 없음"}.`, "");

  const counts = new Map();
  for (const note of notes) for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const top = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 24);
  if (top.length > 0) lines.push("### 자주 나온 태그", "", top.map(([tag, count]) => `\`${tag.replace(/`/g, "")}\` ${count}`).join(" &nbsp; "), "");

  lines.push("### 최근 읽은 글", "", "| 날짜 | 글 | 태그 |", "| --- | --- | --- |");
  for (const note of notes.slice(0, 20)) {
    const source = safeUrl(note.url);
    const title = `[${md(note.title)}](${pathLink(note.file)})${source ? ` ([원문](${source}))` : ""}`;
    lines.push(`| ${note.saved || ""} | ${title} | ${note.tags.map((tag) => `\`${tag.replace(/[`|]/g, "")}\``).join(" ")} |`);
  }
  if (notes.length > 20) lines.push("", `그 밖에 ${notes.length - 20}개가 더 있다.`);
  lines.push("", END);
  return lines.join("\n");
}

// README 에서 표시 사이만 바꾼다. 표시가 없으면 끝에 붙인다. 나머지 글은 건드리지 않는다.
export function updateReadme(readme, section) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a >= 0 && b > a) return readme.slice(0, a) + section + readme.slice(b + END.length);
  return `${readme.replace(/\s*$/, "")}\n\n${section}\n`;
}

export function build(root = ROOT) {
  const notes = collect(root);
  const model = layout(notes);
  const labels = placeLabels(model);
  const light = renderSvg(model, labels, notes, "light");
  const dark = renderSvg(model, labels, notes, "dark");
  // 그림 파일 이름에 내용의 지문을 넣는다. GitHub 와 브라우저는 그림을 몇 분 동안 기억해서, 이름이 그대로면
  // 푸시한 직후에 옛 그림이 보인다. (주소 끝에 ?v=… 를 붙이는 것은 소용없다: GitHub 가 그림 주소로 넘길 때 떼어 버린다.)
  const named = (theme, text) => `graph-${theme}-${hash(text).toString(16).padStart(8, "0")}.svg`;
  const files = { light: named("light", light), dark: named("dark", dark) };
  return { notes, model, light, dark, files, section: renderSection(notes, model, files) };
}

// 그림 두 장과 README 를 쓴다. 이 스크립트가 만든 옛 그림(graph-light*.svg, graph-dark*.svg)은 지운다.
export function write(root = ROOT) {
  const result = build(root);
  const assets = join(root, "assets");
  mkdirSync(assets, { recursive: true });
  const readmePath = join(root, "README.md");
  const before = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  const writes = [
    [join(assets, result.files.light), result.light],
    [join(assets, result.files.dark), result.dark],
    [readmePath, updateReadme(before, result.section)],
  ];
  let changed = 0;
  for (const [path, text] of writes) {
    if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
    writeFileSync(path, text);
    changed++;
  }
  for (const name of readdirSync(assets)) {
    if (!/^graph-(light|dark)(-[0-9a-f]{8})?\.svg$/.test(name) || name === result.files.light || name === result.files.dark) continue;
    rmSync(join(assets, name));
    changed++;
  }
  return { ...result, changed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = write(ROOT);
  console.log(`graph: 글 ${result.model.noteCount}개, 태그 ${result.model.tagCount}개 — ${result.changed ? `파일 ${result.changed}개를 고쳤다` : "바뀐 것이 없다"}`);
}
