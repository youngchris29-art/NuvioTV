// fetch-dms.mjs — read Christian's Reddit DMs for the beta-feedback sweep.
//
// Runs INSIDE the ego-browser node runtime (`ego-browser nodejs -e …`), driven by
// scripts/reddit/fetch-dms.sh. Do not run it with plain node: it needs the
// logged-in ego lite session for two things —
//   1. the Reddit *chat* access token (localStorage `chat:access-token` on
//      www.reddit.com/chat), which this script reads into memory and sends as a
//      Bearer header to the chat backend's Matrix API (matrix.redditspace.com);
//   2. the session cookies for the legacy inbox (`/message/inbox.json`:
//      private messages, comment replies, username mentions), fetched
//      same-origin from inside the page.
// The token never leaves the process and is never written anywhere.
//
// Why Matrix and not the chat page's DOM: the DOM walker only reads one known
// room and truncates nothing but is shadow-DOM dependent; `/joined_rooms` +
// `/rooms/{id}/messages` lists EVERY room (new testers included), with exact
// timestamps, in one pass. `/rooms/{id}/joined_members` 404s on Reddit's
// backend; `/rooms/{id}/members` works and carries `displayname`.
//
// The wrapper prepends `const CFG = {...};` with:
//   space   numeric ego-browser task-space id (by-name creation hangs
//           intermittently; numeric ids are reliable — see memory)
//   since   ISO timestamp; only events strictly newer are emitted
//   limit   max events fetched per room (pagination stops at `since`)
//   summary true → human-readable digest; false → JSON on stdout
//   log     absolute path of a progress log (ego only flushes stdout at exit)
//   thread  optional Reddit post id (^[a-z0-9]{5,20}$) whose comment thread is
//           read after the inbox; null/absent → no thread read at all (no new
//           requests, no new summary section, no new JSON keys)
//   threadSince  optional ISO watermark for the thread (its own, separate from
//           `since`); comments created strictly after it are "new", older ones
//           edited after it are "edited"; null/absent → full read
//   threadTimeoutMs  optional per-request timeout for thread reads (default 20000)
//   threadChecked  optional ISO time of the last thread read a finished run processed
//   threadState  optional path of the thread's seen-list (absent → no file is read
//           or written and nothing is ever "late")
//   timeout  the wrapper's run limit in seconds (budget for the thread read)
//
// Thread read (only when CFG.thread is set): GET-only, same-origin from the
// logged-in chat page (`/comments/<post>.json?raw_json=1&sort=new&limit=500`
// with credentials "include", raced against a timeout like the inbox read).
// "more" / "continue this thread" stubs are followed one subtree at a time via
// `/comments/<post>/_/<commentId>.json` (never /api/morechildren, which 403s),
// at most 10 follow-ups within min(60 s, what the run's timeout leaves minus a
// 15 s reserve), one absolute deadline shared by the name lookup, the seen-list
// read and every request (a follow-up needs 1 s left or it is a time-budget
// error); with under 25 s left the read is skipped (NOT READ). The walk is
// strict: a follow-up counts only if it returns the requested comment for this
// post, and any child, listing or id it does not fully understand (unknown kind,
// missing data or id, non-numeric created_utc, a listing with `after`, odd
// `replies`, a stub id outside [a-z0-9]) is an error, so the read is INCOMPLETE,
// never silently whole. readThread never throws. Result in `thread` (JSON) and a
// "## Thread <id>" summary section; its errors go to `errors` AND `threadErrors`
// and print as a "Thread problem:" line. A thread failure never changes the exit
// code, never prints under "Errors:" and never affects `chatComplete` or the inbox;
// it only makes the whole-run `complete` false. The section says NOT READ or
// INCOMPLETE and then "Thread watermark: HOLD (…)" whenever the read was not
// whole; only a complete read prints "Thread newest comment:". The scheduled
// run parses those exact strings. "Newest event overall" stays chat + inbox only.
// Seen-list (threadState): {"postId", "ids": {commentId: firstSeen ISO}}, read before
// and rewritten (temp file + rename) after any read that parsed. A comment created
// after threadSince is "new"; an older one first seen after threadChecked is "late"
// (spam-filter approvals keep their old created_utc); an older one edited after
// threadChecked minus 5 min is "edited". A missing, unreadable or other-post file
// seeds the list: with threadChecked set, comments created in the 14 days before it
// (or later) are stamped with this read's time, so the older ones are listed once
// as "late" and a "Thread note:" line (informational, not a hold) says so; without
// threadChecked every comment is stamped with its own time (nothing late). An
// unreadable file or a failed write is also a thread error, so that run holds.
// Each comment carries its raw `body` in the JSON; the summary prints the first
// line and, when the whole text says more, an indented "  text: …" line (all
// whitespace collapsed, capped at 1500 chars with "… (cut, <n> chars)"). Comment
// text, first lines and error strings are always single-line and indented or
// prefixed, so a comment can never forge a "## Thread" or "Thread …" line; chat
// names, invite and inbox fields go through the same oneLine() in the summary.
//
// Unanswered rooms: independent of `since`, every joined room's newest ORIGINAL
// message (edits, rel_type m.replace, are ignored for this) is checked; if its
// sender is not the signed-in user the room is reported as "awaiting reply"
// (summary section + `unanswered` array in JSON). A failed Matrix call (non-200
// on /joined_rooms, /members or /messages) is recorded in `errors` and the
// section says it is incomplete; an unknown signed-in user skips the decision.
// `complete` in the JSON is true only when `errors` is empty (whole run, inbox
// included); `chatComplete` covers the chat side alone (identity, room list, every
// room, invites) and is what the dm_owed gate reads; inbox failures are also listed
// in `inboxErrors` and print as an "Inbox problem:" line, not under "Errors:".
// A 200 with a missing or non-JSON body counts as a failure, not a clean read.
// Pending chat requests: a read-only /sync with a timeline-limiting filter,
// reading only rooms.invite (first contacts that arrive as Matrix invites do
// not show in /joined_rooms). Nothing is ever joined or accepted. `pending`
// array in JSON, "Pending chat requests" section in the summary.
// The room scan, the invite read and the summary text live in the BEGIN/END pure
// block below, which scripts/reddit/fetch-dms.test.mjs loads straight from this
// file (one source of truth, HTTP getter passed in); inside it keep to the
// flattening rules: semicolons, no end-of-line comments, await only in async
// functions, no CFG.
//
// Page use: the task space starts with one page (p1); the script reuses the first
// existing page and opens a new one only when the space has none, so repeated runs
// never grow the space (the runtime caps it at 8 pages). Nothing is closed here:
// process.exit and the wrapper's alarm would skip a close anyway.
//
// Exit codes (the success path exits 0 explicitly after the output is written: a timed-out inbox read leaves a pending page operation that would otherwise hold the process until the wrapper's alarm): 0 ok · 3 no chat token / 401 (open reddit.com/chat in ego lite
// and sign in) · 4 ego-browser page/control-plane failure or any other unexpected
// throw (one line on stderr).

