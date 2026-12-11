const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sev={critical:'#ff4d6d',high:'#ff8c42',medium:'#ffd166',low:'#8ecae6'};
export function renderReport(r, meta={}){
  const risks=(r.risks||[]).map(x=>`<article class="card"><span class="badge" style="background:${sev[x.severity]||'#888'}">${esc(x.severity)}</span><h3>${esc(x.title)}</h3><p>${esc(x.evidence)}</p><p class="files">${(x.files||[]).map(esc).join(' · ')}</p><p><b>Fix:</b> ${esc(x.fix)}</p></article>`).join('');
  const flows=(r.flows||[]).map(f=>`<article class="card"><h3>${esc(f.name)}</h3><ol>${(f.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="files">${(f.files||[]).map(esc).join(' · ')}</p></article>`).join('');
  const contra=(r.contradictions||[]).map(c=>`<article class="card"><p>“${esc(c.claimA)}”</p><p>vs “${esc(c.claimB)}”</p><p class="files">${(c.files||[]).map(esc).join(' · ')}</p></article>`).join('');
  const map=(r.map||[]).map(m=>`<tr><td>${esc(m.area)}</td><td>${esc(m.role)}</td><td class="files">${(m.files||[]).map(esc).join('<br>')}</td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Context Cartographer report</title><style>
body{font-family:system-ui;background:#0b1020;color:#eef2ff;margin:0;padding:32px}h1{font-size:40px}.sub{color:#aab}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px}.card{background:#151b33;border:1px solid #2a3357;border-radius:16px;padding:18px}
.badge{color:#111;padding:2px 10px;border-radius:99px;font-weight:700;text-transform:uppercase;font-size:12px}.files{color:#8ecae6;font-family:monospace;font-size:13px}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #2a3357;padding:10px;text-align:left;vertical-align:top}</style></head>
<body><h1>🗺️ Context Cartographer</h1><p class="sub">${esc(meta.files??'')} files · ~${esc(meta.estTokens??'')} tokens · ONE SubQ Savant request · no chunking, no RAG</p>
<p>${esc(r.summary)}</p><h2>System map</h2><table><tr><th>Area</th><th>Role</th><th>Files</th></tr>${map}</table>
<h2>End-to-end flows</h2><div class="grid">${flows}</div><h2>Risks found across distant files</h2><div class="grid">${risks}</div>
<h2>Contradictions</h2><div class="grid">${contra||'<p>None found.</p>'}</div></body></html>`;
}