// Generates every card in assets/ for the GitHub profile README.
// Run: node scripts/build.mjs   (GITHUB_TOKEN optional; falls back to data/snapshot.json)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, F, svgDoc, measure, esc, wrap, arrowNE, luminance, pad2 } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = (f, s) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); console.log('wrote', f, (s.length / 1024).toFixed(0) + 'KB'); };
const icons = JSON.parse(readFileSync(join(here, 'icons.json'), 'utf8'));

// ───────────────────────── config ─────────────────────────
const CFG = {
  user: 'Muhammad-Ayan-786',
  name: 'MOHD AYAN',
  role: 'FULL-STACK ENGINEER',
  status: 'OPEN TO REMOTE ROLES',
  layers: ['FRONTEND', 'BACKEND', 'GENERATIVE AI', 'DEVOPS', 'SYSTEM DESIGN'],
  ignoreLanguages: ['HTML'], // markup from builds/course files inflates byte counts
  stack: [
    { label: 'FRONTEND', items: ['javascript', 'typescript', 'react', 'redux', 'reactquery', 'reactrouter', 'tailwindcss', 'gsap', 'vite', 'html5', 'css'] },
    { label: 'BACKEND', items: ['nodedotjs', 'express', 'restapi', 'auth', 'jsonwebtokens', 'socketdotio', 'validation', 'payments'] },
    { label: 'DATABASE', items: ['mongodb', 'mongoose', 'aggregation', 'indexing', 'redis', 'caching'] },
    { label: 'GENERATIVE AI', items: ['langchain', 'langgraph', 'langsmith', 'modelcontextprotocol', 'agentic', 'rag', 'embeddings', 'vectordb', 'pinecone', 'cohere', 'groq', 'claude'] },
    { label: 'DEVOPS', note: 'NOW LEARNING', items: ['docker', 'dockercompose', 'nginx', 'yaml', 'aws', 'githubactions', 'cicd', 'linux', 'kubernetes'] },
    { label: 'TOOLING', items: ['git', 'github', 'vscode', 'postman', 'vercel', 'mongocompass', 'shopify'] },
  ],
  projects: [
    {
      slug: 'milo', title: 'MILO', kicker: 'AI · FULL-STACK', sub: 'multi-model AI chat',
      desc: 'A calm AI chat app. Secure sign-up, login and rotating sessions are live; multi-model chat with Cohere and Groq is next.',
      tech: ['NODE', 'EXPRESS', 'MONGODB', 'REACT'], state: 'building', accent: C.violet,
      href: 'https://github.com/Muhammad-Ayan-786/genai-project',
    },
    {
      slug: 'cartwright', title: 'CARTWRIGHT', kicker: 'MERN · E-COMMERCE', sub: 'catalog + seller dashboard',
      desc: 'A product catalog with seller accounts that create, edit and delete products, with image uploads through ImageKit.',
      tech: ['REACT', 'EXPRESS', 'MONGODB', 'IMAGEKIT'], state: 'live', accent: C.ember,
      href: 'https://cartwright-e-com.vercel.app',
    },
    {
      slug: 'nighat', title: "NIGHAT'S OUTLET", kicker: 'EDITORIAL · MOTION', sub: 'bridal couture & jewellery',
      desc: 'A concept showcase site told through scroll: GSAP ScrollTrigger, SplitText and Flip with Lenis smooth scrolling.',
      tech: ['REACT', 'TAILWIND V4', 'GSAP', 'LENIS'], state: 'live', accent: C.rose,
      href: 'https://nighat-outlet.vercel.app',
    },
    {
      slug: 'portfolio', title: 'PORTFOLIO', kicker: 'PERSONAL · 2026', sub: 'kinetic type & shaders',
      desc: 'My home on the web: kinetic typography, a custom GLSL shader in Three.js and smooth GSAP motion, in dark and light.',
      tech: ['REACT 19', 'THREE.JS', 'GSAP', 'TAILWIND'], state: 'live', accent: C.lime,
      href: 'https://mohd-ayan-dev.vercel.app',
    },
  ],
};