const runStartMs = Date.now();
const fs = await import("node:fs/promises");
const L = async (m) => { if (CFG.log) { try { await fs.appendFile(CFG.log, new Date().toISOString() + " " + m + "\n"); } catch (e) {} } };
const sinceMs = CFG.since ? Date.parse(CFG.since) : 0;
if (Number.isNaN(sinceMs)) { console.error("fetch-dms: --since is not a parseable timestamp: " + CFG.since); process.exit(4); }
const threadSinceMs = CFG.threadSince ? Date.parse(CFG.threadSince) : 0;
if (Number.isNaN(threadSinceMs)) { console.error("fetch-dms: --thread-since is not a parseable timestamp: " + CFG.threadSince); process.exit(4); }
const threadCheckedMs = CFG.threadChecked ? Date.parse(CFG.threadChecked) : null;
if (Number.isNaN(threadCheckedMs)) { console.error("fetch-dms: --thread-checked is not a parseable timestamp: " + CFG.threadChecked); process.exit(4); }
if (CFG.thread && !/^[a-z0-9]{5,20}$/.test(String(CFG.thread))) { console.error("fetch-dms: --thread is not a valid post id: " + CFG.thread); process.exit(4); }
const out = { fetchedAt: new Date().toISOString(), since: CFG.since || null, me: null, chat: [], unanswered: [], pending: [], pendingChecked: false, unreadable: [], roomListFailed: false, complete: false, chatComplete: false, inbox: [], errors: [], inboxErrors: [] };

let task, page;
try {
  task = await taskSpace(CFG.space);
  await L("space " + CFG.space + " ok");
  const existing = await task.pages();
  page = existing && existing.length ? existing[0] : await task.newPage();
  const openChat = async () => { await page.goto("https://www.reddit.com/chat/"); await new Promise((r) => setTimeout(r, 8000)); await L("chat page loaded " + (await page.evaluate("location.href"))); };
  try { await openChat(); } catch (e1) { await L("reused page failed (" + (e1 && e1.message || e1) + "); opening a new page"); page = await task.newPage(); await openChat(); }
} catch (e) {
  console.error("ego-browser failure: " + (e && e.message || e));
  process.exit(4);
}

let exiting = false;
try {
const raw = await page.evaluate("localStorage.getItem(\"chat:access-token\") || \"\"");
if (!raw) {
  console.error("no chat access token in localStorage — open https://www.reddit.com/chat in ego lite and sign in, then rerun");
  await L("no token");
  exiting = true;
  process.exit(3);
}
let token;
try { token = JSON.parse(raw).token; } catch (e) { token = raw; }
const H = { Authorization: "Bearer " + token };
const base = "https://matrix.redditspace.com/_matrix/client/v3";
const get = async (p) => {
  const r = await fetch(base + p, { headers: H, signal: AbortSignal.timeout(30000) });
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, json: j, text: t.slice(0, 200) };
};

let who;
let whoErr = null;
try { who = await get("/account/whoami"); } catch (e) { who = { status: 0, json: null, text: "" }; whoErr = e && e.message || String(e); }
if (who.status === 401 || who.status === 403) {
  console.error("chat token rejected (HTTP " + who.status + ") — sign in again at https://www.reddit.com/chat in ego lite");
  await L("token rejected " + who.status);
  exiting = true;
  process.exit(3);
}
out.me = who.json && who.json.user_id || null;
if (!out.me) out.errors.push("whoami: signed-in user unknown (" + (whoErr ? "request failed: " + whoErr : "HTTP " + who.status) + "); awaiting-reply decision skipped");
await L("whoami " + out.me);

