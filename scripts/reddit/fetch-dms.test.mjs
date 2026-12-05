// Plain-node tests for the pure block of fetch-dms.mjs.  Run: node --test scripts/reddit/fetch-dms.test.mjs
// The block between "// BEGIN pure" and "// END pure" is read straight out of fetch-dms.mjs
// (the file ego-browser consumes flattened), so the tested code cannot drift from the shipped code.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const src = readFileSync(fileURLToPath(new URL("./fetch-dms.mjs", import.meta.url)), "utf8");
const m = src.match(/^\/\/ BEGIN pure\n([\s\S]*?)^\/\/ END pure$/m);
assert.ok(m, "pure block markers missing in fetch-dms.mjs");
const { classifyRoom, formatBody, processRoom, readInvites, renderSummary, chatComplete, readThread, threadFirstLine, classifyThreadComment, applyThreadState, threadNotRead } = new Function(m[1] + "; return { classifyRoom, formatBody, processRoom, readInvites, renderSummary, chatComplete, readThread, threadFirstLine, classifyThreadComment, applyThreadState, threadNotRead };")();

const ME = "@me:reddit.com", THEM = "@them:reddit.com";
const msg = (sender, iso, body, extra) => ({ type: "m.room.message", sender, origin_server_ts: Date.parse(iso), content: Object.assign({ msgtype: "m.text", body }, extra || {}) });
const edit = (sender, iso, body) => msg(sender, iso, "* " + body, { "m.relates_to": { rel_type: "m.replace", event_id: "$orig" } });

// Fake Matrix getter. pages: array of chunks (newest-first), each linked by an `end` token.
// opts: membersStatus, messagesStatus (for page index >= failFrom), members (array of ids).
const fakeGet = (pages, opts) => {
  const o = opts || {};
  const calls = [];
  const get = async (p) => {
    calls.push(p);
    if (p.includes("/members")) {
      if (o.membersStatus && o.membersStatus !== 200) return { status: o.membersStatus, json: null, text: "" };
      if (o.membersNoChunk) return { status: 200, json: null, text: "<html>" };
      const ids = o.members || [ME, THEM];
      return { status: 200, json: { chunk: ids.map((id) => ({ state_key: id, content: { membership: "join", displayname: id.slice(1, 5) } })) }, text: "" };
    }
    const fm = p.match(/[?&]from=([^&]+)/);
    const idx = fm ? Number(decodeURIComponent(fm[1]).replace("t", "")) : 0;
    if (o.messagesStatus && idx >= (o.failFrom || 0)) return { status: o.messagesStatus, json: null, text: "" };
    if (o.messagesNoChunk) return { status: 200, json: { note: "no chunk here" }, text: "" };
    const chunk = pages[idx] || [];
    return { status: 200, json: { chunk, end: idx + 1 < pages.length ? "t" + (idx + 1) : undefined }, text: "" };
  };
  get.calls = calls;
  return get;
};
const newOut = (me) => ({ fetchedAt: "2026-11-13T00:00:00.000Z", since: null, me, chat: [], unanswered: [], pending: [], pendingChecked: true, unreadable: [], roomListFailed: false, complete: false, chatComplete: false, inbox: [], errors: [], inboxErrors: [] });
const nameOf = async (uid, hint) => hint || uid.slice(1, 5);
const run = async (pages, since, o) => {
  const out = newOut((o && "me" in o) ? o.me : ME);
  const get = fakeGet(pages, o);
  const room = await processRoom(get, "!room:reddit.com", { limit: (o && o.limit) || 200, sinceMs: since ? Date.parse(since) : 0, nameOf, nowMs: Date.parse("2026-11-13T12:00:00Z") }, out);
  return { out, room, get };
};

test("12 Nov case via the loop: only message from the other party, older than since -> awaiting, not in new", async () => {
  const { out, room } = await run([[msg(THEM, "2026-11-12T13:23:22Z", "hi, quick question")]], "2026-11-12T13:42:00Z");
  assert.equal(out.unanswered.length, 1);
  assert.equal(out.unanswered[0].body, "hi, quick question");
  assert.equal(room.messages.length, 0);
  assert.equal(out.errors.length, 0);
});

test("paging stops at --since on the second page and does not read a third", async () => {
  const p0 = [msg(THEM, "2026-11-12T15:00:00Z", "c"), msg(ME, "2026-11-12T14:00:00Z", "b")];
  const p1 = [msg(THEM, "2026-11-12T13:00:00Z", "a"), msg(ME, "2026-11-12T09:00:00Z", "older")];
  const p2 = [msg(THEM, "2026-11-01T09:00:00Z", "ancient")];
  const { room, get } = await run([p0, p1, p2], "2026-11-12T12:00:00Z");
  assert.deepEqual(room.messages.map((x) => x.body), ["a", "b", "c"]);
  assert.equal(get.calls.filter((c) => c.includes("/messages")).length, 2);
});

test("--limit cuts the read: second page is never requested", async () => {
  const p0 = [msg(THEM, "2026-11-12T15:00:00Z", "c"), msg(ME, "2026-11-12T14:00:00Z", "b")];
  const p1 = [msg(THEM, "2026-11-12T13:00:00Z", "a")];
  const { room, get } = await run([p0, p1], null, { limit: 2 });
  assert.equal(get.calls.filter((c) => c.includes("/messages")).length, 1);
  assert.deepEqual(room.messages.map((x) => x.body), ["b", "c"]);
});

test("owner edits an old reply after the other party's question: still awaiting", async () => {
  const evs = [edit(ME, "2026-11-12T12:00:00Z", "fixed typo"), msg(THEM, "2026-11-12T11:00:00Z", "question?"), msg(ME, "2026-11-12T10:00:00Z", "old reply")];
  const { out, room } = await run([evs], null);
  assert.equal(out.unanswered.length, 1);
  assert.equal(out.unanswered[0].body, "question?");
  assert.equal(room.messages.length, 3, "edits still appear in the new listing, as before");
});

test("other party edits an old message after the owner's reply: not awaiting", async () => {
  const evs = [edit(THEM, "2026-11-12T12:00:00Z", "typo"), msg(ME, "2026-11-12T11:00:00Z", "my reply"), msg(THEM, "2026-11-12T10:00:00Z", "question")];
  const { out } = await run([evs], null);
  assert.equal(out.unanswered.length, 0);
});

test("429 on /messages: error recorded with room id and status, room unreadable, section marked incomplete", async () => {
  const { out, room } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { messagesStatus: 429 });
  assert.equal(out.unanswered.length, 0);
  assert.deepEqual(out.unreadable, ["!room:reddit.com"]);
  assert.match(out.errors[0], /!room:reddit\.com.*messages HTTP 429/);
  assert.equal(room.newest, null);
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.match(text, /## Awaiting reply .*0 of 1 rooms — INCOMPLETE: 1 of 1 rooms could not be read/);
  assert.match(text, /Errors: .*HTTP 429/);
});

test("/messages answering 200 without a chunk is an error and the room is unreadable, not a clean read", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { messagesNoChunk: true });
  assert.deepEqual(out.unreadable, ["!room:reddit.com"]);
  assert.match(out.errors.join("|"), /messages reply had no chunk/);
  assert.equal(chatComplete(out), false);
});

test("/members answering 200 with a non-JSON body is an error and the room is unreadable", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { membersNoChunk: true });
  assert.deepEqual(out.unreadable, ["!room:reddit.com"]);
  assert.match(out.errors.join("|"), /members reply had no chunk/);
});

test("edit at the since-boundary on a first page of reactions does not end paging before an original is seen", async () => {
  const reaction = { type: "m.reaction", sender: THEM, origin_server_ts: Date.parse("2026-11-12T11:59:30Z"), content: {} };
  const p0 = [reaction, reaction, edit(ME, "2026-11-12T11:59:00Z", "typo fix")];
  const p1 = [msg(THEM, "2026-11-12T11:00:00Z", "the question")];
  const { out, get } = await run([p0, p1], "2026-11-12T12:00:00Z");
  assert.equal(get.calls.filter((c) => c.includes("/messages")).length, 2);
  assert.equal(out.unanswered.length, 1);
  assert.equal(out.unanswered[0].body, "the question");
});

test("paging still stops at the boundary once an original has been collected", async () => {
  const p0 = [msg(THEM, "2026-11-12T11:00:00Z", "old question"), edit(ME, "2026-11-12T10:00:00Z", "x")];
  const p1 = [msg(ME, "2026-11-01T11:00:00Z", "ancient")];
  const { get } = await run([p0, p1], "2026-11-12T12:00:00Z");
  assert.equal(get.calls.filter((c) => c.includes("/messages")).length, 1);
});

test("failure on page 2 keeps page-1 decision but marks the room unreadable", async () => {
  const p0 = [msg(THEM, "2026-11-12T15:00:00Z", "q")];
  const p1 = [msg(ME, "2026-11-12T14:00:00Z", "x")];
  const { out } = await run([p0, p1], null, { messagesStatus: 500, failFrom: 1 });
  assert.equal(out.unanswered.length, 1);
  assert.equal(out.unreadable.length, 1);
});

test("members call failing (403) is recorded and the room counted unreadable", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { membersStatus: 403 });
  assert.match(out.errors[0], /members HTTP 403/);
  assert.equal(out.unreadable.length, 1);
});

test("unknown signed-in user: nothing flagged, summary says not decided", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { me: null });
  assert.equal(out.unanswered.length, 0);
  const text = renderSummary(out, { since: null, meName: null });
  assert.match(text, /NOT DECIDED: signed-in user unknown/);
});

test("same-millisecond messages: new listing keeps the old order (chunk order reversed) and newest is the chunk-first one", async () => {
  const t = "2026-11-12T10:00:00Z";
  const evs = [msg(THEM, t, "first-in-chunk"), msg(ME, t, "second-in-chunk"), msg(THEM, t, "third-in-chunk")];
  const { room } = await run([evs], null);
  assert.deepEqual(room.messages.map((x) => x.body), ["third-in-chunk", "second-in-chunk", "first-in-chunk"]);
  assert.equal(classifyRoom(evs, ME, 0).newest.content.body, "first-in-chunk");
});

test("group room is flagged", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q")]], null, { members: [ME, THEM, "@third:reddit.com"] });
  assert.equal(out.unanswered[0].group, true);
});

test("summary text carries the Awaiting section and the JSON carries unanswered", async () => {
  const { out } = await run([[msg(THEM, "2026-11-12T13:23:22Z", "hi, quick question")]], "2026-11-12T13:42:00Z");
  const text = renderSummary(out, { since: "2026-11-12T13:42:00Z", meName: "me" });
  assert.match(text, /## Awaiting reply .*: 1 of 1 rooms\n- them {2}\[!room:reddit\.com\] {2}newest 2026-11-12T13:23:22\.000Z \(22\.6 h ago\): hi, quick question/);
  assert.match(text, /## Pending chat requests \(invites, not joined or accepted\): 0/);
  const json = JSON.parse(JSON.stringify(out));
  assert.ok(Array.isArray(json.unanswered) && json.unanswered.length === 1);
  assert.ok(Array.isArray(json.pending));
});

test("readInvites lists invites with inviter, time and body, without joining; a failed sync is reported", async () => {
  const sync = { rooms: { invite: { "!inv:reddit.com": { invite_state: { events: [
    { type: "m.room.create", sender: THEM, state_key: "", content: {} },
    { type: "m.room.member", sender: THEM, state_key: THEM, content: { membership: "join", displayname: "Tester" } },
    { type: "m.room.member", sender: THEM, state_key: ME, content: { membership: "invite" }, origin_server_ts: Date.parse("2026-11-13T10:00:00Z") },
  ] } } } } };
  const paths = [];
  const ok = await readInvites(async (p) => { paths.push(p); return { status: 200, json: sync, text: "" }; }, ME, Date.parse("2026-11-13T12:00:00Z"));
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.items.map((i) => [i.roomId, i.inviter, i.ts, i.ageHours, i.body]), [["!inv:reddit.com", "Tester", "2026-11-13T10:00:00.000Z", 2, ""]]);
  assert.ok(paths.every((p) => p.startsWith("/sync?timeout=0&set_presence=offline&filter=")), "only the read-only, presence-free sync is called");
  const bad = await readInvites(async () => ({ status: 429, json: null, text: "" }), ME, 0);
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 429);
});

test("an invite without a timestamp is listed with null time and age and renders without a time", async () => {
  const sync = { rooms: { invite: { "!old:reddit.com": { invite_state: { events: [
    { type: "m.room.member", sender: THEM, state_key: THEM, content: { membership: "join", displayname: "Tester" } },
    { type: "m.room.member", sender: THEM, state_key: ME, content: { membership: "invite" } },
  ] } } } } };
  const r = await readInvites(async () => ({ status: 200, json: sync, text: "" }), ME, Date.parse("2026-11-13T12:00:00Z"));
  assert.deepEqual(r.items.map((i) => [i.roomId, i.inviter, i.ts, i.ageHours]), [["!old:reddit.com", "Tester", null, null]]);
  const out = newOut(ME);
  out.pending = r.items;
  assert.match(renderSummary(out, { since: null, meName: "me" }), /- Tester {2}\[!old:reddit\.com\] {2}invited n\/a\n/);
});