// ───────────────────────── data ─────────────────────────
const snap = JSON.parse(readFileSync(join(root, 'data/snapshot.json'), 'utf8'));
const TOKEN = process.env.GITHUB_TOKEN;
const gh = async (path) => {
  const r = await fetch(`https://api.github.com${path}`, {
    headers: { 'User-Agent': 'profile-cards', Accept: 'application/vnd.github+json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) },
  });
  if (!r.ok) throw new Error(`${path} → ${r.status}`);
  return r.json();
};

async function loadData() {
  const d = structuredClone(snap);
  const tryIt = async (label, fn) => { try { await fn(); } catch (e) { console.warn(`! ${label} fell back to snapshot: ${e.message}`); } };
  await tryIt('user', async () => {
    const u = await gh(`/users/${CFG.user}`);
    d.createdAt = u.created_at;
    d.publicRepos = u.public_repos;
  });
  await tryIt('repos', async () => {
    const repos = (await gh(`/users/${CFG.user}/repos?per_page=100&type=owner`)).filter((r) => !r.fork);
    const langs = {};
    for (const r of repos) {
      const l = await gh(`/repos/${CFG.user}/${r.name}/languages`);
      for (const [k, v] of Object.entries(l)) langs[k] = (langs[k] || 0) + v;
    }
    if (Object.keys(langs).length) d.languages = langs;
    const latest = repos.filter((r) => r.name !== CFG.user).sort((a, b) => (a.pushed_at < b.pushed_at ? 1 : -1))[0];
    if (latest) d.lastPush = { repo: latest.name, date: latest.pushed_at.slice(0, 10) };
  });
  await tryIt('commits', async () => {
    const s = await gh(`/search/commits?q=author:${CFG.user}&per_page=1`);
    d.commits = s.total_count;
  });
  await tryIt('contributions', async () => {
    const r = await fetch(`https://github.com/users/${CFG.user}/contributions`, { headers: { 'User-Agent': 'profile-cards' } });
    if (!r.ok) throw new Error(`calendar → ${r.status}`);
    const html = await r.text();
    const tips = {};
    for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips[m[1]] = m[2].trim();
    const cells = [];
    for (const m of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = m[0];
      const date = tag.match(/data-date="([\d-]+)"/)?.[1];
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      if (!date) continue;
      const t = tips[id] || '';
      const c = t.match(/^(\d+|No) contribution/);
      cells.push([date, c ? (c[1] === 'No' ? 0 : +c[1]) : 0]);
    }
    if (cells.length < 300) throw new Error('calendar parse failed');
    cells.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    d.days = { start: cells[0][0], counts: cells.map((c) => c[1]) };
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
    d.contribTotal = total ? +total[1].replace(/,/g, '') : cells.reduce((a, c) => a + c[1], 0);
  });
  d.capturedAt = new Date().toISOString();
  writeFileSync(join(root, 'data/snapshot.json'), JSON.stringify({ note: snap.note, ...d }, null, 2) + '\n');
  return d;
}

// ───────────────────────── cards ─────────────────────────
const W = 1000;
const easing = 'cubic-bezier(.7,0,.2,1)';

function hero() {
  const H = 440;
  const L = CFG.layers;
  const slot = 2.6, T = slot * L.length;
  const sz = Math.min(150, Math.floor(690 / Math.max(...L.map((w) => measure(w, 'display', 1, -0.02)))));
  const pIn = (0.35 / T) * 100, pHold = (slot / T) * 100 - pIn;
  const kf = `
@keyframes word{0%{transform:translateY(${sz * 1.15}px)}${pIn.toFixed(2)}%{transform:translateY(0)}${pHold.toFixed(2)}%{transform:translateY(0)}${(pHold + pIn).toFixed(2)}%,100%{transform:translateY(-${sz * 1.15}px)}}
@keyframes on{0%{opacity:0}${pIn.toFixed(2)}%{opacity:1}${pHold.toFixed(2)}%{opacity:1}${(pHold + pIn).toFixed(2)}%,100%{opacity:0}}
@keyframes drift1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-70px,-40px) scale(1.12)}}
@keyframes drift2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(60px,-30px) scale(.9)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes ring{0%{transform:scale(1);opacity:.8}100%{transform:scale(3.2);opacity:0}}
.w,.n,.a,.ad{animation-duration:${T}s;animation-iteration-count:infinite;animation-timing-function:${easing};animation-fill-mode:both}
.w,.n{animation-name:word}.a,.ad{animation-name:on;animation-timing-function:ease}
.b1{animation:drift1 14s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.b2{animation:drift2 11s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pd{animation:pulse 1.8s ease-in-out infinite}
.rg{animation:ring 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
.mono{font-family:${F.mono};font-size:11px;letter-spacing:2.4px;fill:${C.muted}}
.monob{font-family:${F['mono-bold']};font-size:11px;letter-spacing:2.4px;fill:${C.bone}}`;

  const words = L.map((w, i) => `<text class="w" style="animation-delay:${(i * slot).toFixed(2)}s" x="34" y="${132 + sz * 0.8}" font-family="${F.display}" font-size="${sz}" letter-spacing="${-sz * 0.02}" fill="${C.bone}">${esc(w)}</text>`).join('');
  const nums = L.map((_, i) => `<text class="n" style="animation-delay:${(i * slot).toFixed(2)}s" x="962" y="${132 + sz * 0.8}" text-anchor="end" font-family="${F.display}" font-size="${sz * 1.05}" fill="none" stroke="${C.violet}" stroke-width="1.4" letter-spacing="-2">${pad2(i + 1)}</text>`).join('');

  // bottom index row
  let x = 40; const row = [];
  L.forEach((w, i) => {
    const label = `${pad2(i + 1)} ${w}`;
    const tw = measure(label, 'mono', 10.5, 1.6);
    const d = `style="animation-delay:${(i * slot).toFixed(2)}s"`;
    row.push(`<circle cx="${x + 4}" cy="406" r="3.6" fill="none" stroke="${C.faint}"/><circle class="ad" ${d} cx="${x + 4}" cy="406" r="3.6" fill="${C.ember}"/>
<text x="${x + 14}" y="410" font-family="${F.mono}" font-size="10.5" letter-spacing="1.6" fill="${C.faint}">${esc(label)}</text>
<text class="a" ${d} x="${x + 14}" y="410" font-family="${F.mono}" font-size="10.5" letter-spacing="1.6" fill="${C.bone}">${esc(label)}</text>`);
    x += 14 + tw + 22;
  });

  const st = CFG.status, stW = measure(st, 'mono-bold', 10.5, 1.6) + 40;
  const tag1 = 'Expressive interfaces, robust APIs & ';
  const t1w = measure(tag1, 'body', 25);

  const body = `
<defs>
  <radialGradient id="gv"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".95"/><stop offset=".55" stop-color="${C.violetDeep}" stop-opacity=".28"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
  <radialGradient id="ge"><stop offset="0" stop-color="${C.ember}" stop-opacity=".85"/><stop offset=".5" stop-color="${C.ember}" stop-opacity=".22"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient>
  <clipPath id="wclip"><rect x="20" y="124" width="${W - 40}" height="${sz * 1.02}"/></clipPath>
  <linearGradient id="fadeL" x1="0" x2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".0"/></linearGradient>
</defs>
<circle class="b1" cx="790" cy="250" r="300" fill="url(#gv)"/>
<circle class="b2" cx="880" cy="330" r="190" fill="url(#ge)"/>
<g stroke="${C.line}"><line x1="0" y1="66" x2="${W}" y2="66"/><line x1="0" y1="382" x2="${W}" y2="382"/></g>

<text x="40" y="45" font-family="${F.display}" font-size="27" fill="${C.bone}">M<tspan font-family="${F['serif-italic']}" font-size="30" fill="${C.ember}" dx="0.5">a</tspan></text>
<text class="monob" x="${40 + measure('M', 'display', 27) + measure('a', 'serif-italic', 30) + 12}" y="43">${esc(CFG.name)}</text>
<text class="mono" x="${W / 2}" y="43" text-anchor="middle">${esc(CFG.role)}</text>
<text class="mono" x="${W - 40}" y="43" text-anchor="end">GITHUB ©${new Date().getFullYear()}</text>

<text class="mono" x="40" y="104">( FULL STACK, LAYER BY LAYER )</text>
<text x="${W - 40}" y="104" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2" fill="${C.ember}">/${pad2(L.length)}</text>
<g clip-path="url(#wclip)">${words}${nums}</g>

<text x="40" y="${132 + sz + 66}" font-family="${F.body}" font-size="25" fill="${C.bone}">${esc(tag1)}<tspan font-family="${F['serif-italic']}" font-size="31" fill="${C.ember}">AI-powered products.</tspan></text>

${row.join('\n')}
<g transform="translate(${W - 40 - stW} 392)">
  <rect width="${stW}" height="28" rx="14" fill="rgba(12,11,16,.55)" stroke="${C.line}"/>
  <circle class="rg" cx="16" cy="14" r="3.5" fill="${C.lime}"/><circle cx="16" cy="14" r="3.5" fill="${C.lime}"/>
  <text x="28" y="18" font-family="${F['mono-bold']}" font-size="10.5" letter-spacing="1.6" fill="${C.bone}">${esc(st)}</text>
</g>`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'mono', 'mono-bold', 'serif-italic', 'body'], css: kf, body, title: `${CFG.name}: ${CFG.role}` });
}

