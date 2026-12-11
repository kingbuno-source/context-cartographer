import test from 'node:test'; import assert from 'node:assert';
import { packRepo, redactSecrets } from '../src/pack.mjs';
import { renderReport } from '../src/report.mjs';
test('packs demo app whole', async()=>{ const p=await packRepo('examples/demo-app'); assert.equal(p.files.length,3); assert.ok(p.corpus.includes('legacyToken')); assert.ok(p.estTokens>0); });
test('redacts secrets',()=>{ assert.ok(!redactSecrets('api_key="supersecretvalue"').includes('supersecretvalue')); });
test('renders report',()=>{ const h=renderReport({summary:'s',risks:[{severity:'high',title:'t',evidence:'e',files:['a.js'],fix:'f'}]},{files:3,estTokens:100}); assert.ok(h.includes('ONE SubQ Savant request')); });