// BEGIN pure
const formatBody = (c) => {
  const kind = c.msgtype === "m.image" ? "image" : c.msgtype === "m.video" ? "video" : c.msgtype === "m.file" ? "file" : "text";
  return { kind, body: kind === "text" ? String(c.body || "") : "[" + kind + (c.url ? " " + c.url : "") + (c.body ? " " + c.body : "") + "]" };
};
const isEdit = (ev) => !!(ev && ev.content && ev.content["m.relates_to"] && ev.content["m.relates_to"].rel_type === "m.replace");
const classifyRoom = (events, me, sinceMs) => {
  const msgs = (events || []).filter((ev) => ev && ev.type === "m.room.message").reverse().sort((a, b) => a.origin_server_ts - b.origin_server_ts);
  const originals = msgs.filter((ev) => !isEdit(ev));
  const newest = originals.length ? originals[originals.length - 1] : null;
  return { newest, fresh: msgs.filter((ev) => ev.origin_server_ts > sinceMs), awaiting: !!me && !!newest && newest.sender !== me };
};
const processRoom = async (get, roomId, ctx, out) => {
  const room = { roomId, with: [], group: false, newest: null, messages: [] };
  let bad = false;
  let cls = null;
  try {
    const enc = encodeURIComponent(roomId);
    const mem = await get("/rooms/" + enc + "/members");
    if (mem.status !== 200) { bad = true; out.errors.push("room " + roomId + ": members HTTP " + mem.status); }
    else if (!mem.json || !Array.isArray(mem.json.chunk)) { bad = true; out.errors.push("room " + roomId + ": members reply had no chunk (HTTP 200, unreadable body)"); }
    let others = 0;
    for (const ev of (mem.status === 200 && mem.json && Array.isArray(mem.json.chunk) && mem.json.chunk) || []) {
      if (ev.state_key && ev.state_key !== out.me) {
        const n = ev.content && ev.content.displayname;
        if (!ev.content || !ev.content.membership || ev.content.membership === "join") others++;
        room.with.push(await ctx.nameOf(ev.state_key, n));
      }
    }
    room.group = others > 1;
    const seen = [];
    let from = null, fetched = 0, stop = false, haveOriginal = false, more = false;
    while (!stop && fetched < ctx.limit) {
      const q = "/rooms/" + enc + "/messages?dir=b&limit=50" + (from ? "&from=" + encodeURIComponent(from) : "");
      const m = await get(q);
      if (m.status !== 200) { bad = true; out.errors.push("room " + roomId + ": messages HTTP " + m.status); break; }
      if (!m.json || !Array.isArray(m.json.chunk)) { bad = true; out.errors.push("room " + roomId + ": messages reply had no chunk (HTTP 200, unreadable body)"); break; }
      const chunk = m.json.chunk;
      if (!chunk.length) { more = false; break; }
      let atBoundary = false;
      for (const ev of chunk) {
        fetched++;
        if (ev.type !== "m.room.message") continue;
        seen.push(ev);
        if (!isEdit(ev)) haveOriginal = true;
        if (ev.origin_server_ts <= ctx.sinceMs) atBoundary = true;
      }
      if (atBoundary && haveOriginal) stop = true;
      from = m.json && m.json.end;
      more = !!from;
      if (!from) break;
    }
    if (!haveOriginal && fetched >= ctx.limit) { bad = true; out.errors.push("room " + roomId + ": limit reached before an original message (" + ctx.limit + " events read)"); }
    else if (ctx.sinceMs > 0 && !stop && more && fetched >= ctx.limit && !bad) { bad = true; out.errors.push("room " + roomId + ": limit reached before the watermark; " + seen.length + " messages listed, older new messages not read"); }
    cls = classifyRoom(seen, out.me, ctx.sinceMs);
    for (const ev of cls.fresh) {
      const f = formatBody(ev.content || {});
      room.messages.push({ ts: new Date(ev.origin_server_ts).toISOString(), sender: await ctx.nameOf(ev.sender), isMe: ev.sender === out.me, kind: f.kind, body: f.body });
    }
    if (cls.newest) {
      room.newest = { ts: new Date(cls.newest.origin_server_ts).toISOString(), sender: await ctx.nameOf(cls.newest.sender), isMe: cls.newest.sender === out.me };
      if (cls.awaiting) out.unanswered.push({ roomId, with: room.with, group: room.group, counterpart: room.newest.sender, ts: room.newest.ts, ageHours: Math.round(((ctx.nowMs || Date.now()) - cls.newest.origin_server_ts) / 360000) / 10, isMe: false, body: formatBody(cls.newest.content || {}).body });
    }
  } catch (e) {
    bad = true;
    out.errors.push("room " + roomId + ": " + (e && e.message || e));
  }
  if (bad) out.unreadable.push(roomId);
  out.chat.push(room);
  return room;
};
const readInvites = async (get, me, nowMs) => {
  const filter = { room: { timeline: { limit: 1 }, state: { types: [] }, ephemeral: { types: [] }, account_data: { types: [] } }, presence: { types: [] }, account_data: { types: [] } };
  const r = await get("/sync?timeout=0&set_presence=offline&filter=" + encodeURIComponent(JSON.stringify(filter)));
  if (r.status !== 200 || !r.json) return { ok: false, status: r.status, items: [] };
  const inv = (r.json.rooms && r.json.rooms.invite) || {};
  const items = [];
  for (const id of Object.keys(inv)) {
    const evs = (inv[id] && inv[id].invite_state && inv[id].invite_state.events) || [];
    const mine = evs.filter((e) => e && e.type === "m.room.member" && e.content && e.content.membership === "invite" && (!me || e.state_key === me));
    const stamped = mine.filter((e) => typeof e.origin_server_ts === "number");
    const ie = stamped.length ? stamped[stamped.length - 1] : (mine.length ? mine[mine.length - 1] : null);
    const sender = ie ? ie.sender : null;
    const sm = evs.find((e) => e && e.type === "m.room.member" && e.state_key === sender && e.content && e.content.displayname);
    const msgs = evs.filter((e) => e && e.type === "m.room.message");
    const t = ie && typeof ie.origin_server_ts === "number" ? ie.origin_server_ts : null;
    items.push({ roomId: id, inviter: sm ? sm.content.displayname : sender, ts: t === null ? null : new Date(t).toISOString(), ageHours: t === null ? null : Math.round(((nowMs || Date.now()) - t) / 360000) / 10, body: msgs.length ? formatBody(msgs[msgs.length - 1].content || {}).body : "" });
  }
  items.sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  return { ok: true, status: r.status, items };
};
const oneLine = (v) => String(v).replace(/[\s\u0085\u001c-\u001e]+/g, " ").trim();
const threadPath = (postId, sub) => "/comments/" + postId + (sub ? "/_/" + sub : "") + ".json?raw_json=1&sort=new&limit=500";
const threadIdOk = (s) => typeof s === "string" && /^[a-z0-9]+$/.test(s);
const threadFirstLine = (body) => {
  for (const l of String(body || "").split("\n")) {
    const t = oneLine(l);
    if (t) return t.slice(0, 200);
  }
  return "";
};
const threadIsListing = (j) => Array.isArray(j) && j.length === 2 && !!j[0] && !!j[0].data && Array.isArray(j[0].data.children) && !!j[0].data.children[0] && !!j[0].data.children[0].data && !!j[1] && !!j[1].data && Array.isArray(j[1].data.children);
const threadNotRead = (postId, errors) => ({ postId, sub: null, read: false, complete: false, numComments: null, seen: 0, comments: [], newCount: 0, lateCount: 0, editedCount: 0, newest: null, stubs: { found: 0, followed: 0, left: 0 }, seeded: false, seedWindow: false, errors: (errors || []).map(oneLine) });
const threadWithErrors = (tr, errs) => {
  const more = (errs || []).map(oneLine);
  if (!more.length) return tr;
  const errors = tr.errors.concat(more);
  return Object.assign({}, tr, { errors, complete: false });
};
const classifyThreadComment = (c, w) => {
  const sinceMs = w && w.sinceMs ? w.sinceMs : 0;
  const checkedMs = w && typeof w.checkedMs === "number" && !Number.isNaN(w.checkedMs) ? w.checkedMs : sinceMs;
  if (!sinceMs) return "new";
  if (c.createdMs > sinceMs) return "new";
  if (!(c.firstSeenMs <= checkedMs)) return "late";
  if (c.editedMs !== null && c.editedMs !== undefined && c.editedMs > checkedMs - 300000) return "edited";
  return null;
};
const applyThreadState = (prevState, recorded, postId, fetchedAtISO, checkedMs) => {
  const seeded = !prevState || typeof prevState !== "object" || prevState.postId !== postId || !prevState.ids || typeof prevState.ids !== "object" || Array.isArray(prevState.ids);
  const ids = {};
  if (!seeded) {
    for (const k of Object.keys(prevState.ids)) {
      const v = prevState.ids[k];
      if (threadIdOk(k) && typeof v === "string" && !Number.isNaN(Date.parse(v))) ids[k] = v;
    }
  }
  const seedWindow = seeded && typeof checkedMs === "number" && Number.isFinite(checkedMs);
  for (const c of recorded) {
    if (!threadIdOk(c.id)) continue;
    if (seeded) ids[c.id] = seedWindow && !(Date.parse(c.ts) <= checkedMs - 14 * 86400000) ? fetchedAtISO : c.ts;
    else if (!Object.prototype.hasOwnProperty.call(ids, c.id)) ids[c.id] = fetchedAtISO;
  }
  return { state: { postId, ids }, seeded, seedWindow };
};
const threadWalkAll = async (tget, postId, c, st) => {
  const now = typeof c.now === "function" ? c.now : Date.now;
  const maxFollow = typeof c.maxFollow === "number" ? c.maxFollow : 10;
  const start = now();
  const deadlineAt = typeof c.deadlineAt === "number" ? c.deadlineAt : start + (typeof c.deadlineMs === "number" ? c.deadlineMs : 60000);
  const deadlineMs = typeof c.deadlineMs === "number" ? c.deadlineMs : deadlineAt - start;
  const errors = st.errors;
  if (now() + 1000 > deadlineAt) { errors.push("thread: time budget of " + deadlineMs + " ms used up before the first request"); return; }
  let first;
  try { first = await tget(threadPath(postId)); } catch (e) { errors.push("thread: request failed: " + (e && e.message || e)); return; }
  if (!first || first.status !== 200) { errors.push("thread: HTTP " + (first ? first.status : 0)); return; }
  if (!threadIsListing(first.json)) { errors.push("thread: reply was not a comment listing (HTTP 200, unreadable body; signed out?)"); return; }
  const post = first.json[0].data.children[0].data;
  if (post.id !== postId) { errors.push("thread: reply is for post " + String(post.id).slice(0, 40) + ", not " + postId); return; }
  st.read = true;
  st.post = post;
  const recorded = st.recorded;
  const stubs = st.stubs;
  const roots = new Set();
  const queued = new Set();
  const queue = [];
  const enqueue = (kind, id) => { const k = kind + ":" + id; if (queued.has(k)) return; queued.add(k); queue.push({ kind, id }); stubs.found++; };
  const walk = (lst, where, selfSubtree) => {
    const ld = lst.data;
    if (ld.after !== null && ld.after !== undefined) errors.push("thread: " + where + ": listing has more pages (after " + String(ld.after).slice(0, 40) + ")");
    for (const ch of ld.children) {
      if (!ch || typeof ch !== "object" || !ch.data || typeof ch.data !== "object") { errors.push("thread: " + where + ": child without data"); continue; }
      const d = ch.data;
      if (ch.kind === "t1") {
        if (!threadIdOk(d.id)) { errors.push("thread: " + where + ": comment without a usable id"); continue; }
        if (typeof d.created_utc !== "number" || !Number.isFinite(d.created_utc)) errors.push("thread: comment " + d.id + ": created_utc is not a number");
        else if (!recorded.has(d.id)) recorded.set(d.id, d);
        const rp = d.replies;
        if (rp === "" || rp === null || rp === undefined) continue;
        if (typeof rp === "object" && rp.data && typeof rp.data === "object" && Array.isArray(rp.data.children)) walk(rp, "replies of " + d.id, selfSubtree);
        else errors.push("thread: comment " + d.id + ": unreadable replies");
      } else if (ch.kind === "more") {
        if (!Array.isArray(d.children)) { errors.push("thread: " + where + ": stub without a children list"); stubs.left++; continue; }
        if (d.id === "_" && d.children.length) { errors.push("thread: " + where + ": continue stub with a children list"); stubs.left++; }
        else if (d.id === "_" || !d.children.length) {
          const pid = typeof d.parent_id === "string" ? d.parent_id : "";
          if (!pid.startsWith("t1_")) { errors.push("thread: stub without a comment parent"); stubs.left++; }
          else if (!threadIdOk(pid.slice(3))) { errors.push("thread: " + where + ": stub parent id not usable"); stubs.left++; }
          else if (pid.slice(3) === selfSubtree) { errors.push("thread: subtree " + selfSubtree + ": still cut after its own follow-up"); stubs.left++; }
          else enqueue("subtree", pid.slice(3));
        } else {
          for (const k of d.children) {
            if (threadIdOk(k)) enqueue("comment", k);
            else { errors.push("thread: " + where + ": stub child id not usable"); stubs.left++; }
          }
        }
      } else {
        errors.push("thread: " + where + ": unknown child kind " + String(ch.kind).slice(0, 20));
      }
    }
  };
  walk(first.json[1], "top", null);
  const skippable = (q) => (q.kind === "comment" ? recorded.has(q.id) : roots.has(q.id));
  let requests = 0;
  let stop = null;
  while (queue.length) {
    if (skippable(queue[0])) { queue.shift(); stubs.found--; continue; }
    if (requests >= maxFollow) { stop = "cap of " + maxFollow + " requests"; break; }
    if (now() + 1000 > deadlineAt) { stop = "time budget of " + deadlineMs + " ms"; break; }
    const q = queue.shift();
    requests++;
    let r = null;
    let why = null;
    try { r = await tget(threadPath(postId, q.id)); } catch (e) { why = "request failed: " + (e && e.message || e); }
    if (!why && (!r || r.status !== 200)) why = "HTTP " + (r ? r.status : 0);
    if (!why && !threadIsListing(r.json)) why = "reply was not a comment listing (HTTP 200, unreadable body)";
    if (!why && r.json[0].data.children[0].data.id !== postId) why = "reply is for post " + String(r.json[0].data.children[0].data.id).slice(0, 40);
    if (!why && !r.json[1].data.children.some((x) => x && x.kind === "t1" && x.data && x.data.id === q.id)) why = "comment not returned";
    if (why) { errors.push("thread: subtree " + q.id + ": " + why); stubs.left++; continue; }
    if (q.kind === "subtree") roots.add(q.id);
    stubs.followed++;
    walk(r.json[1], "subtree " + q.id, q.kind === "subtree" ? q.id : null);
  }
  if (stop) {
    const rest = queue.filter((q) => !skippable(q));
    stubs.found -= queue.length - rest.length;
    if (rest.length) { stubs.left += rest.length; errors.push("thread: " + rest.length + " subtree reads not done (" + stop + ")"); }
  }
  if (!errors.length && typeof post.num_comments === "number" && Number.isFinite(post.num_comments) && recorded.size + 5 < post.num_comments * 0.8) errors.push("thread: only " + recorded.size + " of " + post.num_comments + " reported comments were read");
};
const threadFinish = (postId, c, st) => {
  const post = st.post;
  const recorded = st.recorded;
  const sinceMs = c.sinceMs || 0;
  const all = [];
  for (const d of recorded.values()) {
    const created = d.created_utc * 1000;
    const edited = typeof d.edited === "number" && Number.isFinite(d.edited) && d.edited > 0 ? d.edited * 1000 : null;
    const pid = typeof d.parent_id === "string" ? d.parent_id : "";
    const author = typeof d.author === "string" && d.author ? d.author : "[deleted]";
    all.push({ created, edited, c: { id: d.id, author, ts: new Date(created).toISOString(), editedTs: edited === null ? null : new Date(edited).toISOString(), parentId: pid.replace(/^t[0-9]_/, "") || null, parentAuthor: null, topLevel: pid.startsWith("t3_"), isMe: !!c.meName && author.toLowerCase() === String(c.meName).toLowerCase(), firstLine: threadFirstLine(d.body), body: typeof d.body === "string" ? d.body : "", permalink: typeof d.permalink === "string" && d.permalink ? "https://www.reddit.com" + d.permalink : null } });
  }
  for (const x of all) {
    const p = x.c.topLevel || !x.c.parentId ? null : recorded.get(x.c.parentId);
    x.c.parentAuthor = p ? (typeof p.author === "string" && p.author ? p.author : "[deleted]") : null;
  }
  const byId = (a, b) => (a.c.id < b.c.id ? -1 : a.c.id > b.c.id ? 1 : 0);
  all.sort((a, b) => a.created - b.created || byId(a, b));
  const applied = c.useState ? applyThreadState(c.prevState || null, all.map((x) => ({ id: x.c.id, ts: x.c.ts })), postId, c.fetchedAt || new Date().toISOString(), c.checkedMs) : null;
  const state = applied ? applied.state : null;
  const comments = [];
  let newCount = 0, lateCount = 0, editedCount = 0;
  for (const x of all) {
    const firstSeenMs = state ? Date.parse(state.ids[x.c.id]) : x.created;
    const kind = classifyThreadComment({ createdMs: x.created, editedMs: x.edited, firstSeenMs }, { sinceMs, checkedMs: c.checkedMs });
    if (!kind) continue;
    comments.push(Object.assign({ kind }, x.c));
    if (kind === "new") newCount++;
    else if (kind === "late") lateCount++;
    else editedCount++;
  }
  const last = all.length ? all[all.length - 1] : null;
  return { postId, sub: typeof post.subreddit === "string" && post.subreddit ? post.subreddit : null, read: true, complete: st.errors.length === 0, numComments: typeof post.num_comments === "number" && Number.isFinite(post.num_comments) ? post.num_comments : null, seen: all.length, since: sinceMs ? new Date(sinceMs).toISOString() : null, comments, newCount, lateCount, editedCount, newest: last ? { id: last.c.id, ts: last.c.ts, author: last.c.author } : null, stubs: st.stubs, seeded: !!(applied && applied.seeded), seedWindow: !!(applied && applied.seedWindow), state, errors: st.errors.map(oneLine) };
};
const readThread = async (tget, postId, ctx) => {
  const c = ctx || {};
  const st = { read: false, post: null, errors: [], recorded: new Map(), stubs: { found: 0, followed: 0, left: 0 } };
  try {
    await threadWalkAll(tget, postId, c, st);
    if (!st.read) return threadNotRead(postId, st.errors);
    return threadFinish(postId, c, st);
  } catch (e) {
    st.errors.push("thread: " + (e && e.message || e));
    if (!st.read) return threadNotRead(postId, st.errors);
    try { return threadFinish(postId, c, st); } catch (e2) { st.errors.push("thread: " + (e2 && e2.message || e2)); return Object.assign(threadNotRead(postId, st.errors), { read: true, since: c.sinceMs ? new Date(c.sinceMs).toISOString() : null }); }
  }
};
const chatErrorsOf = (out) => out.errors.filter((e) => !(out.inboxErrors || []).includes(e) && !(out.threadErrors || []).includes(e));
const chatComplete = (out) => !!out.me && !out.roomListFailed && out.unreadable.length === 0 && out.pendingChecked && chatErrorsOf(out).length === 0;
const renderSummary = (out, ctx) => {
  const lines = [];
  const newestChat = out.chat.map((r) => r.newest && r.newest.ts).filter(Boolean).sort().pop() || null;
  const newestInbox = out.inbox.map((i) => i.ts).sort().pop() || null;
  lines.push("Reddit DM check — fetched " + out.fetchedAt + " as " + (ctx.meName || out.me || "unknown user") + (ctx.since ? " — events newer than " + ctx.since : " — full read"));
  const active = out.chat.filter((r) => r.messages.length);
  lines.push("Chat: " + out.chat.length + " rooms, " + active.length + " with new messages, newest event " + (newestChat || "n/a"));
  for (const r of active) {
    lines.push("");
    lines.push("## Chat with " + (r.with.map(oneLine).join(", ") || "(unknown)") + (r.group ? " (group)" : "") + "  [" + r.roomId + "]");
    for (const m of r.messages) lines.push("- " + m.ts + "  " + oneLine(m.sender) + (m.isMe ? " (me)" : "") + ": " + oneLine(m.body));
  }
  lines.push("");
  let hdr = "## Awaiting reply (newest message is from the other party, regardless of the watermark): " + out.unanswered.length + " of " + out.chat.length + " rooms";
  if (!out.me) hdr += " — NOT DECIDED: signed-in user unknown";
  else if (out.roomListFailed) hdr += " — INCOMPLETE: room list could not be read";
  else if (out.unreadable.length) hdr += " — INCOMPLETE: " + out.unreadable.length + " of " + out.chat.length + " rooms could not be read (" + out.unreadable.map((x) => x.slice(0, 8)).join(", ") + ")";
  lines.push(hdr);
  for (const u of out.unanswered) lines.push("- " + (u.with.map(oneLine).join(", ") || oneLine(u.counterpart)) + (u.group ? " (group)" : "") + "  [" + u.roomId + "]  newest " + u.ts + " (" + u.ageHours + " h ago): " + oneLine(u.body).slice(0, 200));
  lines.push("");
  if (!out.pendingChecked) lines.push("## Pending chat requests: NOT CHECKED (invite read failed; look at reddit.com/chat by eye)");
  else {
    lines.push("## Pending chat requests (invites, not joined or accepted): " + out.pending.length);
    for (const p of out.pending) lines.push("- " + (p.inviter ? oneLine(p.inviter) : "unknown") + "  [" + p.roomId + "]  invited " + (p.ts || "n/a") + (p.ageHours === null ? "" : " (" + p.ageHours + " h ago)") + (p.body ? ": " + oneLine(p.body).slice(0, 200) : ""));
  }
  lines.push("");
  lines.push("Inbox (PMs, comment replies, mentions): " + out.inbox.length + " new, newest " + (newestInbox || "n/a") + ((out.inboxErrors || []).length ? " — NOT READ" : ""));
  for (const i of out.inbox) lines.push("- " + i.ts + "  " + i.kind + " from u/" + oneLine(i.author) + (i.subreddit ? " in r/" + oneLine(i.subreddit) : "") + (i.subject ? " — " + oneLine(i.subject) : "") + (i.permalink ? " — " + oneLine(i.permalink) : "") + "\n  " + oneLine(i.body).slice(0, 400));
  if (out.thread) {
    const t = out.thread;
    lines.push("");
    if (!t.read) {
      lines.push("## Thread " + t.postId + ": NOT READ");
      lines.push("Thread watermark: HOLD (not read)");
    } else {
      let th = "## Thread " + t.postId + (t.sub ? " (r/" + oneLine(t.sub) + ")" : "") + ": " + t.newCount + " new" + (t.since ? ", " + (t.lateCount || 0) + " late, " + t.editedCount + " edited since " + t.since : " — full read") + " — " + t.seen + " comments read (" + (t.numComments == null ? "n/a" : t.numComments) + " reported)";
      const left = (t.stubs && t.stubs.left) || 0;
      if (!t.complete) th += " — INCOMPLETE: " + (left ? left + " subtree reads not done" : "parts of the thread were unreadable, see Thread problem");
      lines.push(th);
      if (t.seedWindow) lines.push("Thread note: seen-list rebuilt; comments posted in the 14 days before the last processed read are listed as late once");
      for (const c of t.comments) {
        const where = c.topLevel ? "top-level" : "reply to " + oneLine(c.parentId) + (c.parentAuthor ? " u/" + oneLine(c.parentAuthor) : "");
        const tag = c.kind === "edited" && c.editedTs ? " (edited " + c.editedTs + ")" : c.kind === "late" ? " (late: posted before the watermark, first seen now)" : "";
        lines.push("- " + c.ts + "  u/" + oneLine(c.author) + (c.isMe ? " (me)" : "") + "  [" + oneLine(c.id) + "]  " + where + tag + ": " + oneLine(c.firstLine));
        if (c.permalink) lines.push("  " + oneLine(c.permalink));
        const full = oneLine(c.body || "");
        if (full !== c.firstLine) lines.push("  text: " + (full.length > 1500 ? full.slice(0, 1500) + " … (cut, " + full.length + " chars)" : full));
      }
      if (!t.complete) lines.push("Thread watermark: HOLD (incomplete read)");
      else lines.push("Thread newest comment: " + (t.newest ? oneLine(t.newest.id) + " " + t.newest.ts + " u/" + oneLine(t.newest.author) : "none"));
    }
  }
  const chatErrs = chatErrorsOf(out);
  if (chatErrs.length) { lines.push(""); lines.push("Errors: " + chatErrs.join(" | ")); }
  if ((out.inboxErrors || []).length) { lines.push(""); lines.push("Inbox problem: " + out.inboxErrors.join(" | ")); }
  if ((out.threadErrors || []).length) { lines.push(""); lines.push("Thread problem: " + out.threadErrors.map(oneLine).join(" | ")); }
  lines.push("");
  lines.push("Newest event overall: " + (out.newest || "n/a"));
  return lines.join("\n");
};
// END pure