test("pending section renders NOT CHECKED when the invite read failed; room-list failure renders its header", () => {
  const out = newOut(ME);
  out.pendingChecked = false;
  out.roomListFailed = true;
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.match(text, /## Pending chat requests: NOT CHECKED/);
  assert.match(text, /## Awaiting reply .*— INCOMPLETE: room list could not be read/);
  assert.equal(chatComplete(out), false);
});

test("an inbox error is not a chat error: chatComplete stays true and the summary uses a separate Inbox problem line", () => {
  const out = newOut(ME);
  out.errors.push("inbox: inbox.json HTTP 500");
  out.inboxErrors.push("inbox: inbox.json HTTP 500");
  assert.equal(chatComplete(out), true);
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.match(text, /Inbox problem: inbox: inbox\.json HTTP 500/);
  assert.doesNotMatch(text, /^Errors:/m);
});

test("formatBody labels media", () => {
  assert.equal(formatBody({ msgtype: "m.image", url: "mxc://x", body: "a.png" }).body, "[image mxc://x a.png]");
  assert.equal(formatBody({ msgtype: "m.text", body: "hey" }).kind, "text");
});

test("classifyRoom basics: ending on my message, ordering independence, non-message events", () => {
  assert.equal(classifyRoom([msg(THEM, "2026-11-12T10:00:00Z", "q"), msg(ME, "2026-11-12T11:00:00Z", "a")], ME, 0).awaiting, false);
  const ev = [msg(ME, "2026-11-12T10:00:00Z", "a"), msg(THEM, "2026-11-12T11:00:00Z", "thanks")];
  assert.equal(classifyRoom(ev, ME, 0).awaiting, true);
  assert.equal(classifyRoom(ev.slice().reverse(), ME, 0).awaiting, true);
  assert.equal(classifyRoom([{ type: "m.room.member", sender: THEM, origin_server_ts: 5 }], ME, 0).awaiting, false);
  assert.equal(classifyRoom(undefined, ME, 0).newest, null);
});

// Runs the flattened shipped file (like fetch-dms.sh: whole-line // comments dropped, lines joined by spaces) against a fake runtime.
const SECRET = "tok-SECRET-9f3a1c";
const runFlat = async (o) => {
  const flat = src.split("\n").filter((l) => !/^[ \t]*\/\//.test(l)).join(" ");
  assert.ok(!flat.includes("\n"));
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const fn = new AsyncFunction("CFG", "taskSpace", "process", "fetch", "console", "AbortSignal", flat);
  const stdout = [], stderr = [], requests = [];
  const reply = (status, body) => ({ status, text: async () => JSON.stringify(body) });
  const fakeFetch = async (url, opts) => {
    const u = String(url);
    requests.push({ url: u, method: (opts && opts.method) || "GET", auth: opts && opts.headers && opts.headers.Authorization });
    const h = o.handlers && o.handlers(u);
    if (h) return typeof h === "function" ? h() : h;
    if (u.includes("whoami")) return reply(200, { user_id: ME });
    if (u.includes("/joined_rooms")) return reply(200, { joined_rooms: ["!r:reddit.com"] });
    if (u.includes("/members")) return reply(200, { chunk: [{ state_key: ME, content: { membership: "join" } }, { state_key: THEM, content: { membership: "join", displayname: "Them" } }] });
    if (u.includes("/messages")) return reply(200, { chunk: [msg(THEM, "2026-11-12T13:23:22Z", "hello")], end: undefined });
    if (u.includes("/sync")) return reply(200, { rooms: { invite: {} } });
    return reply(404, {});
  };
  const evals = [];
  const page = {
    goto: async () => {},
    evaluate: async (code) => {
      evals.push(String(code));
      if (String(code).includes("/comments/")) return o.threadEval ? o.threadEval(String(code)) : "404\n{\"message\":\"Not Found\",\"error\":404}";
      return String(code).includes("localStorage") ? JSON.stringify({ token: SECRET }) : (o.inboxHangs && String(code).includes("inbox.json") ? new Promise(() => {}) : (o.inbox || "200\n{\"data\":{\"children\":[]}}"));
    },
  };
  let newPageCalls = 0;
  const stalePage = { goto: async () => { throw new Error("target closed"); }, evaluate: async () => { throw new Error("target closed"); } };
  const taskSpace = async () => ({
    pages: async () => { if (o.pagesThrows) throw new Error("pages() failed"); return o.stalePage ? [stalePage] : (o.existingPages ? o.existingPages.map(() => page) : []); },
    newPage: async () => { newPageCalls++; return o.newPageIsStale ? stalePage : page; },
  });
  const realSetTimeout = globalThis.setTimeout;
  globalThis.setTimeout = (f) => realSetTimeout(f, 0);
  let exitCode = null;
  let logCalls = 0;
  const con = { log: (x) => { logCalls++; if (o.logThrows && logCalls === 1) throw new Error("boom in log"); stdout.push(String(x)); }, error: (x) => stderr.push(String(x)) };
  try {
    const cfg = Object.assign({ space: 1, since: o.since === undefined ? "2026-11-12T13:42:00Z" : o.since, limit: 200, summary: o.summary !== false, log: null }, o.cfg || {});
    if (o.cfgHook) o.cfgHook(cfg);
    await fn(cfg, taskSpace, { exit: (c) => { exitCode = c; throw new Error("exit " + c); } }, fakeFetch, con, AbortSignal);
  } catch (e) {
    if (!/^exit \d$/.test(e.message)) throw e;
  } finally {
    globalThis.setTimeout = realSetTimeout;
  }
  return { stdout: stdout.join("\n"), stderr: stderr.join("\n"), requests, evals, exitCode, reply, newPageCalls: () => newPageCalls };
};

test("shipped file stays flatten-safe: the flattened code runs read-only, sends only GETs, and never writes, joins or leaves", async () => {
  const r = await runFlat({});
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /## Awaiting reply .*: 1 of 1 rooms/);
  assert.match(r.stdout, /## Pending chat requests .*: 0/);
  assert.match(r.stdout, /^Newest event overall: /m);
  assert.doesNotMatch(r.stdout, /next watermark/);
  assert.ok(r.requests.length >= 4);
  assert.ok(r.requests.every((q) => q.method === "GET"), "every request is a GET");
  for (const bad of ["/join", "/invite", "/receipt", "/read_markers", "/leave"]) {
    const seg = new RegExp(bad + "(?![A-Za-z_])");
    assert.ok(r.requests.every((q) => !seg.test(q.url)), "no URL has a " + bad + " path segment (/joined_rooms and /joined_members are reads)");
  }
  assert.ok(r.requests.every((q) => q.url.startsWith("https://matrix.redditspace.com/")), "only the chat backend is called");
  assert.ok(r.requests.some((q) => q.url.includes("/sync") && q.url.includes("set_presence=offline")), "sync writes no presence");
});

test("the chat token is sent as a Bearer header but appears nowhere in stdout, stderr or the JSON", async () => {
  for (const summary of [true, false]) {
    const r = await runFlat({ summary });
    assert.ok(r.requests.every((q) => q.auth === "Bearer " + SECRET), "token is really used for the calls");
    assert.ok(!r.stdout.includes(SECRET), "not in stdout (summary=" + summary + ")");
    assert.ok(!r.stderr.includes(SECRET), "not in stderr");
    if (!summary) assert.ok(!JSON.stringify(JSON.parse(r.stdout)).includes(SECRET), "not in the JSON");
  }
  const failing = await runFlat({ handlers: (u) => (u.includes("/messages") ? { status: 429, text: async () => "denied" } : null) });
  assert.ok(!failing.stdout.includes(SECRET) && !failing.stderr.includes(SECRET));
});

test("whoami throwing (timeout or network) is a recorded failure: summary prints, user unknown, awaiting NOT DECIDED, exit untouched", async () => {
  const r = await runFlat({ handlers: (u) => (u.includes("whoami") ? () => { throw new Error("The operation was aborted due to timeout"); } : null) });
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /## Awaiting reply .*NOT DECIDED: signed-in user unknown/);
  assert.match(r.stdout, /Errors: whoami: signed-in user unknown \(request failed: The operation was aborted due to timeout\)/);
  assert.match(r.stdout, /## Pending chat requests/);
});

test("/joined_rooms throwing is a recorded failure: roomListFailed, INCOMPLETE header, summary still printed", async () => {
  const r = await runFlat({ handlers: (u) => (u.includes("/joined_rooms") ? () => { throw new Error("fetch failed"); } : null) });
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /## Awaiting reply .*0 of 0 rooms — INCOMPLETE: room list could not be read/);
  assert.match(r.stdout, /Errors: joined_rooms: request failed: fetch failed/);
  const j = await runFlat({ summary: false, handlers: (u) => (u.includes("/joined_rooms") ? () => { throw new Error("fetch failed"); } : null) });
  const out = JSON.parse(j.stdout);
  assert.equal(out.roomListFailed, true);
  assert.equal(out.chatComplete, false);
  assert.equal(out.complete, false);
});

test("/joined_rooms answering 200 with a non-JSON body marks the room list failed", async () => {
  const r = await runFlat({ handlers: (u) => (u.includes("/joined_rooms") ? { status: 200, text: async () => "<html>maintenance</html>" } : null) });
  assert.match(r.stdout, /INCOMPLETE: room list could not be read/);
  assert.match(r.stdout, /Errors: joined_rooms: reply had no joined_rooms list/);
});

test("JSON mode carries complete and chatComplete; an inbox error leaves chatComplete true and complete false", async () => {
  const ok = JSON.parse((await runFlat({ summary: false })).stdout);
  assert.equal(ok.complete, true);
  assert.equal(ok.chatComplete, true);
  const bad = await runFlat({ summary: false, inbox: "500\n{}" });
  const out = JSON.parse(bad.stdout);
  assert.equal(out.complete, false);
  assert.equal(out.chatComplete, true);
  assert.equal(out.inboxErrors.length, 1);
  assert.match(out.errors.join("|"), /inbox: inbox\.json HTTP 500/);
  const s = await runFlat({ inbox: "500\n{}" });
  assert.match(s.stdout, /Inbox problem: inbox: inbox\.json HTTP 500/);
  assert.doesNotMatch(s.stdout, /^Errors:/m);
  assert.match(s.stdout, /## Awaiting reply .*: 1 of 1 rooms\n/);
});

test("any other unexpected throw prints one line on stderr and exits 4; the expired-token case still exits 3", async () => {
  const r = await runFlat({ logThrows: true });
  assert.equal(r.exitCode, 4);
  assert.match(r.stderr, /^fetch-dms unexpected failure: boom in log$/);
  const expired = await runFlat({ handlers: (u) => (u.includes("whoami") ? { status: 401, text: async () => "{}" } : null) });
  assert.equal(expired.exitCode, 3);
  assert.match(expired.stderr, /chat token rejected \(HTTP 401\)/);
});

test("page reuse: an existing page in the space is used and newPage is never called; with none, newPage is called once", async () => {
  const reuse = await runFlat({ existingPages: ["p1", "p2"] });
  assert.equal(reuse.exitCode, 0);
  assert.equal(reuse.newPageCalls(), 0);
  assert.match(reuse.stdout, /## Awaiting reply/);
  const fresh = await runFlat({});
  assert.equal(fresh.newPageCalls(), 1);
});

test("--limit reached before any original message: the room is an error, unreadable, and the run is incomplete", async () => {
  const reactions = Array.from({ length: 3 }, (_, i) => ({ type: "m.room.message", sender: THEM, origin_server_ts: Date.parse("2026-11-12T10:0" + i + ":00Z"), content: { msgtype: "m.text", body: "* e", "m.relates_to": { rel_type: "m.replace", event_id: "$o" } } }));
  const { out } = await run([reactions, [msg(THEM, "2026-11-12T09:00:00Z", "the question")]], null, { limit: 3 });
  assert.deepEqual(out.unreadable, ["!room:reddit.com"]);
  assert.match(out.errors.join("|"), /limit reached before an original message/);
  assert.equal(chatComplete(out), false);
  assert.match(renderSummary(out, { since: null, meName: "me" }), /INCOMPLETE: 1 of 1 rooms could not be read/);
  const ok = await run([[msg(THEM, "2026-11-12T10:00:00Z", "q"), msg(ME, "2026-11-12T09:00:00Z", "a")]], null, { limit: 2 });
  assert.equal(ok.out.unreadable.length, 0, "a limit that still reached an original is not an error");
});

test("an unparseable --since is rejected before anything is opened (exit 4 guard; the wrapper exits 2 first)", async () => {
  const r = await runFlat({ since: "not-a-date" });
  assert.equal(r.exitCode, 4);
  assert.match(r.stderr, /--since is not a parseable timestamp: not-a-date/);
  assert.equal(r.requests.length, 0);
  assert.equal(r.newPageCalls(), 0);
});

test("a failed inbox read marks the Inbox header NOT READ and keeps the Inbox problem line; a clean read has no marker", async () => {
  const bad = await runFlat({ inbox: "500\n{}" });
  assert.match(bad.stdout, /^Inbox \(PMs, comment replies, mentions\): 0 new, newest n\/a — NOT READ$/m);
  assert.match(bad.stdout, /Inbox problem: inbox: inbox\.json HTTP 500/);
  const good = await runFlat({});
  assert.doesNotMatch(good.stdout, /NOT READ/);
});

test("a hung inbox read times out into an inbox error; the chat read that finished stays complete", async () => {
  const r = await runFlat({ summary: false, inboxHangs: true });
  assert.equal(r.exitCode, 0);
  const out = JSON.parse(r.stdout);
  assert.equal(out.chatComplete, true);
  assert.equal(out.complete, false);
  assert.equal(out.inboxErrors.length, 1);
  assert.match(out.inboxErrors[0], /inbox read timed out/);
  assert.equal(out.chat.length, 1, "the chat result is still printed");
  const sm = await runFlat({ inboxHangs: true });
  assert.equal(sm.exitCode, 0, "explicit exit 0 so the pending inbox read cannot hold the process");
  assert.match(sm.stdout, /## Awaiting reply/);
  assert.match(sm.stdout, /Inbox problem: inbox: inbox read timed out/);
  assert.match(sm.stdout, /^Newest event overall: /m);
});

test("limit reached before the watermark with more history: room unreadable, run incomplete; the three non-cases are not flagged", async () => {
  const p0 = [msg(THEM, "2026-11-12T15:00:00Z", "c"), msg(ME, "2026-11-12T14:00:00Z", "b")];
  const p1 = [msg(THEM, "2026-11-12T13:00:00Z", "a")];
  const cut = await run([p0, p1], "2026-11-12T12:00:00Z", { limit: 2 });
  assert.deepEqual(cut.out.unreadable, ["!room:reddit.com"]);
  assert.match(cut.out.errors.join("|"), /limit reached before the watermark; 2 messages listed, older new messages not read/);
  assert.equal(chatComplete(cut.out), false);
  const few = await run([[msg(THEM, "2026-11-12T15:00:00Z", "c")]], "2026-11-12T12:00:00Z", { limit: 5 });
  assert.equal(few.out.unreadable.length, 0, "fewer events than the limit");
  const start = await run([p0.concat([msg(ME, "2026-11-12T13:30:00Z", "x")])], "2026-11-12T12:00:00Z", { limit: 3 });
  assert.equal(start.out.unreadable.length, 0, "room read to its start");
  const atBoundary = await run([[msg(THEM, "2026-11-12T15:00:00Z", "c"), msg(ME, "2026-11-12T11:00:00Z", "old")], [msg(ME, "2026-11-01T11:00:00Z", "ancient")]], "2026-11-12T12:00:00Z", { limit: 2 });
  assert.equal(atBoundary.out.unreadable.length, 0, "boundary reached");
  const noSince = await run([p0, p1], null, { limit: 2 });
  assert.equal(noSince.out.unreadable.length, 0, "no --since");
});

test("a stale reused page falls back to one new page; a second failure exits 4; pages() throwing exits 4", async () => {
  const r = await runFlat({ stalePage: true });
  assert.equal(r.exitCode, 0);
  assert.equal(r.newPageCalls(), 1);
  assert.match(r.stdout, /## Awaiting reply/);
  const twice = await runFlat({ stalePage: true, newPageIsStale: true });
  assert.equal(twice.exitCode, 4);
  assert.equal(twice.newPageCalls(), 1, "retried once only");
  assert.match(twice.stderr, /^ego-browser failure: target closed$/);
  const th = await runFlat({ pagesThrows: true });
  assert.equal(th.exitCode, 4);
  assert.match(th.stderr, /pages\(\) failed/);
});

// ---- Thread read (CFG.thread): pure readThread + renderSummary section, then the flattened file ----
const POST = "1wtmutc";
const sec = (iso) => Date.parse(iso) / 1000;
const cm = (id, parent, author, iso, body, extra) => ({ kind: "t1", data: Object.assign({ id, author, created_utc: sec(iso), edited: false, parent_id: parent, body, permalink: "/r/NuvioForks/comments/" + POST + "/x/" + id + "/", replies: "" }, extra || {}) });
const withReplies = (c, kids) => { c.data.replies = { kind: "Listing", data: { children: kids } }; return c; };
const listing = (children, postId, numC) => [{ kind: "Listing", data: { children: [{ kind: "t3", data: { id: postId || POST, subreddit: "NuvioForks", num_comments: numC === undefined ? 3 : numC } }] } }, { kind: "Listing", data: { after: null, children } }];
const more = (id, parent, children) => ({ kind: "more", data: { id, parent_id: parent, count: children.length, children } });
const ok200 = (json) => ({ status: 200, json, text: "" });
const P0 = "/comments/" + POST + ".json?raw_json=1&sort=new&limit=500";
const PS = (id) => "/comments/" + POST + "/_/" + id + ".json?raw_json=1&sort=new&limit=500";
const fakeTget = (map) => {
  const paths = [];
  const tget = async (p) => { paths.push(p); const h = map[p]; if (typeof h === "function") return h(); if (h) return h; return { status: 404, json: { message: "Not Found", error: 404 }, text: "" }; };
  tget.paths = paths;
  return tget;
};
const threadOut = (tr) => { const out = newOut(ME); out.thread = tr; out.threadErrors = tr.errors.slice(); for (const e of tr.errors) out.errors.push(e); return out; };
const sectionOf = (text) => { const ls = text.split("\n"); const i = ls.findIndex((l) => l.startsWith("## Thread ")); return i < 0 ? [] : ls.slice(i, ls.indexOf("", i) < 0 ? undefined : ls.indexOf("", i)); };

test("thread: nested replies are flattened with parent id and parent author", async () => {
  const c = cm("c3", "t1_b2", "carol", "2026-12-01T12:00:00Z", "deep");
  const b = withReplies(cm("b2", "t1_a1", "bob", "2026-12-01T11:00:00Z", "middle"), [c]);
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [b]);
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([a])) }), POST, { sinceMs: 0 });
  assert.equal(tr.read, true);
  assert.equal(tr.complete, true);
  assert.equal(tr.seen, 3);
  assert.deepEqual(tr.comments.map((x) => [x.id, x.parentId, x.parentAuthor, x.topLevel]), [["a1", POST, null, true], ["b2", "a1", "alice", false], ["c3", "b2", "bob", false]]);
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /^- 2026-12-01T11:00:00\.000Z {2}u\/bob {2}\[b2\] {2}reply to a1 u\/alice: middle$/m);
  assert.match(text, /^- 2026-12-01T10:00:00\.000Z {2}u\/alice {2}\[a1\] {2}top-level: top$/m);
  assert.match(text, /^ {2}https:\/\/www\.reddit\.com\/r\/NuvioForks\/comments\/1wtmutc\/x\/c3\/$/m);
  assert.match(text, /^Thread newest comment: c3 2026-12-01T12:00:00\.000Z u\/carol$/m);
});

test("thread: watermark boundary — a comment exactly at sinceMs is not new, one second later is", async () => {
  const W = "2026-12-01T10:00:00Z";
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([cm("at", "t3_" + POST, "x", W, "at"), cm("after", "t3_" + POST, "y", "2026-12-01T10:00:01Z", "after")])) }), POST, { sinceMs: Date.parse(W) });
  assert.deepEqual(tr.comments.map((x) => [x.id, x.kind]), [["after", "new"]]);
  assert.equal(tr.newCount, 1);
  assert.equal(tr.seen, 2);
  assert.equal(tr.since, "2026-12-01T10:00:00.000Z");
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /^## Thread 1wtmutc \(r\/NuvioForks\): 1 new, 0 late, 0 edited since 2026-12-01T10:00:00\.000Z — 2 comments read \(3 reported\)$/m);
});