function sectionHead(num, label, title, right, y = 50) {
  return `<text x="40" y="${y}" font-family="${F.mono}" font-size="11" letter-spacing="2.4" fill="${C.ember}">${pad2(num)} / ${esc(label)}</text>
<text x="38" y="${y + 52}" font-family="${F.display}" font-size="52" letter-spacing="-1" fill="${C.bone}">${title}</text>
${right ? `<text x="${W - 40}" y="${y}" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2" fill="${C.muted}">${esc(right)}</text>` : ''}`;
}

function daysBetween(a, b) { return Math.floor((b - a) / 86400000); }
function ago(dateStr) {
  const d = daysBetween(new Date(dateStr + 'T00:00:00Z'), new Date());
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : `${Math.round(d / 30)} mo ago`;
}

function about(d) {
  const H = 548;
  const up = daysBetween(new Date(d.createdAt), new Date());
  const KX = 392, VX = 496, top = 140, LH = 29;
  const kv = [
    ['Role', [['Full-Stack Engineer · MERN + Generative AI']]],
    ['Base', [['Johannesburg, South Africa']]],
    ['School', [['Sheryians Coding School · Cohort 3.0']]],
    ['Track', [['Frontend · Backend · Generative AI']]],
    ['', [['DevOps '], ['now', C.amber], ['  ·  System Design '], ['next', C.violet]]],
    ['Stack', [['React · Node · Express · MongoDB · Redis · Docker']]],
    ['AI', [['LangChain · LangGraph · Agentic AI · RAG · MCP']]],
    ['Uptime', [[`${up} days on GitHub · ${d.commits.toLocaleString('en-US')} commits`]]],
    ['Repos', [[`${d.publicRepos} public · ${d.contribTotal} contributions / 12 mo`]]],
    ['Latest', [[`pushed to `], [d.lastPush.repo, C.bone, true], [` · ${ago(d.lastPush.date)}`]]],
  ];
  const lines = kv.map(([k, parts], i) => {
    const y = top + 52 + i * LH;
    const spans = parts.map(([t, col, bold]) => `<tspan fill="${col || 'rgba(241,236,226,.82)'}"${bold ? ` font-family="${F['mono-bold']}"` : ''}>${esc(t)}</tspan>`).join('');
    return `<g class="ln" style="animation-delay:${(0.25 + i * 0.09).toFixed(2)}s">
<text x="${KX}" y="${y}" font-family="${F['mono-bold']}" font-size="14" fill="${C.ember}">${esc(k)}</text>
${k ? `<text x="${KX + measure(k, 'mono-bold', 14) + 8}" y="${y}" font-family="${F.mono}" font-size="14" fill="${C.faint}">${'.'.repeat(Math.floor((VX - 10 - KX - measure(k, 'mono-bold', 14) - 8) / measure('.', 'mono', 14)))}</text>` : ''}
<text x="${VX}" y="${y}" font-family="${F.mono}" font-size="14" xml:space="preserve">${spans}</text></g>`;
  }).join('\n');
  const swY = top + 52 + kv.length * LH + 6;
  const sw = [C.ink3, C.violetDeep, C.violet, C.rose, C.ember, C.amber, C.lime, C.bone]
    .map((c, i) => `<rect x="${KX + i * 34}" y="${swY}" width="28" height="14" rx="3" fill="${c}"/>`).join('');
  const css = `
@keyframes ln{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes spin{to{transform:rotate(360deg)}}
.ln{animation:ln .5s ease-out both}
.cur{animation:blink 1.1s steps(1) infinite}
.fl{animation:float 6s ease-in-out infinite}
.sp{animation:spin 40s linear infinite;transform-box:fill-box;transform-origin:center}`;
  const tile = { x: 40, y: 96, w: 314, h: 412 };
  const body = `
<defs>
  <radialGradient id="tg" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".75"/><stop offset=".6" stop-color="${C.violetDeep}" stop-opacity=".12"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
  <radialGradient id="te" cx=".85" cy=".95" r=".6"><stop offset="0" stop-color="${C.ember}" stop-opacity=".55"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${C.bone}" opacity=".13"/></pattern>
  <clipPath id="tc"><rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" rx="18"/></clipPath>
</defs>
<rect width="${W}" height="52" fill="${C.ink2}"/><line x1="0" y1="52" x2="${W}" y2="52" stroke="${C.line}"/>
<circle cx="30" cy="26" r="6" fill="${C.ember}"/><circle cx="50" cy="26" r="6" fill="${C.amber}" opacity=".85"/><circle cx="70" cy="26" r="6" fill="${C.violet}"/>
<text x="${W / 2}" y="30" text-anchor="middle" font-family="${F.mono}" font-size="12" fill="${C.muted}">ayan@github: ~/about</text>
<text x="${W - 30}" y="30" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2.4" fill="${C.ember}">01 / ABOUT</text>

<g clip-path="url(#tc)">
  <rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" fill="${C.ink2}"/>
  <rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" fill="url(#tg)"/>
  <rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" fill="url(#te)"/>
  <rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" fill="url(#dots)"/>
  <g class="sp"><circle cx="${tile.x + tile.w / 2}" cy="${tile.y + 168}" r="128" fill="none" stroke="${C.bone}" stroke-opacity=".16" stroke-dasharray="2 7"/></g>
  <g class="fl"><text x="${tile.x + tile.w / 2 - 10}" y="${tile.y + 236}" text-anchor="middle" font-family="${F.display}" font-size="190" fill="${C.bone}">M<tspan font-family="${F['serif-italic']}" font-size="205" fill="${C.ember}" dx="2">a</tspan></text></g>
  <line x1="${tile.x + 22}" y1="${tile.y + tile.h - 56}" x2="${tile.x + tile.w - 22}" y2="${tile.y + tile.h - 56}" stroke="${C.line}"/>
  <text x="${tile.x + 22}" y="${tile.y + tile.h - 26}" font-family="${F['mono-bold']}" font-size="11" letter-spacing="2.2" fill="${C.bone}">MOHD AYAN</text>
  <text x="${tile.x + tile.w - 22}" y="${tile.y + tile.h - 26}" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.muted}">JHB · ZA</text>
</g>
<rect x="${tile.x + 0.5}" y="${tile.y + 0.5}" width="${tile.w - 1}" height="${tile.h - 1}" rx="17.5" fill="none" stroke="${C.line}"/>

<g class="ln" style="animation-delay:.05s"><text x="${KX}" y="${top - 18}" font-family="${F.mono}" font-size="14" fill="${C.muted}"><tspan fill="${C.ember}">$</tspan> whoami --verbose</text></g>
<g class="ln" style="animation-delay:.15s"><text x="${KX}" y="${top + 12}" font-family="${F['mono-bold']}" font-size="15" fill="${C.bone}">ayan<tspan fill="${C.ember}">@</tspan>github</text>
<line x1="${KX}" y1="${top + 24}" x2="${W - 40}" y2="${top + 24}" stroke="${C.line}" stroke-dasharray="3 4"/></g>
${lines}
<g class="ln" style="animation-delay:1.2s">${sw}</g>
<text x="${KX}" y="${swY + 44}" font-family="${F.mono}" font-size="14" fill="${C.muted}"><tspan fill="${C.ember}">$</tspan> </text>
<rect class="cur" x="${KX + 22}" y="${swY + 31}" width="9" height="17" fill="${C.ember}"/>`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'mono', 'mono-bold', 'serif-italic'], css, body, title: 'About Mohd Ayan' });
}

