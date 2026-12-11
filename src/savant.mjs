// One Savant request carries the WHOLE corpus. No chunking, no RAG, no embeddings.
// That is the point: cross-file contradictions, auth paths and dead code only
// become visible when one model sees everything at once.
export const SYSTEM = `You are Context Cartographer. You receive an entire codebase or document set in ONE context.
Return ONLY valid JSON with this shape:
{"summary":string,"map":[{"area":string,"files":[string],"role":string}],
"flows":[{"name":string,"steps":[string],"files":[string]}],
"risks":[{"severity":"critical|high|medium|low","title":string,"evidence":string,"files":[string],"fix":string}],
"contradictions":[{"claimA":string,"claimB":string,"files":[string]}],
"deadCode":[{"symbol":string,"file":string,"reason":string}],
"questions":[string]}
Cite exact file paths for every claim. Prefer findings that require seeing distant files together.`;

export async function analyseWithSavant(corpus, question, {apiKey=process.env.SUBQ_API_KEY, model='subq-savant-latest', fetchImpl=fetch}={}){
  if(!apiKey) throw new Error('SUBQ_API_KEY missing — get a free key at https://console.subq.ai');
  const res = await fetchImpl('https://api.subq.ai/v1/chat/completions',{
    method:'POST',
    headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
    body:JSON.stringify({model, messages:[
      {role:'system',content:SYSTEM},
      {role:'user',content:`QUESTION: ${question}\n\nENTIRE CORPUS FOLLOWS IN ONE CONTEXT:\n${corpus}`}
    ]})
  });
  if(!res.ok) throw new Error(`SubQ API ${res.status}: ${(await res.text()).slice(0,300)}`);
  const data=await res.json();
  const text=data.choices?.[0]?.message?.content ?? '';
  const json=text.slice(text.indexOf('{'), text.lastIndexOf('}')+1);
  return {report:JSON.parse(json), usage:data.usage ?? null, model:data.model ?? model};
}