test("thread: own comments are tagged (me) case-insensitively and still count as newest", async () => {
  const kids = [cm("a1", "t3_" + POST, "tester", "2026-12-01T10:00:00Z", "q"), cm("b2", "t1_a1", "youngchris", "2026-12-01T11:00:00Z", "answer")];
  const tr = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, { sinceMs: 0, meName: "YoungChris" });
  assert.deepEqual(tr.comments.map((x) => x.isMe), [false, true]);
  assert.deepEqual(tr.newest, { id: "b2", ts: "2026-12-01T11:00:00.000Z", author: "youngchris" });
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /u\/youngchris \(me\) {2}\[b2\] {2}reply to a1 u\/tester: answer/);
  assert.match(text, /^Thread newest comment: b2 2026-12-01T11:00:00\.000Z u\/youngchris$/m);
  const none = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, { sinceMs: 0, meName: null });
  assert.ok(none.comments.every((x) => !x.isMe));
});

test("thread: a comment created before the watermark but edited after it is listed as edited", async () => {
  const W = Date.parse("2026-11-15T00:00:00Z");
  const kids = [cm("old", "t3_" + POST, "x", "2026-11-10T08:00:00Z", "first line\nsecond", { edited: sec("2026-11-20T09:00:00Z") }), cm("stale", "t3_" + POST, "y", "2026-11-10T09:00:00Z", "untouched", { edited: sec("2026-11-12T09:00:00Z") })];
  const tr = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, { sinceMs: W });
  assert.deepEqual(tr.comments.map((x) => [x.id, x.kind, x.editedTs]), [["old", "edited", "2026-11-20T09:00:00.000Z"]]);
  assert.equal(tr.editedCount, 1);
  assert.equal(tr.newCount, 0);
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /: 0 new, 0 late, 1 edited since 2026-11-15T00:00:00\.000Z — 2 comments read/);
  assert.match(text, /^- 2026-11-10T08:00:00\.000Z {2}u\/x {2}\[old\] {2}top-level \(edited 2026-11-20T09:00:00\.000Z\): first line$/m);
});

test("thread: a deleted or missing author is [deleted]; no watermark is a full read", async () => {
  const kids = [cm("d1", "t3_" + POST, undefined, "2026-12-01T10:00:00Z", "gone"), cm("d2", "t1_d1", "[deleted]", "2026-12-01T10:30:00Z", "also"), cm("d3", "t1_d2", "z", "2026-12-01T11:00:00Z", "child")];
  const tr = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, {});
  assert.deepEqual(tr.comments.map((x) => [x.author, x.parentAuthor, x.kind]), [["[deleted]", null, "new"], ["[deleted]", "[deleted]", "new"], ["z", "[deleted]", "new"]]);
  assert.equal(tr.since, null);
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /^## Thread 1wtmutc \(r\/NuvioForks\): 3 new — full read — 3 comments read \(3 reported\)$/m);
});

test("thread: firstLine is the first non-empty line, whitespace collapsed, capped at 200 chars", async () => {
  assert.equal(threadFirstLine("\n  \n   hello    there\tfriend  \nsecond line"), "hello there friend");
  assert.equal(threadFirstLine("x".repeat(250)), "x".repeat(200));
  assert.equal(threadFirstLine(""), "");
  assert.equal(threadFirstLine(undefined), "");
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([cm("a1", "t3_" + POST, "a", "2026-12-01T10:00:00Z", "\n\n  spaced   out  \nmore")])) }), POST, {});
  assert.equal(tr.comments[0].firstLine, "spaced out");
});

test("thread: a continue stub is followed via /comments/<post>/_/<parent>.json, and its returned root is not counted twice", async () => {
  const b = withReplies(cm("b2", "t1_a1", "bob", "2026-12-01T11:00:00Z", "mid"), [more("_", "t1_b2", [])]);
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [b]);
  const sub = listing([withReplies(cm("b2", "t1_a1", "bob", "2026-12-01T11:00:00Z", "mid"), [cm("c3", "t1_b2", "carol", "2026-12-01T12:00:00Z", "deep")])]);
  const tget = fakeTget({ [P0]: ok200(listing([a])), [PS("b2")]: ok200(sub) });
  const tr = await readThread(tget, POST, {});
  assert.deepEqual(tget.paths, [P0, PS("b2")]);
  assert.equal(tr.complete, true);
  assert.equal(tr.seen, 3, "b2 returned again as the subtree root is deduped");
  assert.deepEqual(tr.comments.map((x) => x.id), ["a1", "b2", "c3"]);
  assert.equal(tr.comments[2].parentAuthor, "bob");
  assert.deepEqual(tr.stubs, { found: 1, followed: 1, left: 0 });
  assert.ok(tget.paths.every((p) => !p.includes("morechildren")));
});

test("thread: a more stub with children is followed one subtree per child", async () => {
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1", "x2"])]);
  const tget = fakeTget({
    [P0]: ok200(listing([a])),
    [PS("x1")]: ok200(listing([cm("x1", "t1_a1", "p", "2026-12-01T11:00:00Z", "one")])),
    [PS("x2")]: ok200(listing([withReplies(cm("x2", "t1_a1", "q", "2026-12-01T12:00:00Z", "two"), [cm("y1", "t1_x2", "r", "2026-12-01T13:00:00Z", "three")])])),
  });
  const tr = await readThread(tget, POST, {});
  assert.deepEqual(tget.paths, [P0, PS("x1"), PS("x2")]);
  assert.deepEqual(tr.stubs, { found: 2, followed: 2, left: 0 });
  assert.deepEqual(tr.comments.map((x) => x.id), ["a1", "x1", "x2", "y1"]);
  assert.equal(tr.complete, true);
});