const nameCache = {};
const displayName = async (uid, hint) => {
  if (hint) nameCache[uid] = hint;
  if (nameCache[uid]) return nameCache[uid];
  const p = await get("/profile/" + encodeURIComponent(uid) + "/displayname");
  nameCache[uid] = (p.json && p.json.displayname) || uid;
  return nameCache[uid];
};

let rooms;
try { rooms = await get("/joined_rooms"); } catch (e) { rooms = { status: 0, json: null, text: "", err: e && e.message || String(e) }; }
if (rooms.err) { out.roomListFailed = true; out.errors.push("joined_rooms: request failed: " + rooms.err); }
else if (rooms.status !== 200) { out.roomListFailed = true; out.errors.push("joined_rooms HTTP " + rooms.status); }
else if (!rooms.json || !Array.isArray(rooms.json.joined_rooms)) { out.roomListFailed = true; out.errors.push("joined_rooms: reply had no joined_rooms list (HTTP 200, unreadable body)"); }
const roomIds = (rooms.json && Array.isArray(rooms.json.joined_rooms) && rooms.json.joined_rooms) || [];
await L("rooms " + roomIds.length);

const rctx = { limit: CFG.limit, sinceMs, nameOf: displayName };
for (const roomId of roomIds) {
  const room = await processRoom(get, roomId, rctx, out);
  await L("room " + roomId.slice(0, 12) + " with=" + room.with.join(",") + " new=" + room.messages.length);
}