let rawSeq = 0;
function iconSvg(key, x, y, size) {
  const ic = icons[key];
  if (ic.path) {
    const col = luminance(ic.hex) < 0.09 ? C.bone : `#${ic.hex}`;
    return `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${ic.path}" fill="${col}"/></g>`;
  }
  const pre = `i${rawSeq++}_`;
  let body = ic.raw.replace(/id="([^"]+)"/g, `id="${pre}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`).replace(/href="#([^"]+)"/g, `href="#${pre}$1"`);
  // recolour near-black fills so dark logos stay visible on the ink background
  body = body.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,6})"/g, (m, attr, hex) => {
    let h = hex.slice(1); if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return luminance(h) < 0.03 ? `${attr}="${C.bone}"` : m;
  });
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${ic.vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

function chip(x, y, key) {
  const h = 38;
  const label = icons[key].title;
  const w = 13 + 18 + 9 + measure(label, 'body', 14.5) + 15;
  return {
    w,
    svg: `<g class="ch"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${C.ink2}" stroke="${C.line}"/>${iconSvg(key, x + 13, y + 10, 18)}<text x="${x + 40}" y="${y + 24}" font-family="${F.body}" font-size="14.5" fill="${C.bone}">${esc(label)}</text></g>`,
  };
}

function stack() {
  const count = CFG.stack.reduce((a, r) => a + r.items.length, 0);
  rawSeq = 0;
  let y = 148;
  const parts = [];
  let idx = 0;
  for (const row of CFG.stack) {
    const x0 = 260, x1 = W - 40, gap = 10, rh = 38;
    let x = x0, ry = y + 20;
    const chips = [];
    for (const it of row.items) {
      let c = chip(0, 0, it);
      if (x + c.w > x1) { x = x0; ry += rh + gap; }
      c = chip(x, ry, it);
      chips.push(c.svg.replace('class="ch"', `class="ch" style="animation-delay:${(0.1 + idx++ * 0.035).toFixed(3)}s"`));
      x += c.w + gap;
    }
    const rowH = ry + rh + 20 - y;
    parts.push(`<line x1="40" y1="${y}" x2="${W - 40}" y2="${y}" stroke="${C.line}"/>
<text x="40" y="${y + 46}" font-family="${F.title}" font-size="24" letter-spacing="0.5" fill="${C.bone}">${esc(row.label)}</text>
<text x="40" y="${y + 68}" font-family="${F.mono}" font-size="10.5" letter-spacing="2" fill="${row.note ? C.amber : C.muted}">${row.note ? esc(row.note) : `${pad2(row.items.length)} TOOLS`}</text>
${chips.join('\n')}`);
    y += rowH;
  }
  const H = y + 30;
  const css = `@keyframes ch{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.ch{animation:ch .45s ease-out both}`;
  const body = `
<defs><radialGradient id="g1" cx="1" cy="0" r=".9"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".35"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g1)"/>
${sectionHead(2, 'STACK', `THE TOOLKIT<tspan font-family="${F['serif-italic']}" font-size="50" fill="${C.ember}" dx="12" letter-spacing="0">I build with</tspan>`, `${count} TOOLS · ALWAYS GROWING`)}
${parts.join('\n')}`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'title', 'mono', 'serif-italic', 'body', 'body-bold'], css, body, title: 'Tech stack' });
}