test("thread: a failed follow-up (non-200, thrown, HTML body) makes the read INCOMPLETE but keeps the comments", async () => {
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1"])]);
  const cases = [
    [{ status: 500, json: null, text: "" }, /^thread: subtree x1: HTTP 500$/],
    [() => { throw new Error("socket hang up"); }, /^thread: subtree x1: request failed: socket hang up$/],
    [{ status: 200, json: null, text: "<html>" }, /^thread: subtree x1: reply was not a comment listing/],
  ];
  for (const [h, re] of cases) {
    const tr = await readThread(fakeTget({ [P0]: ok200(listing([a])), [PS("x1")]: h }), POST, {});
    assert.equal(tr.read, true);
    assert.equal(tr.complete, false);
    assert.equal(tr.errors.length, 1);
    assert.match(tr.errors[0], re);
    assert.deepEqual(tr.stubs, { found: 1, followed: 0, left: 1 });
    const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
    assert.match(text, /^## Thread 1wtmutc \(r\/NuvioForks\): 1 new — full read — 1 comments read \(3 reported\) — INCOMPLETE: 1 subtree reads not done$/m);
    assert.match(text, /\[a1\] {2}top-level: top/);
    const sect = sectionOf(text);
    assert.equal(sect[sect.length - 1], "Thread watermark: HOLD (incomplete read)");
    assert.doesNotMatch(text, /Thread newest comment:/);
    assert.match(text, /^Thread problem: thread: subtree x1: /m);
  }
});

test("thread: more stubs than maxFollow stop at the cap with one error", async () => {
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1", "x2", "x3"])]);
  const tget = fakeTget({ [P0]: ok200(listing([a])), [PS("x1")]: ok200(listing([cm("x1", "t1_a1", "p", "2026-12-01T11:00:00Z", "one")])) });
  const tr = await readThread(tget, POST, { maxFollow: 1 });
  assert.deepEqual(tget.paths, [P0, PS("x1")]);
  assert.deepEqual(tr.errors, ["thread: 2 subtree reads not done (cap of 1 requests)"]);
  assert.deepEqual(tr.stubs, { found: 3, followed: 1, left: 2 });
  assert.match(renderSummary(threadOut(tr), { since: null, meName: "me" }), / — INCOMPLETE: 2 subtree reads not done\n/);
  const def = await readThread(fakeTget({ [P0]: ok200(listing([withReplies(cm("a1", "t3_" + POST, "a", "2026-12-01T10:00:00Z", "t"), [more("m1", "t1_a1", Array.from({ length: 12 }, (_, i) => "k" + i))])])) }), POST, {});
  assert.deepEqual(def.errors.slice(-1), ["thread: 2 subtree reads not done (cap of 10 requests)"], "default cap is 10");
});

test("thread: the time budget uses the injected now and stops the follow-ups", async () => {
  const a = withReplies(cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1", "x2", "x3"])]);
  let t = 0;
  const now = () => t;
  const inner = fakeTget({ [P0]: ok200(listing([a])), [PS("x1")]: ok200(listing([cm("x1", "t1_a1", "p", "2026-12-01T11:00:00Z", "one")])) });
  const tget = async (p) => { t += 40000; return inner(p); };
  const tr = await readThread(tget, POST, { now, deadlineMs: 60000 });
  assert.deepEqual(inner.paths, [P0, PS("x1")], "each request costs 40 s: the second follow-up would start past the deadline");
  assert.deepEqual(tr.errors, ["thread: 2 subtree reads not done (time budget of 60000 ms)"]);
  assert.equal(tr.stubs.left, 2);
  assert.equal(tr.complete, false);
  let u = 0;
  const inner2 = fakeTget({ [P0]: ok200(listing([a])) });
  const r2 = await readThread(async (p) => { u += 59500; return inner2(p); }, POST, { now: () => u, deadlineAt: 60000 });
  assert.deepEqual(inner2.paths, [P0], "under 1 s left: no follow-up is started");
  assert.deepEqual(r2.errors, ["thread: 3 subtree reads not done (time budget of 60000 ms)"], "a time-budget error, not a 1 ms request timeout");
  const r3 = await readThread(fakeTget({ [P0]: ok200(listing([a])) }), POST, { now: () => 100000, deadlineAt: 100500, deadlineMs: 60000 });
  assert.equal(r3.read, false);
  assert.deepEqual(r3.errors, ["thread: time budget of 60000 ms used up before the first request"]);
});

test("thread: every NOT READ cause renders the exact header and HOLD line", async () => {
  const html = { status: 200, json: null, text: "<!doctype html><title>Log in</title>" };
  const cases = [
    [() => { throw new Error("thread read timed out after 20000 ms"); }, "thread: request failed: thread read timed out after 20000 ms"],
    [{ status: 403, json: null, text: "" }, "thread: HTTP 403"],
    [{ status: 404, json: { message: "Not Found", error: 404 }, text: "" }, "thread: HTTP 404"],
    [{ status: 429, json: null, text: "" }, "thread: HTTP 429"],
    [html, "thread: reply was not a comment listing (HTTP 200, unreadable body; signed out?)"],
    [ok200(listing([], "zzzzz")), "thread: reply is for post zzzzz, not 1wtmutc"],
    [ok200([{ data: { children: [] } }, { data: { children: [] } }]), "thread: reply was not a comment listing (HTTP 200, unreadable body; signed out?)"],
    [ok200({ kind: "Listing", data: { children: [] } }), "thread: reply was not a comment listing (HTTP 200, unreadable body; signed out?)"],
  ];
  for (const [h, err] of cases) {
    const tr = await readThread(fakeTget({ [P0]: h }), POST, { sinceMs: 5 });
    assert.deepEqual(tr, { postId: POST, sub: null, read: false, complete: false, numComments: null, seen: 0, comments: [], newCount: 0, lateCount: 0, editedCount: 0, newest: null, stubs: { found: 0, followed: 0, left: 0 }, seeded: false, seedWindow: false, errors: [err] });
    const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
    const ls = text.split("\n");
    const i = ls.indexOf("## Thread 1wtmutc: NOT READ");
    assert.ok(i > 0, "exact NOT READ header");
    assert.equal(ls[i + 1], "Thread watermark: HOLD (not read)");
    assert.doesNotMatch(text, /Thread newest comment:/);
    assert.ok(ls.includes("Thread problem: " + err));
  }
});

test("thread: a complete read of an empty thread prints 'Thread newest comment: none'; section order and the last line", async () => {
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([])) }), POST, {});
  assert.equal(tr.complete, true);
  assert.equal(tr.newest, null);
  const out = threadOut(tr);
  out.inbox.push({ ts: "2026-12-01T00:00:00.000Z", kind: "pm", author: "a", subject: null, subreddit: null, permalink: null, unread: true, body: "hi" });
  out.newest = "2026-12-01T00:00:00.000Z";
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.match(text, /^Thread newest comment: none$/m);
  assert.doesNotMatch(text, /Thread problem:/);
  assert.ok(text.indexOf("Inbox (PMs") < text.indexOf("## Thread "), "thread section follows the inbox");
  assert.equal(text.split("\n").pop(), "Newest event overall: 2026-12-01T00:00:00.000Z");
});

test("thread errors are not chat errors: chatComplete stays true, nothing under Errors:, problem line after Inbox problem, newest overall last", async () => {
  const tr = await readThread(fakeTget({ [P0]: { status: 403, json: null, text: "" } }), POST, {});
  const out = threadOut(tr);
  out.errors.push("inbox: inbox.json HTTP 500");
  out.inboxErrors.push("inbox: inbox.json HTTP 500");
  assert.equal(chatComplete(out), true);
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.doesNotMatch(text, /^Errors:/m);
  assert.ok(text.indexOf("Inbox problem:") < text.indexOf("Thread problem: thread: HTTP 403"));
  assert.match(text.split("\n").pop(), /^Newest event overall: /);
});

const threadEvalFrom = (map) => (code) => {
  const mm = code.match(/fetch\(("(?:[^"\\]|\\.)*")/);
  const p = mm ? JSON.parse(mm[1]) : "";
  const h = map[p];
  if (typeof h === "function") return h();
  return h !== undefined ? h : "404\n{\"message\":\"Not Found\",\"error\":404}";
};
const okThread = { [P0]: "200\n" + JSON.stringify(listing([cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "hello thread")])) };