try {
  const inv = await readInvites(get, out.me, Date.now());
  if (inv.ok) { out.pendingChecked = true; out.pending = inv.items; }
  else out.errors.push("pending requests: /sync HTTP " + inv.status);
  await L("pending " + inv.items.length);
} catch (e) {
  out.errors.push("pending requests: " + (e && e.message || e));
}

// Legacy inbox: private messages (t4), comment replies and mentions (t1).
try {
  const inboxMs = CFG.inboxTimeoutMs || 30000;
  const inboxRead = page.evaluate("(async () => { const r = await fetch(\"/message/inbox.json?raw_json=1&limit=50\", {credentials: \"include\"}); return r.status + \"\\n\" + (await r.text()); })()");
  const txt = await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("inbox read timed out after " + inboxMs + " ms")), inboxMs); Promise.resolve(inboxRead).then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });
  const nl = txt.indexOf("\n");
  const status = txt.slice(0, nl);
  if (status !== "200") throw new Error("inbox.json HTTP " + status);
  const j = JSON.parse(txt.slice(nl + 1));
  for (const ch of (j.data && j.data.children) || []) {
    const d = ch.data || {};
    const ts = (d.created_utc || 0) * 1000;
    if (ts <= sinceMs) continue;
    out.inbox.push({
      ts: new Date(ts).toISOString(),
      kind: ch.kind === "t4" ? "pm" : (d.type === "username_mention" ? "mention" : "comment_reply"),
      author: d.author,
      subject: d.subject || d.link_title || null,
      subreddit: d.subreddit || null,
      permalink: d.context ? "https://www.reddit.com" + d.context : (d.id && ch.kind === "t4" ? "https://www.reddit.com/message/messages/" + d.id : null),
      unread: !!d.new,
      body: String(d.body || ""),
    });
  }
  out.inbox.sort((a, b) => a.ts.localeCompare(b.ts));
  await L("inbox new=" + out.inbox.length);
} catch (e) {
  const msg = "inbox: " + (e && e.message || e);
  out.errors.push(msg);
  out.inboxErrors.push(msg);
}