function project(p, i) {
  const w = 600, h = 380;
  const states = { live: ['LIVE', C.lime], building: ['IN PROGRESS', C.amber], source: ['SOURCE', C.violet] };
  const [st, stc] = states[p.state];
  const stW = measure(st, 'mono-bold', 10, 1.5) + 34;
  let tsz = 66;
  while (measure(p.title, 'display', tsz, -1) > w - 80) tsz -= 2;
  const desc = wrap(p.desc, 'body', 16, w - 84).slice(0, 3);
  let cx = 40;
  const chips = p.tech.map((t) => {
    const cw = measure(t, 'mono', 10, 1.2) + 22;
    const s = `<rect x="${cx}" y="300" width="${cw}" height="26" rx="13" fill="none" stroke="${C.line}"/><text x="${cx + 11}" y="317" font-family="${F.mono}" font-size="10" letter-spacing="1.2" fill="${C.muted}">${esc(t)}</text>`;
    cx += cw + 8;
    return s;
  }).join('');
  const css = `
@keyframes drift{0%,100%{transform:translate(0,0)}50%{transform:translate(-40px,26px)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}
.dr{animation:drift 9s ease-in-out infinite}
.pl{animation:pulse 1.6s ease-in-out infinite}
.nu{animation:nudge 2.4s ease-in-out infinite}`;
  const body = `
<defs><radialGradient id="pg"><stop offset="0" stop-color="${p.accent}" stop-opacity=".55"/><stop offset=".55" stop-color="${p.accent}" stop-opacity=".12"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></radialGradient></defs>
<circle class="dr" cx="${w - 40}" cy="30" r="260" fill="url(#pg)"/>
<text x="40" y="52" font-family="${F['mono-bold']}" font-size="11" letter-spacing="2.2" fill="${C.ember}">${pad2(i + 1)}<tspan font-family="${F.mono}" fill="${C.muted}">  /  ${esc(p.kicker)}</tspan></text>
<g transform="translate(${w - 40 - stW} 34)"><rect width="${stW}" height="26" rx="13" fill="rgba(12,11,16,.6)" stroke="${C.line}"/><circle class="pl" cx="14" cy="13" r="3.5" fill="${stc}"/><text x="25" y="17" font-family="${F['mono-bold']}" font-size="10" letter-spacing="1.5" fill="${C.bone}">${st}</text></g>
<text x="38" y="${118 + (tsz - 66) * 0.3}" font-family="${F.display}" font-size="${tsz}" letter-spacing="-1" fill="${C.bone}">${esc(p.title)}</text>
<text x="40" y="160" font-family="${F['serif-italic']}" font-size="25" fill="${p.accent}">${esc(p.sub)}</text>
${desc.map((l, k) => `<text x="40" y="${204 + k * 25}" font-family="${F.body}" font-size="16" fill="rgba(241,236,226,.72)">${esc(l)}</text>`).join('')}
${chips}
<g class="nu"><circle cx="${w - 58}" cy="${h - 66}" r="22" fill="${C.bone}"/>${arrowNE(w - 58, h - 66, 11, C.ink, 2)}</g>`;
  return svgDoc({ w, h, fonts: ['display', 'mono', 'mono-bold', 'serif-italic', 'body'], css, body, title: `${p.title}: ${p.sub}` });
}