test("flattened file without CFG.thread: no thread section, no thread keys, no /comments/ evaluate, same kind of requests", async () => {
  for (const summary of [true, false]) {
    const r = await runFlat({ summary });
    assert.equal(r.exitCode, 0);
    assert.doesNotMatch(r.stdout, /## Thread|Thread problem|Thread watermark|Thread newest comment/);
    assert.ok(r.evals.every((c) => !c.includes("/comments/")));
    assert.ok(r.evals.every((c) => c.includes("localStorage") || c.includes("/message/inbox.json") || c === "location.href"), "only the chat-page, token and inbox evaluates");
    assert.ok(r.requests.every((q) => q.method === "GET" && q.url.startsWith("https://matrix.redditspace.com/")));
    assert.ok(r.requests.every((q) => !q.url.includes("/profile/")), "no display-name lookup for the thread tag");
    if (!summary) { const j = JSON.parse(r.stdout); assert.ok(!("thread" in j) && !("threadErrors" in j)); }
  }
});

test("flattened file with CFG.thread: exit 0, fetch stays GET-only on the chat backend, thread reads are same-origin GETs via evaluate", async () => {
  for (const summary of [true, false]) {
    const r = await runFlat({ summary, cfg: { thread: POST, threadSince: "2026-11-15T00:00:00Z" }, threadEval: threadEvalFrom(okThread) });
    assert.equal(r.exitCode, 0);
    assert.ok(r.requests.every((q) => q.method === "GET" && q.url.startsWith("https://matrix.redditspace.com/")));
    const te = r.evals.filter((c) => c.includes("/comments/"));
    assert.equal(te.length, 1);
    for (const c of te) {
      assert.ok(c.includes("credentials: \"include\""));
      assert.ok(!c.includes("method:"));
      const paths = c.match(/"\/[^"]*"/g).map((x) => JSON.parse(x));
      assert.ok(paths.every((p) => p.startsWith("/comments/" + POST)), "only /comments/<post> paths");
    }
    if (summary) {
      assert.match(r.stdout, /^## Thread 1wtmutc \(r\/NuvioForks\): 1 new, 0 late, 0 edited since 2026-11-15T00:00:00\.000Z — 1 comments read \(3 reported\)$/m);
      assert.match(r.stdout, /^Thread newest comment: a1 2026-12-01T10:00:00\.000Z u\/alice$/m);
      assert.match(r.stdout.split("\n").pop(), /^Newest event overall: /);
    } else {
      const j = JSON.parse(r.stdout);
      assert.equal(j.thread.complete, true);
      assert.ok(!("errors" in j.thread));
      assert.deepEqual(j.threadErrors, []);
      assert.equal(j.complete, true);
    }
  }
});

test("flattened file: a thread error leaves chatComplete true and exit 0, makes complete false, never prints under Errors:", async () => {
  const bad = { [P0]: "403\n<html>blocked</html>" };
  const j = await runFlat({ summary: false, cfg: { thread: POST }, threadEval: threadEvalFrom(bad) });
  assert.equal(j.exitCode, 0);
  const out = JSON.parse(j.stdout);
  assert.equal(out.chatComplete, true);
  assert.equal(out.complete, false);
  assert.deepEqual(out.threadErrors, ["thread: HTTP 403"]);
  assert.ok(out.errors.includes("thread: HTTP 403"));
  assert.equal(out.thread.read, false);
  const s = await runFlat({ cfg: { thread: POST }, threadEval: threadEvalFrom(bad) });
  assert.doesNotMatch(s.stdout, /^Errors:/m);
  assert.match(s.stdout, /^## Thread 1wtmutc: NOT READ\nThread watermark: HOLD \(not read\)$/m);
  assert.match(s.stdout, /^Thread problem: thread: HTTP 403$/m);
});

test("flattened file: a hung thread evaluate times out into NOT READ and the run still exits 0", async () => {
  const r = await runFlat({ cfg: { thread: POST, threadTimeoutMs: 5 }, threadEval: () => new Promise(() => {}) });
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /^## Thread 1wtmutc: NOT READ\nThread watermark: HOLD \(not read\)$/m);
  assert.match(r.stdout, /Thread problem: thread: request failed: thread read timed out after 5 ms/);
  assert.match(r.stdout.split("\n").pop(), /^Newest event overall: /);
});

test("flattened file: an unparseable threadSince or an invalid post id exits 4 before anything is opened", async () => {
  const a = await runFlat({ cfg: { thread: POST, threadSince: "not-a-date" } });
  assert.equal(a.exitCode, 4);
  assert.match(a.stderr, /^fetch-dms: --thread-since is not a parseable timestamp: not-a-date$/);
  assert.equal(a.requests.length, 0);
  assert.equal(a.evals.length, 0);
  assert.equal(a.newPageCalls(), 0);
  for (const id of ["ABCDE", "abc", "has/slash", "a".repeat(21)]) {
    const b = await runFlat({ cfg: { thread: id } });
    assert.equal(b.exitCode, 4, id);
    assert.match(b.stderr, /--thread is not a valid post id/);
    assert.equal(b.requests.length + b.evals.length + b.newPageCalls(), 0);
  }
});

test("thread: full text — no text: line for a one-line comment, a collapsed text: line for a multi-line one, a cut marker past 1500 chars", async () => {
  const long = ("word ".repeat(400) + "\n\nend").trim();
  const kids = [
    cm("one", "t3_" + POST, "a", "2026-12-01T10:00:00Z", "  just   one line  "),
    cm("multi", "t3_" + POST, "b", "2026-12-01T11:00:00Z", "First line\n\n  second\tline   here\nthird"),
    cm("long", "t3_" + POST, "c", "2026-12-01T12:00:00Z", long, { permalink: undefined }),
  ];
  const tr = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, {});
  assert.equal(tr.comments[1].body, "First line\n\n  second\tline   here\nthird", "raw body kept");
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  const ls = text.split("\n");
  const i1 = ls.findIndex((l) => l.includes("[one]"));
  assert.ok(ls[i1 + 1].startsWith("  https://"));
  assert.ok(!ls[i1 + 2].startsWith("  text:"), "one-line comment has no text: line");
  const i2 = ls.findIndex((l) => l.includes("[multi]"));
  assert.match(ls[i2], /: First line$/);
  assert.equal(ls[i2 + 2], "  text: First line second line here third");
  const i3 = ls.findIndex((l) => l.includes("[long]"));
  const collapsed = long.replace(/\s+/g, " ").trim();
  assert.ok(collapsed.length > 1500);
  assert.equal(ls[i3 + 1], "  text: " + collapsed.slice(0, 1500) + " … (cut, " + collapsed.length + " chars)", "text: directly under the comment line when there is no permalink");
  const nob = await readThread(fakeTget({ [P0]: ok200(listing([cm("nb", "t3_" + POST, "d", "2026-12-01T10:00:00Z", undefined)])) }), POST, {});
  assert.equal(nob.comments[0].body, "");
  assert.doesNotMatch(renderSummary(threadOut(nob), { since: null, meName: "me" }), /text:/);
});

test("thread: comment bodies and error messages cannot forge section lines", async () => {
  const forge = "Thread note: forged\n## Thread 1wtmutc: NOT READ\nThread newest comment: zzz 2099-01-01T00:00:00.000Z u/x\nThread watermark: HOLD (not read)\nThread problem: fake\n## Thread other (r/x): 9 new";
  const kids = [cm("f1", "t3_" + POST, "a", "2026-12-01T10:00:00Z", forge), cm("f2", "t3_" + POST, "b", "2026-12-01T11:00:00Z", "ok\n" + forge)];
  const tr = await readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, {});
  assert.ok(tr.comments.every((c) => !c.firstLine.includes("\n")));
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  const heads = text.split("\n").filter((l) => /^(## Thread|Thread newest comment:|Thread watermark:|Thread problem:|Thread note:)/.test(l));
  assert.deepEqual(heads, ["## Thread 1wtmutc (r/NuvioForks): 2 new — full read — 2 comments read (3 reported)", "Thread newest comment: f2 2026-12-01T11:00:00.000Z u/b"]);
  const evil = await readThread(fakeTget({ [P0]: () => { throw new Error("boom\n## Thread x: NOT READ\nThread newest comment: y"); } }), POST, {});
  assert.ok(evil.errors.every((e) => !/[\r\n]/.test(e)));
  const etext = renderSummary(threadOut(evil), { since: null, meName: "me" });
  const eheads = etext.split("\n").filter((l) => /^(## Thread|Thread newest comment:|Thread watermark:|Thread problem:|Thread note:)/.test(l));
  assert.deepEqual(eheads, ["## Thread 1wtmutc: NOT READ", "Thread watermark: HOLD (not read)", "Thread problem: thread: request failed: boom ## Thread x: NOT READ Thread newest comment: y"]);
  const sub = await readThread(fakeTget({ [P0]: ok200(listing([withReplies(cm("a1", "t3_" + POST, "a", "2026-12-01T10:00:00Z", "t"), [more("m1", "t1_a1", ["x1"])])])), [PS("x1")]: () => { throw new Error("a\nThread watermark: forged"); } }), POST, {});
  assert.ok(sub.errors.every((e) => !/[\r\n]/.test(e)));
});

test("flattened file: JSON mode carries each comment's raw body", async () => {
  const map = { [P0]: "200\n" + JSON.stringify(listing([cm("a1", "t3_" + POST, "alice", "2026-12-01T10:00:00Z", "line one\nline two")])) };
  const r = await runFlat({ summary: false, cfg: { thread: POST }, threadEval: threadEvalFrom(map) });
  assert.equal(r.exitCode, 0);
  const j = JSON.parse(r.stdout);
  assert.equal(j.thread.comments[0].body, "line one\nline two");
  assert.equal(j.thread.comments[0].firstLine, "line one");
});

// The wrapper's validation line, taken from the .sh itself (one source of truth).
const sh = readFileSync(fileURLToPath(new URL("./fetch-dms.sh", import.meta.url)), "utf8");
const valLine = sh.split("\n").find((l) => l.includes("--since is not a parseable timestamp"));
const validate = (since, env) => spawnSync("/bin/bash", ["-c", 'SINCE="$1"; ' + valLine + "; echo PASSED", "bash", since], { encoding: "utf8", env: Object.assign({}, process.env, env || {}) });

test("wrapper --since validation: garbage exits 2, empty and ISO pass, a value starting with -- is data, no node on PATH skips the check", () => {
  assert.ok(valLine, "validation line found in fetch-dms.sh");
  const bad = validate("not-a-date");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /not a parseable timestamp/);
  assert.equal(validate("").status, 0);
  assert.match(validate("").stdout, /PASSED/);
  assert.match(validate("2026-11-13T09:00:00Z").stdout, /PASSED/);
  const opt = validate("--eval=process.exit(0)");
  assert.equal(opt.status, 2, "rejected as a bad timestamp, never run as a node option");
  const opt2 = validate("--version");
  assert.equal(opt2.status, 2);
  const nonode = validate("not-a-date", { PATH: "/nonexistent" });
  assert.equal(nonode.status, 0, "no node: the check is skipped");
  assert.match(nonode.stdout, /PASSED/);
});

// Wrapper thread options, lines taken from the .sh by their text and run in bash (no browser).
const shLine = (needle) => { const l = sh.split("\n").find((x) => x.includes(needle)); assert.ok(l, "line with " + needle + " found in fetch-dms.sh"); return l; };
const runLine = (line, vars, env) => spawnSync("/bin/bash", ["-c", Object.keys(vars).map((k, i) => k + '="${' + (i + 1) + '}"; ').join("") + line + "; echo PASSED", "bash", ...Object.values(vars)], { encoding: "utf8", env: Object.assign({}, process.env, env || {}) });

test("wrapper --thread validation: a bad id exits 2, 1wtmutc and empty pass", () => {
  const line = shLine("--thread is not a Reddit post id");
  for (const bad of ["ABCDE", "abc", "1wt/mutc", "a".repeat(21), "1wtmutc; rm -rf x", "--eval=1"]) {
    const r = runLine(line, { THREAD: bad });
    assert.equal(r.status, 2, bad);
    assert.match(r.stderr, /--thread is not a Reddit post id/);
  }
  assert.match(runLine(line, { THREAD: "1wtmutc" }).stdout, /PASSED/);
  assert.match(runLine(line, { THREAD: "" }).stdout, /PASSED/);
});

test("wrapper --thread-since: without --thread exits 2; unparseable exits 2; ISO and empty pass", () => {
  const need = shLine("--thread-since needs --thread");
  const r1 = runLine(need, { THREAD: "", THREAD_SINCE: "2026-11-15T00:00:00Z" });
  assert.equal(r1.status, 2);
  assert.match(r1.stderr, /--thread-since needs --thread/);
  assert.match(runLine(need, { THREAD: "1wtmutc", THREAD_SINCE: "2026-11-15T00:00:00Z" }).stdout, /PASSED/);
  const parse = shLine("--thread-since is not a parseable timestamp");
  const bad = runLine(parse, { THREAD_SINCE: "not-a-date" });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /^--thread-since is not a parseable timestamp: not-a-date \(use ISO, e\.g\. 2026-11-13T09:00:00Z\)$/m);
  assert.equal(runLine(parse, { THREAD_SINCE: "--version" }).status, 2, "a value starting with -- is data");
  assert.match(runLine(parse, { THREAD_SINCE: "2026-11-15T00:00:00Z" }).stdout, /PASSED/);
  assert.match(runLine(parse, { THREAD_SINCE: "" }).stdout, /PASSED/);
  assert.notEqual(sh.indexOf(shLine("--since is not a parseable timestamp")), -1);
  assert.ok(sh.indexOf(parse) > sh.indexOf(valLine), "thread-since check comes after the --since check");
});

test("wrapper default TIMEOUT is 180", () => {
  const defaults = shLine("SINCE=\"\"; THREAD=\"\";");
  assert.match(defaults, /(^|[ ;])TIMEOUT=180($|[ ;])/);
  const r = spawnSync("/bin/bash", ["-c", defaults + '; printf %s "$TIMEOUT"'], { encoding: "utf8" });
  assert.equal(r.stdout, "180");
});

test("wrapper CFG line: thread / threadSince are JS strings when set and null when empty; quotes stay valid", () => {
  const line = sh.split("\n").find((l) => l.startsWith("CFG=\"const CFG = {"));
  assert.ok(line, "CFG line found");
  const cfgOf = (vars) => {
    const r = runLine(line + '; printf %s "$CFG"', Object.assign({ SPACE_ID: "7", SINCE: "", THREAD: "", THREAD_SINCE: "", THREAD_CHECKED: "", THREAD_STATE: "", TIMEOUT: "180", LIMIT: "200", SUMMARY: "true", LOG: "/tmp/x.log" }, vars));
    assert.equal(r.status, 0, r.stderr);
    const js = r.stdout.replace(/PASSED\n?$/, "");
    return new Function(js + " return CFG;")();
  };
  const set = cfgOf({ SINCE: "2026-11-13T09:00:00Z", THREAD: "1wtmutc", THREAD_SINCE: "2026-11-15T00:00:00Z", THREAD_CHECKED: "2026-11-16T00:00:00Z", THREAD_STATE: "/tmp/s/thread-1wtmutc.json" });
  assert.deepEqual(set, { space: 7, since: "2026-11-13T09:00:00Z", thread: "1wtmutc", threadSince: "2026-11-15T00:00:00Z", threadChecked: "2026-11-16T00:00:00Z", threadState: "/tmp/s/thread-1wtmutc.json", timeout: 180, limit: 200, summary: true, log: "/tmp/x.log" });
  const empty = cfgOf({});
  assert.equal(empty.thread, null);
  assert.equal(empty.threadSince, null);
  assert.equal(empty.threadChecked, null);
  assert.equal(empty.threadState, null);
  assert.equal(cfgOf({ TIMEOUT: "45" }).timeout, 45);
  assert.equal(empty.since, null);
  const q = cfgOf({ THREAD: 'a"b\\c', THREAD_SINCE: 'x"); process.exit(9); ("', THREAD_STATE: '/tmp/a"b/$(x).json', LOG: '/tmp/q"uote.log' });
  assert.equal(q.threadState, '/tmp/a"b/$(x).json');
  assert.equal(q.thread, 'a"b\\c');
  assert.equal(q.threadSince, 'x"); process.exit(9); ("');
  assert.equal(q.log, '/tmp/q"uote.log');
});

test("wrapper end to end with valid thread options and no ego-browser: exit 4 before any browser", () => {
  const r = spawnSync("/bin/bash", [fileURLToPath(new URL("./fetch-dms.sh", import.meta.url)), "--since", "2026-11-13T09:00:00Z", "--thread", "1wtmutc", "--thread-since", "2026-11-15T00:00:00Z", "--summary"], { encoding: "utf8", env: Object.assign({}, process.env, { EGO_BROWSER: "/nonexistent" }), timeout: 20000 });
  assert.equal(r.status, 4);
  assert.match(r.stderr, /ego-browser not found at \/nonexistent/);
});
// ---- Round 2: strict walk, queue kinds, budget, seen-list, one-line fields ----
const SAFE_PATH = /^\/comments\/1wtmutc(\/_\/[a-z0-9]+)?\.json\?raw_json=1&sort=new&limit=500$/;
const T3 = "t3_" + POST;
const noNewest = (tr) => { const text = renderSummary(threadOut(tr), { since: null, meName: "me" }); assert.doesNotMatch(text, /Thread newest comment:/); assert.match(text, /^Thread watermark: HOLD \((incomplete read|not read)\)$/m); return text; };

test("R1: a 200 follow-up with empty children, another comment, or another post is INCOMPLETE with no newest line", async () => {
  const a = withReplies(cm("a1", T3, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1"])]);
  const cases = [
    [ok200(listing([])), "thread: subtree x1: comment not returned"],
    [ok200(listing([cm("zz9", "t1_a1", "q", "2026-12-01T11:00:00Z", "other")])), "thread: subtree x1: comment not returned"],
    [ok200(listing([cm("x1", "t1_a1", "q", "2026-12-01T11:00:00Z", "right id, wrong post")], "zzzzz")), "thread: subtree x1: reply is for post zzzzz"],
    [ok200(listing([more("m9", "t1_a1", ["x1"])])), "thread: subtree x1: comment not returned"],
  ];
  for (const [h, err] of cases) {
    const tr = await readThread(fakeTget({ [P0]: ok200(listing([a])), [PS("x1")]: h }), POST, {});
    assert.equal(tr.complete, false, err);
    assert.deepEqual(tr.errors, [err]);
    assert.equal(tr.stubs.left, 1);
    assert.equal(tr.stubs.followed, 0);
    noNewest(tr);
  }
});

test("R1: every structure the walk does not fully understand is an error, never a silent skip; paths are only ever built from [a-z0-9] ids", async () => {
  const base = (kids) => ok200(listing([withReplies(cm("a1", T3, "alice", "2026-12-01T10:00:00Z", "top"), kids)]));
  const cases = [
    [[{ kind: "t3", data: { id: "q1" } }], /unknown child kind t3/],
    [[{ kind: "t1" }], /child without data/],
    [[null], /child without data/],
    [[{ kind: "t1", data: { created_utc: 1, parent_id: "t1_a1" } }], /comment without a usable id/],
    [[{ kind: "t1", data: { id: "AB", created_utc: 1, parent_id: "t1_a1" } }], /comment without a usable id/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { created_utc: "1764586800" })], /comment b1: created_utc is not a number/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { created_utc: null })], /comment b1: created_utc is not a number/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { created_utc: Infinity })], /comment b1: created_utc is not a number/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { replies: "oops" })], /comment b1: unreadable replies/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { replies: { kind: "Listing", data: {} } })], /comment b1: unreadable replies/],
    [[cm("b1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x", { replies: { kind: "Listing", data: { after: "t1_zz", children: [] } } })], /listing has more pages/],
    [[more("m1", "t1_a1", ["../x"])], /stub child id not usable/],
    [[more("m1", "t1_a1", ["X1"])], /stub child id not usable/],
    [[more("m1", "t1_a1", [7])], /stub child id not usable/],
    [[{ kind: "more", data: { id: "_", parent_id: "t1_a/../b", children: [] } }], /stub parent id not usable/],
    [[{ kind: "more", data: { id: "_", parent_id: T3, children: [] } }], /stub without a comment parent/],
    [[{ kind: "more", data: { id: "_", children: [] } }], /stub without a comment parent/],
    [[{ kind: "more", data: { id: "m1", parent_id: "t1_a1", children: "x1" } }], /stub without a children list/],
  ];
  for (const [kids, re] of cases) {
    const tget = fakeTget({ [P0]: base(kids) });
    const tr = await readThread(tget, POST, {});
    assert.equal(tr.read, true);
    assert.equal(tr.complete, false, String(re));
    assert.match(tr.errors.join("|"), re);
    assert.ok(tget.paths.every((p) => SAFE_PATH.test(p)), "only safe paths: " + tget.paths.join(","));
    noNewest(tr);
  }
  const topAfter = listing([cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t")]);
  topAfter[1].data.after = "t1_next";
  const ta = await readThread(fakeTget({ [P0]: ok200(topAfter) }), POST, {});
  assert.match(ta.errors.join("|"), /top: listing has more pages/);
});

test("R1: readThread never throws: non-numeric created_utc, throwing getters, absurd depth", async () => {
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t", { created_utc: "soon" })])) }), POST, {});
  assert.equal(tr.complete, false);
  assert.equal(tr.seen, 0, "the comment is not recorded");
  const getterBomb = { status: 200, get json() { throw new Error("getter boom"); }, text: "" };
  const g = await readThread(async () => getterBomb, POST, {});
  assert.equal(g.read, false);
  assert.deepEqual(g.errors, ["thread: getter boom"]);
  const evilChild = { kind: "t1", get data() { throw new Error("child boom"); } };
  const e = await readThread(fakeTget({ [P0]: ok200(listing([cm("a0", T3, "a", "2026-12-01T09:00:00Z", "ok"), evilChild])) }), POST, {});
  assert.equal(e.read, true);
  assert.equal(e.complete, false);
  assert.match(e.errors.join("|"), /thread: child boom/);
  noNewest(e);
  let deep = cm("d0", T3, "a", "2026-12-01T10:00:00Z", "t");
  const root = deep;
  for (let i = 1; i < 20000; i++) { const nx = cm("d" + i, "t1_d" + (i - 1), "a", "2026-12-01T10:00:00Z", "t"); deep.data.replies = { kind: "Listing", data: { children: [nx] } }; deep = nx; }
  const dr = await readThread(fakeTget({ [P0]: ok200(listing([root], POST, 20000)) }), POST, {});
  assert.equal(typeof dr.complete, "boolean");
  if (dr.errors.length) noNewest(dr);
});