// Thread read (only with CFG.thread): GET-only, same-origin from the chat page. Never changes the exit code.
if (CFG.thread) {
  out.thread = null;
  out.threadErrors = [];
  try {
    const leftMs = typeof CFG.timeout === "number" && CFG.timeout > 0 ? CFG.timeout * 1000 - (Date.now() - runStartMs) - 15000 : 60000;
    let tr;
    if (leftMs < 25000) {
      tr = threadNotRead(CFG.thread, ["thread: skipped, " + Math.max(0, Math.floor((leftMs + 15000) / 1000)) + " s left before the run's time limit"]);
    } else {
      const deadlineMs = Math.min(60000, leftMs);
      const deadlineAt = Date.now() + deadlineMs;
      const threadMs = CFG.threadTimeoutMs || 20000;
      const race = (p, ms, what) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error(what + " timed out after " + ms + " ms")), ms); Promise.resolve(p).then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });
      const tget = async (path) => {
        const ms = Math.max(1, Math.min(threadMs, deadlineAt - Date.now()));
        const ev = page.evaluate("(async () => { const r = await fetch(" + JSON.stringify(path) + ", {credentials: \"include\"}); return r.status + \"\\n\" + (await r.text()); })()");
        const txt = String(await race(ev, ms, "thread read"));
        const nl = txt.indexOf("\n");
        const body = nl < 0 ? txt : txt.slice(nl + 1);
        const status = nl < 0 ? 0 : Number(txt.slice(0, nl));
        let j = null;
        try { j = JSON.parse(body); } catch (e) {}
        return { status, json: j, text: body.slice(0, 200) };
      };
      let threadMe = null;
      try { threadMe = out.me ? (nameCache[out.me] || await race(displayName(out.me), Math.max(1, Math.min(8000, deadlineAt - Date.now())), "name lookup")) : null; } catch (e) { threadMe = null; }
      if (threadMe && String(threadMe).startsWith("@")) threadMe = null;
      const stateErrs = [];
      let prevState = null;
      if (CFG.threadState) {
        let rawState = null;
        try { rawState = await fs.readFile(CFG.threadState, "utf8"); } catch (e) { if (!(e && e.code === "ENOENT")) stateErrs.push("thread: seen-list unreadable, rebuilt (" + (e && e.message || e) + ")"); }
        if (rawState !== null) {
          try {
            const ps = JSON.parse(rawState);
            if (!ps || typeof ps !== "object" || Array.isArray(ps) || typeof ps.postId !== "string" || !ps.ids || typeof ps.ids !== "object" || Array.isArray(ps.ids)) throw new Error("not a seen-list object");
            prevState = ps;
          } catch (e) { stateErrs.push("thread: seen-list unreadable, rebuilt (" + (e && e.message || e) + ")"); }
        }
      }
      tr = await readThread(tget, CFG.thread, { sinceMs: threadSinceMs, checkedMs: threadCheckedMs === null ? undefined : threadCheckedMs, meName: threadMe, deadlineMs, deadlineAt, useState: !!CFG.threadState, prevState, fetchedAt: out.fetchedAt });
      if (CFG.threadState && tr.read && tr.state) {
        const tmp = CFG.threadState + ".tmp-" + Date.now();
        try { await fs.writeFile(tmp, JSON.stringify(tr.state, null, 2) + "\n"); await fs.rename(tmp, CFG.threadState); }
        catch (e) { stateErrs.push("thread: seen-list not saved (" + (e && e.message || e) + ")"); try { await fs.unlink(tmp); } catch (e2) {} }
      }
      tr = threadWithErrors(tr, stateErrs);
    }
    for (const e of tr.errors) { out.errors.push(e); out.threadErrors.push(e); }
    const tshow = Object.assign({}, tr);
    delete tshow.errors;
    delete tshow.state;
    out.thread = tshow;
    await L("thread seen=" + tr.seen + " new=" + tr.newCount + " late=" + (tr.lateCount || 0) + " complete=" + tr.complete);
  } catch (e) {
    const msg = oneLine("thread: " + (e && e.message || e));
    out.errors.push(msg);
    out.threadErrors.push(msg);
    const nr = threadNotRead(CFG.thread);
    delete nr.errors;
    out.thread = nr;
  }
}

const newestChat = out.chat.map((r) => r.newest && r.newest.ts).filter(Boolean).sort().pop() || null;
const newestInbox = out.inbox.map((i) => i.ts).sort().pop() || null;
out.newest = [newestChat, newestInbox].filter(Boolean).sort().pop() || null;

out.chatComplete = chatComplete(out);
out.complete = out.errors.length === 0;
if (!CFG.summary) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(renderSummary(out, { since: CFG.since, meName: nameCache[out.me] || out.me }));
}
await L("done");
exiting = true;
process.exit(0);
} catch (e) {
  if (exiting) throw e;
  console.error("fetch-dms unexpected failure: " + (e && e.message || e));
  process.exit(4);
}
