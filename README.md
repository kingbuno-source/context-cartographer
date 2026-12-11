# 🗺️ Context Cartographer

**Point SubQ Savant at an entire codebase in ONE request. Get back a system map, end-to-end flows, cross-file risks, and contradictions — no chunking, no RAG, no embeddings.**

Built for the [Subquadratic Contextmaxxing Competition](https://subq.ai/contextmax).

## Why this needs long context

The bugs that hurt are rarely inside one file. They live *between* files:

- docs promise "all refunds require an admin session" — the refund handler never checks;
- a token helper in `auth/` never expires, while `docs/security.md` says 15 minutes;
- a payment path reuses that token three folders away.

A short-context model with retrieval sees whichever chunks a search happened to surface. It cannot prove a check is *absent everywhere*, and it cannot hold a claim in the docs next to the code that breaks it. Context Cartographer packs the whole repo (secrets redacted) and sends it to **SubQ Savant (`subq-savant-latest`, up to 4M tokens) in a single Chat Completions request** via the OpenAI-compatible API at `https://api.subq.ai/v1`. Savant does all the long-context reasoning; this repo is the harness around it: packing, secret redaction, a strict JSON schema prompt, and a rendered HTML report.

## Run it

```bash
# free key at https://console.subq.ai
export SUBQ_API_KEY=...
node src/cli.mjs /path/to/your/repo --question "Trace every auth and money path. Find cross-file risks and contradictions."
# → context-report.html + context-report.json
```

Try the bundled demo app (it contains planted cross-file contradictions):

```bash
node src/cli.mjs examples/demo-app
```

## What you get

- **System map** — areas, roles, and the files that implement them
- **End-to-end flows** — step-by-step traces across folders, with file citations
- **Risks** — severity-ranked, each with evidence, files, and a fix
- **Contradictions** — doc claims vs. code reality, side by side
- **Dead code & open questions**

Every claim must cite exact file paths (enforced in the Savant system prompt), so findings are checkable in seconds.

## How Savant is used

`src/savant.mjs` sends one request: a system prompt defining the JSON report schema + the entire packed corpus as a single user message. No retrieval layer, no summarisation passes, no other model. If the corpus would work just as well chopped into chunks, this tool has no reason to exist — that is exactly the test the competition sets.

## Safety

- Secret-looking assignments are redacted before anything leaves your machine (`src/pack.mjs`).
- Binary files, dependencies, and build output are skipped; per-file and total size caps apply.
- Your API key is read from the environment only — never written to disk or the report.

## Tests

```bash
node --test
```

MIT licensed.