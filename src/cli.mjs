#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { packRepo } from './pack.mjs';
import { analyseWithSavant } from './savant.mjs';
import { renderReport } from './report.mjs';

const [root='.', ...rest]=process.argv.slice(2);
const qIdx=rest.indexOf('--question');
const question=qIdx>=0?rest[qIdx+1]:'Map this system end to end. Trace every auth and money path, find cross-file risks, contradictions and dead code.';
const packed=await packRepo(root);
console.log(`Packed ${packed.files.length} files, ${(packed.totalBytes/1024).toFixed(0)} KB, ~${packed.estTokens.toLocaleString()} tokens → ONE Savant request`);
const {report,usage,model}=await analyseWithSavant(packed.corpus,question);
await writeFile('context-report.json',JSON.stringify({model,usage,meta:{files:packed.files.length,estTokens:packed.estTokens},report},null,2));
await writeFile('context-report.html',renderReport(report,{files:packed.files.length,estTokens:packed.estTokens}));
console.log('Wrote context-report.html and context-report.json');
console.log(report.summary);