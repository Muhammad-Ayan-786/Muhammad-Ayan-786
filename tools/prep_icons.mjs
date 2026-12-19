// One-off: collect brand icons into scripts/icons.json (simple-icons paths + full-colour iconify/lobehub bodies).
import { readFileSync, writeFileSync } from 'node:fs';
import * as si from 'simple-icons';
const logos = JSON.parse(readFileSync('node_modules/@iconify-json/logos/icons.json', 'utf8'));
const lobe = (n) => readFileSync(`node_modules/@lobehub/icons-static-svg/icons/${n}.svg`, 'utf8');
const out = {};
const simple = ['javascript','typescript','react','redux','tailwindcss','gsap','vite','html5','css','nodedotjs','express','mongodb','mongoose','redis','socketdotio','jsonwebtokens','langchain','langgraph','modelcontextprotocol','claude','git','github','githubactions','vercel','postman','shopify','c','cplusplus','threedotjs','reactrouter','nginx','npm','reactquery','yaml','kubernetes','zod'];
for (const w of simple) { const s = si['si' + w[0].toUpperCase() + w.slice(1)]; out[w] = { title: s.title, hex: s.hex, path: s.path }; }
out.modelcontextprotocol.title = 'MCP';
out.jsonwebtokens.title = 'JWT';
out.reactquery.title = 'TanStack Query';
out.yaml.title = 'YAML';
out.zod.title = 'Zod';
const fromLogos = { pinecone: ['pinecone-icon', 'Pinecone'], cohere: ['cohere-icon', 'Cohere'], docker: ['docker-icon', 'Docker'], linux: ['linux-tux', 'Linux'], aws: ['aws', 'AWS'], vscode: ['visual-studio-code', 'VS Code'], dockercompose: ['docker-icon', 'Docker Compose'], mongocompass: ['mongodb-icon', 'MongoDB Compass'] };
for (const [k, [n, title]] of Object.entries(fromLogos)) {
  const i = logos.icons[n];
  out[k] = { title, raw: i.body, vb: `0 0 ${i.width || logos.width} ${i.height || logos.height}` };
}
const g = lobe('groq');
out.groq = { title: 'Groq', raw: g.match(/<path[\s\S]*?\/>|<path[\s\S]*?<\/path>/g).join('').replace(/<path /g, '<path fill="#f55036" '), vb: '0 0 24 24' };
const ls = lobe('langsmith-color');
out.langsmith = { title: 'LangSmith', raw: ls.replace(/#1C3C3C/g, '#f1ece2').replace(/^[\s\S]*?<title>[^<]*<\/title>/, '').replace(/<\/svg>\s*$/, ''), vb: '0 0 24 24' };
// concept icons, drawn by hand in one line style
const L = (d, extra = '') => `<g fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</g>${extra}`;
out.restapi = { title: 'REST APIs', vb: '0 0 24 24', raw: L('<path d="M8 6 3 12l5 6" stroke="#7c5cff"/><path d="m16 6 5 6-5 6" stroke="#7c5cff"/><path d="M13.5 4 10.5 20" stroke="#ff4a1c"/>') };
out.auth = { title: 'Auth', vb: '0 0 24 24', raw: L('<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" stroke="#f1ece2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="#f1ece2"/>', '<circle cx="12" cy="15.2" r="1.7" fill="#ff4a1c"/><path d="M12 16.5v2" stroke="#ff4a1c" stroke-width="1.7" stroke-linecap="round"/>') };
out.validation = { title: 'Validation', vb: '0 0 24 24', raw: L('<path d="M12 2.8 4.5 5.8v5.6c0 4.6 3.1 8.4 7.5 9.8 4.4-1.4 7.5-5.2 7.5-9.8V5.8L12 2.8Z" stroke="#f1ece2"/><path d="m8.6 12 2.4 2.4 4.6-4.8" stroke="#b8f36b"/>') };
out.payments = { title: 'Payment Gateways', vb: '0 0 24 24', raw: L('<rect x="2.5" y="5" width="19" height="14" rx="2.6" stroke="#f1ece2"/><path d="M2.5 9.5h19" stroke="#f1ece2"/><path d="M6 15h4" stroke="#ffb547"/>') };
out.aggregation = { title: 'Aggregation', vb: '0 0 24 24', raw: L('<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" stroke="#47a248"/>') };
out.indexing = { title: 'Indexing', vb: '0 0 24 24', raw: L('<path d="M4 6h10M4 12h7M4 18h10" stroke="#f1ece2"/><path d="M18 4v16m0 0-3-3m3 3 3-3" stroke="#47a248"/>') };
out.caching = { title: 'Caching', vb: '0 0 24 24', raw: L('<path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6l1-8Z" stroke="#ff4438"/>') };
out.agentic = { title: 'Agentic AI', vb: '0 0 24 24', raw: L('<rect x="5" y="7.5" width="14" height="11" rx="3.5" stroke="#f1ece2"/><path d="M12 7.5V4.5" stroke="#f1ece2"/><path d="M2.5 12v3M21.5 12v3" stroke="#7c5cff"/>', '<circle cx="12" cy="3.6" r="1.4" fill="#ff4a1c"/><circle cx="9.3" cy="12.6" r="1.5" fill="#b8f36b"/><circle cx="14.7" cy="12.6" r="1.5" fill="#b8f36b"/>') };
out.cicd = { title: 'CI/CD', vb: '0 0 24 24', raw: L('<path d="M7 8.5c-2.5 0-4.5 1.6-4.5 3.5s2 3.5 4.5 3.5c3.5 0 6.5-7 10-7 2.5 0 4.5 1.6 4.5 3.5s-2 3.5-4.5 3.5c-3.5 0-6.5-7-10-7" stroke="#2088ff"/>') };
out.vectordb = { title: 'Vector DB', vb: '0 0 24 24', raw: L('<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" stroke="#f1ece2"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" stroke="#f1ece2"/><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" stroke="#7c5cff"/>') };
// concept icons, drawn by hand
out.embeddings = { title: 'Embeddings', vb: '0 0 24 24', raw: '<g stroke="#9b85ff" stroke-width="1.6" fill="none"><path d="M5 18 12 5.5 19.5 15 5 18Z" opacity=".55"/></g><circle cx="5" cy="18" r="2.6" fill="#7c5cff"/><circle cx="12" cy="5.5" r="2.6" fill="#b8f36b"/><circle cx="19.5" cy="15" r="2.6" fill="#ff4a1c"/>' };
out.rag = { title: 'RAG', vb: '0 0 24 24', raw: '<path d="M5 2.5h9l4.5 4.5v6" fill="none" stroke="#f1ece2" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 2.5v18h6.5" fill="none" stroke="#f1ece2" stroke-width="1.6" stroke-linecap="round"/><path d="M8 8h6M8 11.5h4" stroke="#b8f36b" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.5" cy="16.5" r="3.6" fill="none" stroke="#ff4a1c" stroke-width="1.8"/><path d="m19.2 19.2 2.6 2.6" stroke="#ff4a1c" stroke-width="1.9" stroke-linecap="round"/>' };
writeFileSync('scripts/icons.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'icons');
