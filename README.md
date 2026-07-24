# URL Audit Tool

Live demo: **[ADD YOUR DEPLOYED URL HERE]**
Repo: **[ADD YOUR GITHUB REPO URL HERE]**

A small full-stack tool that fetches any URL and returns an audit report: HTTP status,
response time, page title, meta description, H1 count, images missing alt text, and
approximate word count.

## Stack

- **Backend:** Node.js + Express
- **Parsing:** Cheerio (server-side HTML parsing)
- **Frontend:** Vanilla HTML/CSS/JS (no build step, no framework)
- **Tests:** Jest

## Setup

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`. Open that URL in a browser to use the tool,
or call the API directly (see below).

Run tests:

```bash
npm test
```

## API Contract

### `POST /api/audit`

**Request body:**

```json
{ "url": "https://example.com" }
```

**Success response — `200 OK`:**

```json
{
  "success": true,
  "report": {
    "url": "https://example.com/",
    "httpStatus": 200,
    "responseTimeMs": 342,
    "contentType": "text/html; charset=UTF-8",
    "title": "Example Domain",
    "metaDescription": null,
    "h1Count": 1,
    "totalImages": 0,
    "imagesMissingAlt": 0,
    "wordCount": 28
  }
}
```

**Non-HTML or non-2xx response** — still `200 OK` at the HTTP layer (the audit itself
succeeded; the *page* has an issue, which is a legitimate finding, not a server error):

```json
{
  "success": true,
  "report": {
    "url": "https://example.com/file.pdf",
    "httpStatus": 200,
    "responseTimeMs": 120,
    "contentType": "application/pdf",
    "title": null,
    "metaDescription": null,
    "h1Count": 0,
    "totalImages": 0,
    "imagesMissingAlt": 0,
    "wordCount": 0,
    "warning": "Response is not HTML (content-type: application/pdf). Skipped content parsing."
  }
}
```

**Error responses** — request-level failures:

| Status | Code             | Meaning                                  |
|--------|------------------|-------------------------------------------|
| 400    | `INVALID_URL`    | Malformed URL or unsupported protocol      |
| 408    | `TIMEOUT`        | Target site didn't respond within 8s       |
| 502    | `FETCH_FAILED`   | DNS failure, connection refused, etc.      |
| 500    | `INTERNAL_ERROR` | Unexpected server-side error                |

```json
{
  "success": false,
  "error": { "code": "INVALID_URL", "message": "URL is malformed." }
}
```

## Design Decisions

**1. Separated parsing logic from HTTP fetching (`parser.js` vs `audit.js`).**
`parseHtml(html)` is a pure function — no network calls, no side effects — so it can be
unit-tested with hand-crafted HTML strings instead of mocking `fetch` or hitting real
servers. This made the test suite fast, deterministic, and independent of network
flakiness, and it keeps the parsing rules (what counts as "missing alt", how word count
is computed) in one reviewable place.

**2. Treated non-2xx and non-HTML responses as valid audit *findings*, not errors.**
A 404 page or a PDF at the given URL isn't a bug in this tool — it's information the
user asked for. Returning `success: true` with a `warning` field (rather than throwing
an error) means the frontend can render "here's what I found" instead of a scary error
screen, which better matches what an "audit" tool should feel like. Only genuine
request-level failures (malformed URL, timeout, DNS/connection failure) return
`success: false`.

**3. Used `AbortController` with an explicit timeout instead of relying on default
socket timeouts.** Slow or hanging sites are the most common real-world failure mode
for a tool like this. An explicit 8-second budget keeps the API responsive and gives
users a clear, distinguishable `TIMEOUT` error code instead of the request hanging
indefinitely or surfacing as a generic connection error.

## What I'd change with another day

- Add a response cache (even in-memory, keyed by URL + short TTL) to avoid re-fetching
  the same page repeatedly during demoing/testing.
- Expand the audit to check additional SEO signals (canonical tags, robots meta,
  Open Graph tags, heading hierarchy beyond just H1 count).
- Add integration tests that spin up a local test HTTP server (e.g. via `http.createServer`)
  so `audit.js`'s network path can be tested end-to-end without depending on live external URLs.
- Add basic rate limiting to `/api/audit` since it's a public endpoint that triggers
  outbound requests on the server's behalf.

---

Built for **[Digital Heroes Training Task](https://digitalheroesco.com)**.