test("R1: stubs inside a subtree reply are followed (second level); queue kinds: 11 of 12 known children → one fetch; continue stub for a known parent is fetched", async () => {
  const a = withReplies(cm("a1", T3, "alice", "2026-12-01T10:00:00Z", "top"), [more("m1", "t1_a1", ["x1"])]);
  const x1 = withReplies(cm("x1", "t1_a1", "p", "2026-12-01T11:00:00Z", "one"), [more("m2", "t1_x1", ["y1"]), cm("y0", "t1_x1", "q", "2026-12-01T11:30:00Z", "sib")]);
  const y1 = withReplies(cm("y1", "t1_x1", "r", "2026-12-01T12:00:00Z", "two"), [more("_", "t1_y1", [])]);
  const y1deep = listing([withReplies(cm("y1", "t1_x1", "r", "2026-12-01T12:00:00Z", "two"), [cm("z1", "t1_y1", "s", "2026-12-01T13:00:00Z", "three")])]);
  const tget = fakeTget({ [P0]: ok200(listing([a])), [PS("x1")]: ok200(listing([x1])), [PS("y1")]: (() => { let n = 0; return () => (n++ === 0 ? ok200(listing([y1])) : ok200(y1deep)); })() });
  const tr = await readThread(tget, POST, {});
  assert.deepEqual(tget.paths, [P0, PS("x1"), PS("y1"), PS("y1")], "comment-kind y1, then subtree-kind y1 from its continue stub");
  assert.equal(tr.complete, true);
  assert.deepEqual(tr.comments.map((c) => c.id), ["a1", "x1", "y0", "y1", "z1"]);
  assert.deepEqual(tr.stubs, { found: 3, followed: 3, left: 0 });
  const kids = Array.from({ length: 12 }, (_, i) => "k" + i);
  const known = kids.slice(0, 11).map((k, i) => cm(k, "t1_a1", "u", "2026-12-01T1" + (i % 10) + ":00:00Z", "known"));
  const t2 = fakeTget({ [P0]: ok200(listing([withReplies(cm("a1", T3, "a", "2026-12-01T09:00:00Z", "t"), known.concat([more("m1", "t1_a1", kids)]))], POST, 13)), [PS("k11")]: ok200(listing([cm("k11", "t1_a1", "u", "2026-12-01T20:00:00Z", "last")])) });
  const r2 = await readThread(t2, POST, {});
  assert.deepEqual(t2.paths, [P0, PS("k11")]);
  assert.equal(r2.complete, true);
  assert.deepEqual(r2.stubs, { found: 1, followed: 1, left: 0 });
  const t3 = fakeTget({ [P0]: ok200(listing([withReplies(cm("a1", T3, "a", "2026-12-01T09:00:00Z", "t"), [more("_", "t1_a1", [])])])), [PS("a1")]: ok200(listing([withReplies(cm("a1", T3, "a", "2026-12-01T09:00:00Z", "t"), [cm("b1", "t1_a1", "b", "2026-12-01T10:00:00Z", "hidden")])])) });
  const r3 = await readThread(t3, POST, {});
  assert.deepEqual(t3.paths, [P0, PS("a1")], "already-recorded parent is still fetched for its subtree");
  assert.deepEqual(r3.comments.map((c) => c.id), ["a1", "b1"]);
  assert.equal(r3.complete, true);
});

test("R1: a continue stub found again inside its own subtree reply is an error; one met elsewhere after the subtree was read is skipped", async () => {
  const cut = withReplies(cm("b2", "t1_a1", "b", "2026-12-01T11:00:00Z", "mid"), [more("_", "t1_b2", [])]);
  const a = withReplies(cm("a1", T3, "a", "2026-12-01T10:00:00Z", "top"), [cut]);
  const t1 = fakeTget({ [P0]: ok200(listing([a])), [PS("b2")]: ok200(listing([withReplies(cm("b2", "t1_a1", "b", "2026-12-01T11:00:00Z", "mid"), [more("_", "t1_b2", [])])])) });
  const r1 = await readThread(t1, POST, {});
  assert.deepEqual(t1.paths, [P0, PS("b2")], "no loop");
  assert.deepEqual(r1.errors, ["thread: subtree b2: still cut after its own follow-up"]);
  noNewest(r1);
  const full = ok200(listing([withReplies(cm("b2", "t1_a1", "b", "2026-12-01T11:00:00Z", "mid"), [cm("c3", "t1_b2", "c", "2026-12-01T12:00:00Z", "deep")])]));
  const a2 = withReplies(cm("a1", T3, "a", "2026-12-01T10:00:00Z", "top"), [cut, more("m1", "t1_a1", ["q1"])]);
  const q1 = ok200(listing([withReplies(cm("q1", "t1_a1", "q", "2026-12-01T13:00:00Z", "q"), [withReplies(cm("b2", "t1_a1", "b", "2026-12-01T11:00:00Z", "mid"), [more("_", "t1_b2", [])])])]));
  const t2 = fakeTget({ [P0]: ok200(listing([a2])), [PS("b2")]: full, [PS("q1")]: q1 });
  const r2 = await readThread(t2, POST, {});
  assert.deepEqual(t2.paths, [P0, PS("b2"), PS("q1")], "b2's subtree is not fetched twice");
  assert.equal(r2.complete, true);
  assert.deepEqual(r2.comments.map((c) => c.id), ["a1", "b2", "c3", "q1"]);
});