function pulse(d) {
  const counts = d.days.counts;
  const start = new Date(d.days.start + 'T00:00:00Z');
  const active = counts.filter((c) => c > 0).length;
  let best = 0, run = 0;
  for (const c of counts) { run = c > 0 ? run + 1 : 0; best = Math.max(best, run); }
  const peak = Math.max(...counts);
  const nz = counts.filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] || 1;
  const t1 = q(0.3), t2 = q(0.6), t3 = q(0.87);
  const lvl = (c) => (c === 0 ? 0 : c <= t1 ? 1 : c <= t2 ? 2 : c <= t3 ? 3 : 4);
  const COL = ['rgba(241,236,226,.055)', '#2d2560', '#4b38c4', C.violet, C.ember];

  const cell = 13, gap = 4, step = cell + gap, gx = 40, gy = 290;
  const dow0 = start.getUTCDay();
  const cells = [];
  const months = [];
  let lastM = -1;
  counts.forEach((c, i) => {
    const k = i + dow0, col = Math.floor(k / 7), row = k % 7;
    const dt = new Date(start.getTime() + i * 86400000);
    if (row === 0 || i === 0) {
      const m = dt.getUTCMonth();
      if (m !== lastM && dt.getUTCDate() <= 7) { months.push([col, dt.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase()]); lastM = m; }
    }
    cells.push(`<rect class="c" style="animation-delay:${(col * 0.018 + row * 0.01).toFixed(3)}s" x="${gx + col * step}" y="${gy + row * step}" width="${cell}" height="${cell}" rx="3.2" fill="${COL[lvl(c)]}"/>`);
  });
  const cols = Math.ceil((counts.length + dow0) / 7);
  const gridW = cols * step - gap;

  const stats = [
    [d.contribTotal, 'CONTRIBUTIONS'],
    [d.commits, 'TOTAL COMMITS'],
    [active, 'ACTIVE DAYS'],
    [best, 'BEST STREAK (DAYS)'],
    [peak, 'BEST DAY'],
  ];
  const colW = (W - 80) / stats.length;
  const statSvg = stats.map(([v, l], i) => `<g class="st" style="animation-delay:${(0.1 + i * 0.08).toFixed(2)}s">
<text x="${40 + i * colW}" y="210" font-family="${F.display}" font-size="62" letter-spacing="-1" fill="${i === 0 ? C.ember : C.bone}">${Number(v).toLocaleString('en-US')}</text>
<text x="${40 + i * colW}" y="234" font-family="${F.mono}" font-size="10.5" letter-spacing="1.8" fill="${C.muted}">${l}</text></g>
${i ? `<line x1="${40 + i * colW - 18}" y1="160" x2="${40 + i * colW - 18}" y2="238" stroke="${C.line}"/>` : ''}`).join('');

  // languages
  const langs = Object.entries(d.languages).filter(([k]) => !CFG.ignoreLanguages.includes(k)).sort((a, b) => b[1] - a[1]);
  const tot = langs.reduce((a, [, v]) => a + v, 0);
  const LC = { JavaScript: C.ember, TypeScript: '#3d8bfd', CSS: C.violet, C: C.bone, 'C++': C.rose, EJS: C.lime, Python: C.amber, HTML: '#ff8a5c', SCSS: C.rose, Shell: C.lime };
  const shown = langs.filter(([, v]) => v / tot >= 0.004).slice(0, 7);
  const ly = gy + 7 * step + 64;
  let bx = 40;
  const barW = W - 80;
  const segs = shown.map(([k, v], i) => {
    const sw = Math.max(3, (v / tot) * barW);
    const s = `<rect class="lg" style="animation-delay:${(0.6 + i * 0.08).toFixed(2)}s" x="${bx}" y="${ly}" width="${Math.max(1, sw - 3)}" height="10" rx="5" fill="${LC[k] || C.bone}"/>`;
    bx += sw;
    return s;
  }).join('');
  let lx = 40;
  const legend = shown.map(([k, v]) => {
    const label = `${k} ${((v / tot) * 100).toFixed(1)}%`;
    const s = `<circle cx="${lx + 5}" cy="${ly + 38}" r="5" fill="${LC[k] || C.bone}"/><text x="${lx + 16}" y="${ly + 42}" font-family="${F.mono}" font-size="12" fill="rgba(241,236,226,.8)">${esc(k)} <tspan fill="${C.muted}">${((v / tot) * 100).toFixed(1)}%</tspan></text>`;
    lx += 16 + measure(label, 'mono', 12) + 26;
    return s;
  }).join('');

  const H = ly + 76;
  const updated = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
  const css = `
@keyframes c{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes scan{0%{transform:translateX(-140px)}100%{transform:translateX(${gridW + 140}px)}}
@keyframes st{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes lg{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:none}}
.c{animation:c .5s ease-out both;transform-box:fill-box;transform-origin:center}
.st{animation:st .6s ${easing} both}
.lg{animation:lg .7s ${easing} both;transform-box:fill-box;transform-origin:left}
.sc{animation:scan 7s linear infinite}`;
  const body = `
<defs>
  <linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="${C.ember}" stop-opacity="0"/><stop offset=".5" stop-color="${C.ember}" stop-opacity=".22"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></linearGradient>
  <clipPath id="gc"><rect x="${gx}" y="${gy}" width="${gridW}" height="${7 * step}"/></clipPath>
  <radialGradient id="g1" cx="0" cy="1" r=".8"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".3"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#g1)"/>
${sectionHead(4, 'PULSE', `THE LAST<tspan font-family="${F['serif-italic']}" font-size="50" fill="${C.ember}" dx="12" letter-spacing="0">twelve months</tspan>`, `AUTO-UPDATED DAILY · ${updated}`)}
${statSvg}
${months.map(([col, m]) => `<text x="${gx + col * step}" y="${gy - 12}" font-family="${F.mono}" font-size="10" letter-spacing="1.5" fill="${C.muted}">${m}</text>`).join('')}
${cells.join('')}
<g clip-path="url(#gc)"><rect class="sc" x="${gx}" y="${gy - 4}" width="140" height="${7 * step + 8}" fill="url(#sg)"/></g>
<text x="40" y="${ly - 16}" font-family="${F.mono}" font-size="10.5" letter-spacing="2" fill="${C.muted}">LANGUAGES · BY CODE VOLUME</text>
<g font-family="${F.mono}" font-size="10" fill="${C.muted}" letter-spacing="1.5"><text x="${W - 40 - 40 - 5 * 16 - 8}" y="${ly - 16}" text-anchor="end">LESS</text>${COL.map((c, i) => `<rect x="${W - 40 - 40 - 5 * 16 + i * 16}" y="${ly - 26}" width="11" height="11" rx="2.5" fill="${c}"/>`).join('')}<text x="${W - 40}" y="${ly - 16}" text-anchor="end">MORE</text></g>
${segs}
${legend}`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'mono', 'serif-italic'], css, body, title: `${d.contribTotal} contributions in the last year` });
}

