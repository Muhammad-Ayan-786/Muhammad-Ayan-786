// One-off: collect brand icons into scripts/icons.json (simple-icons paths + full-colour iconify/lobehub bodies).
import { readFileSync, writeFileSync } from 'node:fs';
import * as si from 'simple-icons';
const logos = JSON.parse(readFileSync('node_modules/@iconify-json/logos/icons.json', 'utf8'));
const lobe = (n) => readFileSync(`node_modules/@lobehub/icons-static-svg/icons/${n}.svg`, 'utf8');
const out = {};
const simple = ['javascript','typescript','react','redux','tailwindcss','gsap','vite','html5','css','nodedotjs','express','mongodb','mongoose','redis','socketdotio','jsonwebtokens','langchain','langgraph','modelcontextprotocol','claude','git','github','githubactions','vercel','postman','shopify','c','cplusplus','threedotjs','reactrouter','nginx','npm'];
for (const w of simple) { const s = si['si' + w[0].toUpperCase() + w.slice(1)]; out[w] = { title: s.title, hex: s.hex, path: s.path }; }
out.modelcontextprotocol.title = 'MCP';
out.jsonwebtokens.title = 'JWT';
const fromLogos = { pinecone: ['pinecone-icon', 'Pinecone'], cohere: ['cohere-icon', 'Cohere'], docker: ['docker-icon', 'Docker'], linux: ['linux-tux', 'Linux'], aws: ['aws', 'AWS'] };
for (const [k, [n, title]] of Object.entries(fromLogos)) {
  const i = logos.icons[n];
  out[k] = { title, raw: i.body, vb: `0 0 ${i.width || logos.width} ${i.height || logos.height}` };
}
const g = lobe('groq');
out.groq = { title: 'Groq', raw: g.match(/<path[\s\S]*?\/>|<path[\s\S]*?<\/path>/g).join('').replace(/<path /g, '<path fill="#f55036" '), vb: '0 0 24 24' };
// concept icons, drawn by hand
out.embeddings = { title: 'Embeddings', vb: '0 0 24 24', raw: '<g stroke="#9b85ff" stroke-width="1.6" fill="none"><path d="M5 18 12 5.5 19.5 15 5 18Z" opacity=".55"/></g><circle cx="5" cy="18" r="2.6" fill="#7c5cff"/><circle cx="12" cy="5.5" r="2.6" fill="#b8f36b"/><circle cx="19.5" cy="15" r="2.6" fill="#ff4a1c"/>' };
out.rag = { title: 'RAG', vb: '0 0 24 24', raw: '<path d="M5 2.5h9l4.5 4.5v6" fill="none" stroke="#f1ece2" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 2.5v18h6.5" fill="none" stroke="#f1ece2" stroke-width="1.6" stroke-linecap="round"/><path d="M8 8h6M8 11.5h4" stroke="#b8f36b" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.5" cy="16.5" r="3.6" fill="none" stroke="#ff4a1c" stroke-width="1.8"/><path d="m19.2 19.2 2.6 2.6" stroke="#ff4a1c" stroke-width="1.9" stroke-linecap="round"/>' };
writeFileSync('scripts/icons.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'icons');