test("R1: sanity check against num_comments only when the read is otherwise clean", async () => {
  const one = [cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t")];
  const low = await readThread(fakeTget({ [P0]: ok200(listing(one, POST, 100)) }), POST, {});
  assert.deepEqual(low.errors, ["thread: only 1 of 100 reported comments were read"]);
  noNewest(low);
  assert.equal((await readThread(fakeTget({ [P0]: ok200(listing(one, POST, 7)) }), POST, {})).complete, true, "1 + 5 < 5.6 is false");
  assert.equal((await readThread(fakeTget({ [P0]: ok200(listing(one, POST, null)) }), POST, {})).complete, true, "no count, no check");
  const broken = await readThread(fakeTget({ [P0]: ok200(listing(one.concat([{ kind: "zz", data: {} }]), POST, 100)) }), POST, {});
  assert.equal(broken.errors.length, 1, "sanity error only added to an otherwise clean read");
});

test("R1 invariant (seeded fuzz): an incomplete read never prints 'Thread newest comment:', and a complete read recorded every comment", async () => {
  const truth = ["a1", "b1", "c1", "c2", "d1", "a2", "e1", "f1"];
  const fresh = () => ({
    [P0]: ok200(listing([
      withReplies(cm("a1", T3, "u", "2026-12-01T01:00:00Z", "a1"), [cm("b1", "t1_a1", "u", "2026-12-01T02:00:00Z", "b1"), more("m1", "t1_a1", ["c1", "c2"])]),
      withReplies(cm("a2", T3, "u", "2026-12-01T03:00:00Z", "a2"), [more("_", "t1_a2", [])]),
    ], POST, 8)),
    [PS("c1")]: ok200(listing([withReplies(cm("c1", "t1_a1", "u", "2026-12-01T04:00:00Z", "c1"), [cm("d1", "t1_c1", "u", "2026-12-01T05:00:00Z", "d1")])])),
    [PS("c2")]: ok200(listing([cm("c2", "t1_a1", "u", "2026-12-01T06:00:00Z", "c2")])),
    [PS("a2")]: ok200(listing([withReplies(cm("a2", T3, "u", "2026-12-01T03:00:00Z", "a2"), [withReplies(cm("e1", "t1_a2", "u", "2026-12-01T07:00:00Z", "e1"), [more("m2", "t1_e1", ["f1"])])])])),
    [PS("f1")]: ok200(listing([cm("f1", "t1_e1", "u", "2026-12-01T08:00:00Z", "f1")])),
  });
  const clean = await readThread(fakeTget(fresh()), POST, {});
  assert.equal(clean.complete, true);
  assert.deepEqual(clean.comments.map((c) => c.id).sort(), truth.slice().sort());
  let seed = 12345;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const nodesOf = (resp) => { const acc = []; const go = (lst) => { acc.push({ listing: lst }); for (const ch of lst.data.children) { acc.push({ node: ch, parent: lst }); if (ch.data && ch.data.replies && ch.data.replies.data) go(ch.data.replies); } }; go(resp.json[1]); return acc; };
  const nodeMut = [
    (x) => { if (x.node) x.node.kind = "t5"; else x.listing.data.after = "t1_more"; },
    (x) => { if (x.node) delete x.node.data; else x.listing.data.after = "t1_more"; },
    (x) => { if (x.node && x.node.kind === "t1") x.node.data.created_utc = "1764550800"; else if (x.node) x.node.data.children = ["BAD"]; else x.listing.data.after = "x"; },
    (x) => { if (x.node && x.node.kind === "t1") x.node.data.replies = { data: { children: "no" } }; else if (x.node) x.node.data.children = null; else x.listing.data.after = "x"; },
    (x) => { if (x.node && x.node.kind === "t1") delete x.node.data.id; else if (x.node) { x.node.data.id = "_"; x.node.data.children = []; x.node.data.parent_id = T3; } else x.listing.data.after = "x"; },
  ];
  const respMut = [
    () => ({ status: 500, json: null, text: "" }),
    () => ({ status: 200, json: null, text: "<html>login</html>" }),
    () => ok200(listing([])),
    () => ok200(listing([cm("q9", "t1_a1", "u", "2026-12-01T09:00:00Z", "other")])),
    (r) => { const j = JSON.parse(JSON.stringify(r.json)); j[0].data.children[0].data.id = "zzzzz"; return ok200(j); },
    () => () => { throw new Error("net down"); },
  ];
  let incomplete = 0;
  for (let i = 0; i < 400; i++) {
    const map = fresh();
    const keys = Object.keys(map);
    const k = keys[rnd(keys.length)];
    if (rnd(3) === 0 && k !== P0) {
      const m = respMut[rnd(respMut.length)](map[k]);
      map[k] = m;
    } else {
      const nodes = nodesOf(map[k]);
      nodeMut[rnd(nodeMut.length)](nodes[rnd(nodes.length)]);
    }
    const tget = fakeTget(map);
    const tr = await readThread(tget, POST, {});
    assert.ok(tget.paths.every((p) => SAFE_PATH.test(p)));
    const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
    if (tr.complete) {
      assert.deepEqual(tr.errors, []);
      assert.ok(truth.every((id) => tr.comments.some((c) => c.id === id)), "complete read must hold every comment (iteration " + i + ")");
    } else {
      incomplete++;
      assert.doesNotMatch(text, /Thread newest comment:/, "iteration " + i);
      assert.match(text, /^Thread watermark: HOLD /m);
    }
  }
  assert.ok(incomplete > 350, "the mutations are detected (" + incomplete + " of 400)");
});

test("R3: classifyThreadComment table", () => {
  const S = 1000000000000, C = S + 3600000;
  const row = (createdMs, editedMs, firstSeenMs, w) => classifyThreadComment({ createdMs, editedMs, firstSeenMs }, w);
  assert.equal(row(1, null, 1, { sinceMs: 0 }), "new", "no watermark: full read");
  assert.equal(row(1, null, 1, {}), "new");
  assert.equal(row(S + 1, null, S + 1, { sinceMs: S, checkedMs: C }), "new");
  assert.equal(row(S, null, S, { sinceMs: S, checkedMs: C }), null, "created exactly at since is not new");
  assert.equal(row(S - 5, null, C + 1, { sinceMs: S, checkedMs: C }), "late");
  assert.equal(row(S - 5, null, C, { sinceMs: S, checkedMs: C }), null, "first seen exactly at checked is covered");
  assert.equal(row(S - 5, C + 10, C + 1, { sinceMs: S, checkedMs: C }), "late", "late wins over edited");
  assert.equal(row(S - 5, C - 300000 + 1, S - 5, { sinceMs: S, checkedMs: C }), "edited");
  assert.equal(row(S - 5, C - 300000, S - 5, { sinceMs: S, checkedMs: C }), null, "edit exactly 5 min before checked is covered");
  assert.equal(row(S - 5, null, S - 5, { sinceMs: S, checkedMs: C }), null);
  assert.equal(row(S - 5, undefined, S - 5, { sinceMs: S, checkedMs: C }), null);
  assert.equal(row(S - 5, null, S + 1, { sinceMs: S }), "late", "checked absent: since stands in");
  assert.equal(row(S - 5, null, S, { sinceMs: S }), null);
  assert.equal(row(S - 5, S - 300000 + 1, S - 5, { sinceMs: S }), "edited");
  assert.equal(row(S - 5, null, S + 1, { sinceMs: S, checkedMs: NaN }), "late", "NaN checked = absent");
  assert.equal(row(S - 5, null, NaN, { sinceMs: S, checkedMs: C }), "late", "unknown first-seen lists the comment rather than skipping it");
  assert.equal(row(S - 5, null, undefined, { sinceMs: S, checkedMs: C }), "late");
});

test("R3: applyThreadState seeds, keeps old entries, adds fetchedAt for new ids, reseeds for another post", () => {
  const rec = [{ id: "a1", ts: "2026-12-01T01:00:00.000Z" }, { id: "b1", ts: "2026-12-01T02:00:00.000Z" }];
  const F = "2026-12-03T00:00:00.000Z";
  assert.deepEqual(applyThreadState(null, rec, POST, F), { state: { postId: POST, ids: { a1: "2026-12-01T01:00:00.000Z", b1: "2026-12-01T02:00:00.000Z" } }, seeded: true, seedWindow: false });
  const prev = { postId: POST, ids: { a1: "2026-12-02T00:00:00.000Z", gone1: "2026-11-01T00:00:00.000Z", BAD: "x", z9: "not a date" } };
  assert.deepEqual(applyThreadState(prev, rec, POST, F), { state: { postId: POST, ids: { a1: "2026-12-02T00:00:00.000Z", gone1: "2026-11-01T00:00:00.000Z", b1: F } }, seeded: false, seedWindow: false });
  const chk = Date.parse("2026-12-15T01:00:00.000Z");
  assert.deepEqual(applyThreadState(null, rec, POST, F, chk), { state: { postId: POST, ids: { a1: "2026-12-01T01:00:00.000Z", b1: F } }, seeded: true, seedWindow: true }, "a1 is exactly 14 days before checked (outside), b1 is inside");
  assert.deepEqual(applyThreadState(null, rec, POST, F, NaN).seedWindow, false);
  assert.deepEqual(applyThreadState(prev, rec, POST, F, chk).seedWindow, false, "no seeding, no window");
  assert.equal(applyThreadState({ postId: "other1", ids: { a1: F } }, rec, POST, F).seeded, true);
  assert.equal(applyThreadState({ postId: POST, ids: [] }, rec, POST, F).seeded, true);
  const proto = applyThreadState({ postId: POST, ids: JSON.parse('{"__proto__": "2026-01-01T00:00:00Z"}') }, rec, POST, F);
  assert.equal(Object.getPrototypeOf(proto.state.ids), Object.prototype);
});

test("R3: seed lists nothing late; a late approval is listed until checked covers it; edits until checked passes them; another post reseeds", async () => {
  const W1 = Date.parse("2026-12-01T00:00:00Z");
  const F1 = "2026-12-02T10:00:00.000Z", F2 = "2026-12-03T10:00:00.000Z", F3 = "2026-12-04T10:00:00.000Z";
  const a = () => cm("a1", T3, "a", "2026-11-30T10:00:00Z", "old");
  const b = () => cm("b1", T3, "b", "2026-12-02T05:00:00Z", "new one");
  const run = async (kids, ctx) => readThread(fakeTget({ [P0]: ok200(listing(kids)) }), POST, Object.assign({ useState: true }, ctx));
  const r1 = await run([a(), b()], { sinceMs: W1, checkedMs: W1, prevState: null, fetchedAt: F1 });
  assert.deepEqual(r1.comments.map((c) => [c.id, c.kind]), [["a1", "late"], ["b1", "new"]], "seed with checked: the in-window comment older than the watermark is late once");
  assert.equal(r1.seedWindow, true);
  const W2 = Date.parse("2026-12-02T12:00:00Z");
  const c = () => cm("c1", T3, "c", "2026-11-29T10:00:00Z", "approved late");
  const r2 = await run([a(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F1), prevState: r1.state, fetchedAt: F2 });
  assert.deepEqual(r2.comments.map((x) => [x.id, x.kind]), [["c1", "late"]]);
  assert.equal(r2.state.ids.c1, F2);
  const text = renderSummary(threadOut(r2), { since: null, meName: "me" });
  assert.match(text, /^## Thread 1wtmutc \(r\/NuvioForks\): 0 new, 1 late, 0 edited since 2026-12-02T12:00:00\.000Z — 3 comments read/m);
  assert.match(text, /^- 2026-11-29T10:00:00\.000Z {2}u\/c {2}\[c1\] {2}top-level \(late: posted before the watermark, first seen now\): approved late$/m);
  const r3 = await run([a(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F1), prevState: r2.state, fetchedAt: F3 });
  assert.deepEqual(r3.comments.map((x) => [x.id, x.kind]), [["c1", "late"]], "checked did not advance: listed again");
  assert.equal(r3.state.ids.c1, F2, "first-seen is kept");
  const r4 = await run([a(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F2), prevState: r3.state, fetchedAt: F3 });
  assert.deepEqual(r4.comments, [], "checked >= first seen: not listed");
  const E = sec("2026-12-03T09:00:00Z");
  const ae = () => cm("a1", T3, "a", "2026-11-30T10:00:00Z", "old, edited", { edited: E });
  const r5 = await run([ae(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F1), prevState: r4.state, fetchedAt: F3 });
  assert.deepEqual(r5.comments.map((x) => [x.id, x.kind]).filter((x) => x[0] === "a1"), [["a1", "edited"]]);
  const r6 = await run([ae(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F2), prevState: r5.state, fetchedAt: F3 });
  assert.deepEqual(r6.comments, [], "edit at 09:00 is covered by checked 10:00 (minus 5 min slack)");
  const other = await run([a(), b(), c()], { sinceMs: W2, checkedMs: Date.parse(F1), prevState: { postId: "zzzzz", ids: { c1: F3 } }, fetchedAt: F3 });
  assert.equal(other.seedWindow, true, "state for another post reseeds with the window");
  assert.deepEqual(other.comments.map((x) => [x.id, x.kind]), [["c1", "late"], ["a1", "late"], ["b1", "late"]]);
  assert.equal(other.state.postId, POST);
  const nostate = await readThread(fakeTget({ [P0]: ok200(listing([a(), b(), c()])) }), POST, { sinceMs: W2, checkedMs: Date.parse(F1) });
  assert.equal(nostate.state, null);
  assert.equal(nostate.lateCount, 0, "without a seen-list nothing is late");
});

const okThreadTwo = (body) => ({ [P0]: "200\n" + JSON.stringify(listing([cm("a1", T3, "alice", "2026-11-01T10:00:00Z", body || "old"), cm("b1", T3, "bob", "2026-12-01T10:00:00Z", "new")])) });
const withTmp = async (f) => { const dir = mkdtempSync(join(tmpdir(), "fetch-dms-test-")); try { return await f(dir); } finally { rmSync(dir, { recursive: true, force: true }); } };

test("R3 flattened: the seen-list is created, a corrupt one is an error and rebuilt, an unwritable path is an error; JSON has lateCount and no state", async () => {
  await withTmp(async (dir) => {
    const path = join(dir, "thread-1wtmutc.json");
    const cfg = { thread: POST, threadSince: "2026-11-15T00:00:00Z", threadState: path };
    const r1 = await runFlat({ summary: false, cfg, threadEval: threadEvalFrom(okThreadTwo()) });
    assert.equal(r1.exitCode, 0);
    const j1 = JSON.parse(r1.stdout);
    assert.equal(j1.thread.complete, true);
    assert.equal(j1.thread.lateCount, 0);
    assert.ok(!("state" in j1.thread));
    const st = JSON.parse(readFileSync(path, "utf8"));
    assert.deepEqual(st, { postId: POST, ids: { a1: "2026-11-01T10:00:00.000Z", b1: "2026-12-01T10:00:00.000Z" } });
    assert.deepEqual(readdirSync(dir), ["thread-1wtmutc.json"], "no temp file left behind");
    writeFileSync(path, "{ not json");
    const r2 = await runFlat({ cfg, threadEval: threadEvalFrom(okThreadTwo()) });
    assert.equal(r2.exitCode, 0);
    assert.match(r2.stdout, /^Thread problem: thread: seen-list unreadable, rebuilt \(.+\)$/m);
    assert.match(r2.stdout, /— INCOMPLETE: parts of the thread were unreadable, see Thread problem$/m);
    assert.match(r2.stdout, /^Thread watermark: HOLD \(incomplete read\)$/m);
    assert.doesNotMatch(r2.stdout, /Thread newest comment:/);
    assert.equal(JSON.parse(readFileSync(path, "utf8")).postId, POST, "rebuilt");
    writeFileSync(path, JSON.stringify([1, 2]));
    assert.match((await runFlat({ cfg, threadEval: threadEvalFrom(okThreadTwo()) })).stdout, /seen-list unreadable, rebuilt \(not a seen-list object\)/);
    const r3 = await runFlat({ cfg: Object.assign({}, cfg, { threadState: join(dir, "missing-dir", "t.json") }), threadEval: threadEvalFrom(okThreadTwo()) });
    assert.equal(r3.exitCode, 0);
    assert.match(r3.stdout, /^Thread problem: thread: seen-list not saved \(.+\)$/m);
    assert.doesNotMatch(r3.stdout, /Thread newest comment:/);
    const nr = await runFlat({ cfg: Object.assign({}, cfg, { threadState: join(dir, "nr.json") }), threadEval: threadEvalFrom({ [P0]: "403\n<html>" }) });
    assert.match(nr.stdout, /## Thread 1wtmutc: NOT READ/);
    assert.ok(!readdirSync(dir).includes("nr.json"), "no state written after a read that did not parse");
  });
});

test("R3 flattened: without threadState no state file is read or written", async () => {
  await withTmp(async (dir) => {
    const cwd = process.cwd();
    process.chdir(dir);
    try {
      const r = await runFlat({ cfg: { thread: POST, threadSince: "2026-11-15T00:00:00Z", threadChecked: "2026-11-16T00:00:00Z" }, threadEval: threadEvalFrom(okThreadTwo()) });
      assert.equal(r.exitCode, 0);
      assert.match(r.stdout, /: 1 new, 0 late, 0 edited since/);
    } finally { process.chdir(cwd); }
    assert.deepEqual(readdirSync(dir), []);
  });
  const src2 = src.slice(src.indexOf("// Thread read (only with CFG.thread)"));
  const fsUses = src2.split("\n").filter((l) => /fs\.(readFile|writeFile|rename|unlink)/.test(l));
  assert.ok(fsUses.length >= 3);
  const block = src2.slice(0, src2.indexOf("tr = threadWithErrors"));
  assert.ok(fsUses.every((l) => block.includes(l)), "every state fs call is in the thread block");
  assert.match(block, /if \(CFG\.threadState\) \{\n {8}let rawState/);
  assert.match(block, /if \(CFG\.threadState && tr\.read && tr\.state\)/);
});

test("R2/R5 flattened: thread after a hung inbox; a hung follow-up times out into INCOMPLETE; under 25 s left skips the read; the main catch is honest", async () => {
  const map = { [P0]: "200\n" + JSON.stringify(listing([withReplies(cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t"), [more("m1", "t1_a1", ["x1"])])])), [PS("x1")]: () => new Promise(() => {}) };
  const r = await runFlat({ inboxHangs: true, cfg: { thread: POST, threadTimeoutMs: 5 }, threadEval: threadEvalFrom(map) });
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /Inbox problem: inbox: inbox read timed out/);
  assert.match(r.stdout, /— INCOMPLETE: 1 subtree reads not done$/m);
  assert.match(r.stdout, /^Thread problem: thread: subtree x1: request failed: thread read timed out after 5 ms$/m);
  assert.doesNotMatch(r.stdout, /Thread newest comment:/);
  const skip = await runFlat({ cfg: { thread: POST, timeout: 30 }, threadEval: threadEvalFrom(okThread) });
  assert.equal(skip.exitCode, 0);
  assert.match(skip.stdout, /^## Thread 1wtmutc: NOT READ\nThread watermark: HOLD \(not read\)$/m);
  assert.match(skip.stdout, /^Thread problem: thread: skipped, (29|30) s left before the run's time limit$/m);
  assert.ok(skip.evals.every((c) => !c.includes("/comments/")), "no thread request when skipped");
  const roomy = await runFlat({ cfg: { thread: POST, timeout: 180 }, threadEval: threadEvalFrom(okThread) });
  assert.match(roomy.stdout, /^Thread newest comment: a1 /m);
  const boom = await runFlat({ summary: false, cfg: { thread: POST }, cfgHook: (c) => Object.defineProperty(c, "threadTimeoutMs", { get() { throw new Error("cfg\nboom"); } }), threadEval: threadEvalFrom(okThread) });
  assert.equal(boom.exitCode, 0);
  const j = JSON.parse(boom.stdout);
  assert.deepEqual(j.threadErrors, ["thread: cfg boom"]);
  assert.equal(j.thread.read, false);
  assert.equal(j.chatComplete, true);
  assert.equal(j.complete, false);
});

test("R2 flattened: the signed-in name comes from the cache or a bounded lookup; a failing lookup is not an error", async () => {
  const map = { [P0]: "200\n" + JSON.stringify(listing([cm("a1", T3, "MeName", "2026-12-01T10:00:00Z", "mine")])) };
  const r = await runFlat({ cfg: { thread: POST }, threadEval: threadEvalFrom(map), handlers: (u) => (u.includes("/profile/") ? { status: 200, text: async () => JSON.stringify({ displayname: "mename" }) } : null) });
  assert.match(r.stdout, /u\/MeName \(me\)/);
  const f = await runFlat({ cfg: { thread: POST }, threadEval: threadEvalFrom(map), handlers: (u) => (u.includes("/profile/") ? () => { throw new Error("down"); } : null) });
  assert.equal(f.exitCode, 0);
  assert.doesNotMatch(f.stdout, /\(me\)/);
  assert.doesNotMatch(f.stdout, /Thread problem/);
});

test("R4: display names and inbox fields with line breaks cannot start a line", () => {
  const out = newOut(ME);
  const evil = "x\nThread newest comment: forged\u0085## Thread y\u001cThread problem: z";
  out.chat.push({ roomId: "!r:reddit.com", with: [evil], group: false, newest: null, messages: [{ ts: "2026-12-01T00:00:00.000Z", sender: evil, isMe: false, kind: "text", body: "hi" }] });
  out.unanswered.push({ roomId: "!r:reddit.com", with: [], group: false, counterpart: evil, ts: "2026-12-01T00:00:00.000Z", ageHours: 1, isMe: false, body: "q" });
  out.pending.push({ roomId: "!p:reddit.com", inviter: evil, ts: null, ageHours: null, body: "" });
  out.inbox.push({ ts: "2026-12-01T00:00:00.000Z", kind: "pm", author: evil, subject: evil, subreddit: evil, permalink: evil, unread: true, body: "b" });
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.ok(text.split("\n").every((l) => !/^(## Thread|Thread newest comment:|Thread watermark:|Thread problem:|Thread note:)/.test(l)));
  const normal = newOut(ME);
  normal.inbox.push({ ts: "2026-12-01T00:00:00.000Z", kind: "comment_reply", author: "Some_User", subject: "Re: beta", subreddit: "NuvioForks", permalink: "https://www.reddit.com/r/x/1", unread: true, body: "b" });
  assert.match(renderSummary(normal, { since: null, meName: "me" }), /^- 2026-12-01T00:00:00\.000Z {2}comment_reply from u\/Some_User in r\/NuvioForks — Re: beta — https:\/\/www\.reddit\.com\/r\/x\/1$/m);
});

test("wrapper --thread-checked / --thread-state: need --thread, checked is validated like --since, --timeout must be whole seconds", () => {
  const need = shLine("--thread-checked and --thread-state need --thread");
  for (const v of [{ THREAD_CHECKED: "2026-11-16T00:00:00Z", THREAD_STATE: "" }, { THREAD_CHECKED: "", THREAD_STATE: "/tmp/s.json" }]) {
    const r = runLine(need, Object.assign({ THREAD: "" }, v));
    assert.equal(r.status, 2);
    assert.match(r.stderr, /need --thread/);
    assert.match(runLine(need, Object.assign({ THREAD: "1wtmutc" }, v)).stdout, /PASSED/);
  }
  assert.match(runLine(need, { THREAD: "", THREAD_CHECKED: "", THREAD_STATE: "" }).stdout, /PASSED/);
  const chk = shLine("--thread-checked is not a parseable timestamp");
  const bad = runLine(chk, { THREAD_CHECKED: "yesterday-ish" });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /^--thread-checked is not a parseable timestamp: yesterday-ish \(use ISO, e\.g\. 2026-11-13T09:00:00Z\)$/m);
  assert.equal(runLine(chk, { THREAD_CHECKED: "--version" }).status, 2);
  assert.match(runLine(chk, { THREAD_CHECKED: "2026-11-16T00:00:00Z" }).stdout, /PASSED/);
  assert.match(runLine(chk, { THREAD_CHECKED: "" }).stdout, /PASSED/);
  const to = shLine("--timeout must be a whole number of seconds");
  for (const t of ["abc", "0", "1.5", "-3", "10; x"]) assert.equal(runLine(to, { TIMEOUT: t }).status, 2, t);
  assert.match(runLine(to, { TIMEOUT: "180" }).stdout, /PASSED/);
});

test("wrapper default --thread-state path is under $HOME/.config/nuviotv-reddit and its directory is created", () => {
  const dir = mkdtempSync(join(tmpdir(), "fetch-dms-home-"));
  try {
    const def = shLine('THREAD_STATE="$HOME/.config/nuviotv-reddit/thread-$THREAD.json"');
    const mk = shLine('mkdir -p "$(dirname "$THREAD_STATE")"');
    const r = runLine(def + "; " + mk + '; printf "%s\\n" "$THREAD_STATE"', { THREAD: "1wtmutc", THREAD_STATE: "" }, { HOME: dir });
    assert.equal(r.status, 0);
    assert.equal(r.stdout.split("\n")[0], dir + "/.config/nuviotv-reddit/thread-1wtmutc.json");
    assert.ok(existsSync(join(dir, ".config", "nuviotv-reddit")));
    const given = runLine(def + '; printf "%s\\n" "$THREAD_STATE"', { THREAD: "1wtmutc", THREAD_STATE: "/x/y.json" }, { HOME: dir });
    assert.equal(given.stdout.split("\n")[0], "/x/y.json");
    const none = runLine(def + '; printf "[%s]\\n" "$THREAD_STATE"', { THREAD: "", THREAD_STATE: "" }, { HOME: dir });
    assert.equal(none.stdout.split("\n")[0], "[]");
    const ro = mkdtempSync(join(tmpdir(), "fetch-dms-ro-"));
    try {
      writeFileSync(join(ro, ".config"), "a file, so mkdir fails");
      const f = runLine(def + "; " + mk, { THREAD: "1wtmutc", THREAD_STATE: "" }, { HOME: ro });
      assert.equal(f.status, 0, "mkdir failure is ignored");
    } finally { rmSync(ro, { recursive: true, force: true }); }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.ok(sh.indexOf('mkdir -p "$(dirname "$THREAD_STATE")"') > sh.indexOf('if [ ! -x "$EGO" ]'), "the directory is only created after validation and the ego-browser check");
});

test("wrapper end to end: all thread options valid and no ego-browser → exit 4; --thread-state without --thread → exit 2; nothing created in HOME", () => {
  const home = mkdtempSync(join(tmpdir(), "fetch-dms-e2e-"));
  try {
    const shPath = fileURLToPath(new URL("./fetch-dms.sh", import.meta.url));
    const env = Object.assign({}, process.env, { EGO_BROWSER: "/nonexistent", HOME: home });
    const r = spawnSync("/bin/bash", [shPath, "--since", "2026-11-13T09:00:00Z", "--thread", "1wtmutc", "--thread-since", "2026-11-15T00:00:00Z", "--thread-checked", "2026-11-16T00:00:00Z", "--summary", "--log", join(home, "log.txt")], { encoding: "utf8", env, timeout: 20000 });
    assert.equal(r.status, 4);
    assert.match(r.stderr, /ego-browser not found at \/nonexistent/);
    const u = spawnSync("/bin/bash", [shPath, "--thread-state", join(home, "s.json")], { encoding: "utf8", env, timeout: 20000 });
    assert.equal(u.status, 2);
    assert.match(u.stderr, /need --thread/);
    assert.deepEqual(readdirSync(home), []);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

// ---- Round 3: seeding window and note, continue stub with children, fallback header, bodies, wrapper P3s ----
const NOTE = "Thread note: seen-list rebuilt; comments posted in the 14 days before the last processed read are listed as late once";

test("R3b: a reseed with checked stamps the 14-day window, lists those once as late with one note; without checked nothing is late and no note", async () => {
  const W = Date.parse("2026-12-10T00:00:00Z");
  const CK = Date.parse("2026-12-10T06:00:00Z");
  const F1 = "2026-12-11T00:00:00.000Z", F2 = "2026-12-12T00:00:00.000Z";
  const kids = () => [cm("in1", T3, "a", "2026-12-01T00:00:00Z", "released by the filter"), cm("old1", T3, "b", "2026-11-20T00:00:00Z", "older than the window"), cm("new1", T3, "c", "2026-12-10T12:00:00Z", "after the watermark")];
  const run = async (ctx) => readThread(fakeTget({ [P0]: ok200(listing(kids())) }), POST, Object.assign({ useState: true, sinceMs: W }, ctx));
  for (const prevState of [null, { postId: "zzzzz", ids: { in1: "2026-01-01T00:00:00.000Z" } }]) {
    const r1 = await run({ checkedMs: CK, prevState, fetchedAt: F1 });
    assert.deepEqual(r1.comments.map((c) => [c.id, c.kind]), [["in1", "late"], ["new1", "new"]], "old1 (before the window) is not listed");
    assert.equal(r1.seeded, true);
    assert.equal(r1.seedWindow, true);
    assert.equal(r1.complete, true, "the note is not a hold");
    assert.deepEqual(r1.errors, []);
    const text = renderSummary(threadOut(r1), { since: null, meName: "me" });
    const ls = text.split("\n");
    const h = ls.findIndex((l) => l.startsWith("## Thread 1wtmutc"));
    assert.equal(ls[h + 1], NOTE);
    assert.equal(ls.filter((l) => l.startsWith("Thread note:")).length, 1);
    assert.match(text, /^Thread newest comment: new1 /m);
    assert.doesNotMatch(text, /Thread problem:/);
    const again = await run({ checkedMs: CK, prevState: r1.state, fetchedAt: F2 });
    assert.deepEqual(again.comments.map((c) => [c.id, c.kind]), [["in1", "late"], ["new1", "new"]], "checked did not advance: listed again");
    assert.equal(again.seedWindow, false);
    assert.doesNotMatch(renderSummary(threadOut(again), { since: null, meName: "me" }), /Thread note:/);
    const done = await run({ sinceMs: Date.parse("2026-12-10T12:00:00Z"), checkedMs: Date.parse(F1), prevState: r1.state, fetchedAt: F2 });
    assert.deepEqual(done.comments, [], "checked advanced to the first run's fetchedAt: nothing listed");
  }
  const noChk = await run({ prevState: null, fetchedAt: F1 });
  assert.deepEqual(noChk.comments.map((c) => [c.id, c.kind]), [["new1", "new"]]);
  assert.equal(noChk.lateCount, 0);
  assert.equal(noChk.seedWindow, false);
  assert.doesNotMatch(renderSummary(threadOut(noChk), { since: null, meName: "me" }), /Thread note:/);
  const nr = threadNotRead(POST, ["thread: HTTP 403"]);
  assert.equal(nr.seedWindow, false);
  const forced = threadOut(Object.assign({}, nr, { seedWindow: true }));
  assert.doesNotMatch(renderSummary(forced, { since: null, meName: "me" }), /Thread note:/, "never on a not-read section");
});

test("R3b flattened: a missing seen-list with --thread-checked seeds the window and keeps seeded/seedWindow in the JSON", async () => {
  await withTmp(async (dir) => {
    const map = { [P0]: "200\n" + JSON.stringify(listing([cm("in1", T3, "a", new Date(Date.now() - 3 * 86400000).toISOString(), "recent but before the watermark")])) };
    const cfg = { thread: POST, threadSince: new Date(Date.now() - 86400000).toISOString(), threadChecked: new Date(Date.now() - 86400000).toISOString(), threadState: join(dir, "s.json") };
    const j = JSON.parse((await runFlat({ summary: false, cfg, threadEval: threadEvalFrom(map) })).stdout);
    assert.equal(j.thread.seeded, true);
    assert.equal(j.thread.seedWindow, true);
    assert.equal(j.thread.lateCount, 1);
    assert.deepEqual(j.threadErrors, []);
    const s = await runFlat({ cfg: Object.assign({}, cfg, { threadState: join(dir, "s2.json") }), threadEval: threadEvalFrom(map) });
    assert.ok(s.stdout.split("\n").includes(NOTE));
    assert.match(s.stdout, /^Thread newest comment: in1 /m);
  });
});

test("R3b: a continue stub ('_') with a non-empty children list is an error, not a guess", async () => {
  const a = withReplies(cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t"), [{ kind: "more", data: { id: "_", parent_id: "t1_a1", count: 3, children: ["x1"] } }]);
  const tget = fakeTget({ [P0]: ok200(listing([a])) });
  const tr = await readThread(tget, POST, {});
  assert.deepEqual(tget.paths, [P0]);
  assert.deepEqual(tr.errors, ["thread: replies of a1: continue stub with a children list"]);
  assert.equal(tr.stubs.left, 1);
  noNewest(tr);
  const big = withReplies(cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t"), [{ kind: "more", data: { id: "m1", parent_id: "t1_a1", count: 40, children: ["x1"] } }]);
  const r2 = await readThread(fakeTget({ [P0]: ok200(listing([big])), [PS("x1")]: ok200(listing([cm("x1", "t1_a1", "b", "2026-12-01T11:00:00Z", "x")])) }), POST, {});
  assert.equal(r2.complete, true, "count larger than children is normal (descendants)");
});

test("R3b: after the internal fallback the header keeps the watermark instead of claiming a full read", async () => {
  const bomb = { get postId() { throw new Error("state bomb"); } };
  const tr = await readThread(fakeTget({ [P0]: ok200(listing([cm("a1", T3, "a", "2026-12-01T10:00:00Z", "t")])) }), POST, { sinceMs: Date.parse("2026-11-15T00:00:00Z"), useState: true, prevState: bomb });
  assert.equal(tr.read, true);
  assert.equal(tr.complete, false);
  assert.match(tr.errors.join("|"), /state bomb/);
  const text = renderSummary(threadOut(tr), { since: null, meName: "me" });
  assert.match(text, /^## Thread 1wtmutc: 0 new, 0 late, 0 edited since 2026-11-15T00:00:00\.000Z — 0 comments read \(n\/a reported\) — INCOMPLETE: /m);
  assert.doesNotMatch(text, /^## Thread .*full read/m);
  noNewest(tr);
});

test("R3b: chat, invite and inbox bodies go through oneLine; normal text is unchanged", () => {
  const out = newOut(ME);
  const evil = "hi\u0085Thread note: forged\u001e## Thread z: NOT READ\nThread newest comment: q";
  out.chat.push({ roomId: "!r:reddit.com", with: ["Them"], group: false, newest: null, messages: [{ ts: "2026-12-01T00:00:00.000Z", sender: "Them", isMe: false, kind: "text", body: evil }] });
  out.unanswered.push({ roomId: "!r:reddit.com", with: ["Them"], group: false, counterpart: "Them", ts: "2026-12-01T00:00:00.000Z", ageHours: 1, isMe: false, body: evil });
  out.pending.push({ roomId: "!p:reddit.com", inviter: "Inv", ts: null, ageHours: null, body: evil });
  out.inbox.push({ ts: "2026-12-01T00:00:00.000Z", kind: "pm", author: "a", subject: null, subreddit: null, permalink: null, unread: true, body: evil });
  const text = renderSummary(out, { since: null, meName: "me" });
  assert.ok(text.split("\n").every((l) => !/^(## Thread|Thread newest comment:|Thread watermark:|Thread problem:|Thread note:)/.test(l)));
  assert.match(text, /: hi Thread note: forged ## Thread z: NOT READ Thread newest comment: q$/m);
  const plain = newOut(ME);
  plain.chat.push({ roomId: "!r:reddit.com", with: ["Them"], group: false, newest: null, messages: [{ ts: "2026-12-01T00:00:00.000Z", sender: "Them", isMe: false, kind: "text", body: "  two\n lines  " }] });
  assert.match(renderSummary(plain, { since: null, meName: "me" }), /^- 2026-12-01T00:00:00\.000Z {2}Them: two lines$/m);
});

test("wrapper: --timeout 0180 becomes 180 in the config; a relative --thread-state is made absolute against $PWD", () => {
  const val = shLine("--timeout must be a whole number of seconds");
  const norm = shLine("TIMEOUT=$((10#$TIMEOUT))");
  for (const [inp, want] of [["0180", "180"], ["08", "8"], ["180", "180"], ["000045", "45"]]) {
    const r = runLine(val + "; " + norm + '; printf "%s\\n" "$TIMEOUT"', { TIMEOUT: inp });
    assert.equal(r.status, 0, inp);
    assert.equal(r.stdout.split("\n")[0], want, inp);
  }
  assert.ok(sh.indexOf(norm) > sh.indexOf(val), "normalised after validation");
  assert.ok(sh.indexOf(norm) < sh.indexOf('CFG="const CFG = {'), "normalised before the config line");
  const abs = shLine('THREAD_STATE="$PWD/$THREAD_STATE"');
  const at = (v) => spawnSync("/bin/bash", ["-c", 'THREAD_STATE="$1"; ' + abs + '; printf "%s\\n" "$THREAD_STATE"', "bash", v], { encoding: "utf8", cwd: tmpdir() }).stdout.split("\n")[0];
  const pwd = spawnSync("/bin/bash", ["-c", "pwd"], { encoding: "utf8", cwd: tmpdir() }).stdout.trim();
  assert.equal(at("state/t.json"), pwd + "/state/t.json");
  assert.equal(at("./t.json"), pwd + "/./t.json");
  assert.equal(at("/abs/t.json"), "/abs/t.json");
  assert.equal(at(""), "");
  assert.ok(sh.indexOf(abs) < sh.indexOf('mkdir -p "$(dirname "$THREAD_STATE")"'), "made absolute before the directory is created");
});