function projectsHead() {
  const H = 140;
  const body = `
<defs><radialGradient id="g1" cx="1" cy="1" r=".9"><stop offset="0" stop-color="${C.ember}" stop-opacity=".28"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g1)"/>
${sectionHead(3, 'SELECTED WORK', `THINGS I'VE<tspan font-family="${F['serif-italic']}" font-size="50" fill="${C.ember}" dx="12" letter-spacing="0">shipped</tspan>`, `${pad2(CFG.projects.length)} PROJECTS · TAP A CARD TO OPEN`)}`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'mono', 'serif-italic'], body, title: 'Selected work' });
}

function footer() {
  const H = 340;
  const items = ['REACT', 'NODE.JS', 'EXPRESS', 'MONGODB', 'REDIS', 'TYPESCRIPT', 'GSAP', 'LANGCHAIN', 'LANGGRAPH', 'MCP', 'PINECONE', 'COHERE', 'GROQ', 'DOCKER'];
  const fs = 19, gapStar = 34, by = H - 56, bh = 56;
  let x = 0;
  const seg = [];
  for (const it of items) {
    seg.push(`<text x="${x.toFixed(1)}" y="${by + 35}" font-family="${F.title}" font-size="${fs}" letter-spacing="1" fill="${C.ink}">${esc(it)}</text>`);
    x += measure(it, 'title', fs, 1) + gapStar / 2;
    const cx = x, cy = by + 28, r = 7;
    seg.push(`<path d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z" fill="${C.ink}"/>`);
    x += gapStar / 2;
  }
  const segW = x;
  const strip = `<g>${seg.join('')}</g><g transform="translate(${segW.toFixed(1)} 0)">${seg.join('')}</g><g transform="translate(${(2 * segW).toFixed(1)} 0)">${seg.join('')}</g>`;
  const css = `
@keyframes mq{to{transform:translateX(-${segW.toFixed(1)}px)}}
@keyframes drift1{0%,100%{transform:translate(0,0)}50%{transform:translate(60px,-30px)}}
@keyframes drift2{0%,100%{transform:translate(0,0)}50%{transform:translate(-50px,20px)}}
@keyframes spin{to{transform:rotate(360deg)}}
.mq{animation:mq 34s linear infinite}
.b1{animation:drift1 12s ease-in-out infinite}.b2{animation:drift2 10s ease-in-out infinite}`;
  const body = `
<defs>
  <radialGradient id="gv"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".85"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
  <radialGradient id="ge"><stop offset="0" stop-color="${C.ember}" stop-opacity=".7"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient>
  <linearGradient id="fadeE" x1="0" x2="1"><stop offset="0" stop-color="${C.ember}"/><stop offset=".06" stop-color="${C.ember}" stop-opacity="0"/><stop offset=".94" stop-color="${C.ember}" stop-opacity="0"/><stop offset="1" stop-color="${C.ember}"/></linearGradient>
</defs>
<circle class="b1" cx="160" cy="250" r="260" fill="url(#gv)"/>
<circle class="b2" cx="900" cy="40" r="200" fill="url(#ge)"/>
<text x="40" y="54" font-family="${F.mono}" font-size="11" letter-spacing="2.4" fill="${C.ember}">05 / CONTACT</text>
<text x="${W - 40}" y="54" text-anchor="end" font-family="${F.mono}" font-size="11" letter-spacing="2.2" fill="${C.muted}">THANKS FOR SCROLLING</text>
<text x="36" y="160" font-family="${F.display}" font-size="104" letter-spacing="-2" fill="${C.bone}">LET'S BUILD<tspan font-family="${F['serif-italic']}" font-size="96" fill="${C.ember}" dx="18" letter-spacing="0">something.</tspan></text>
<line x1="40" y1="206" x2="${W - 40}" y2="206" stroke="${C.line}"/>
<text x="40" y="242" font-family="${F.mono}" font-size="12.5" letter-spacing="1" fill="${C.bone}">mohd.ayanasim.786@gmail.com</text>
<text x="${W - 40}" y="242" text-anchor="end" font-family="${F.mono}" font-size="12.5" letter-spacing="1" fill="${C.bone}">mohd-ayan-dev.vercel.app</text>
<rect x="0" y="${by}" width="${W}" height="${bh}" fill="${C.ember}"/>
<g class="mq">${strip}</g>`;
  return svgDoc({ w: W, h: H, fonts: ['display', 'title', 'mono', 'serif-italic'], css, body, title: "Let's build something" });
}

function button({ label, sub, icon, accent }) {
  const w = 330, h = 76;
  const icons2 = {
    globe: `<circle cx="0" cy="0" r="8" fill="none" stroke="${C.ink}" stroke-width="1.7"/><ellipse cx="0" cy="0" rx="3.4" ry="8" fill="none" stroke="${C.ink}" stroke-width="1.7"/><path d="M-8 0H8" stroke="${C.ink}" stroke-width="1.7"/>`,
    mail: `<rect x="-8.5" y="-6" width="17" height="12" rx="2.2" fill="none" stroke="${C.ink}" stroke-width="1.7"/><path d="M-7.5 -4.5 0 1 7.5 -4.5" fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linejoin="round"/>`,
  };
  const css = `@keyframes sh{0%{transform:translateX(-120px)}60%,100%{transform:translateX(${w + 40}px)}}.sh{animation:sh 4.5s ease-in-out infinite}
@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}.nu{animation:nudge 2.4s ease-in-out infinite}`;
  const body = `
<defs><linearGradient id="shg" x1="0" x2="1"><stop offset="0" stop-color="${C.bone}" stop-opacity="0"/><stop offset=".5" stop-color="${C.bone}" stop-opacity=".09"/><stop offset="1" stop-color="${C.bone}" stop-opacity="0"/></linearGradient>
<radialGradient id="bg" cx="0" cy=".5" r="1"><stop offset="0" stop-color="${accent}" stop-opacity=".28"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
<rect class="sh" x="0" y="0" width="90" height="${h}" fill="url(#shg)" transform="skewX(-20)"/>
<g transform="translate(38 38)"><circle r="20" fill="${accent}"/>${icons2[icon]}</g>
<text x="74" y="34" font-family="${F['mono-bold']}" font-size="12" letter-spacing="2.4" fill="${C.bone}">${esc(label)}</text>
<text x="74" y="54" font-family="${F.mono}" font-size="12" fill="${C.muted}">${esc(sub)}</text>
<g class="nu">${arrowNE(w - 34, 38, 11, C.bone, 1.8)}</g>`;
  return svgDoc({ w, h, fonts: ['mono', 'mono-bold'], css, body, title: `${label}: ${sub}`, radius: 38 });
}

// ───────────────────────── run ─────────────────────────
const data = await loadData();
out('assets/hero.svg', hero());
out('assets/about.svg', about(data));
out('assets/stack.svg', stack());
out('assets/projects-head.svg', projectsHead());
CFG.projects.forEach((p, i) => out(`assets/project-${p.slug}.svg`, project(p, i)));
out('assets/pulse.svg', pulse(data));
out('assets/footer.svg', footer());
out('assets/btn-portfolio.svg', button({ label: 'PORTFOLIO', sub: 'mohd-ayan-dev.vercel.app', icon: 'globe', accent: C.ember }));
out('assets/btn-email.svg', button({ label: 'EMAIL ME', sub: 'mohd.ayanasim.786@gmail.com', icon: 'mail', accent: C.violet }));
