// Runs the Insights model (src/insights/10-model.js) on a small fixture: node test/insights-model.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = ['10-model.js', '15-prompts.js'].map(f => fs.readFileSync(new URL(`../src/insights/${f}`, import.meta.url), 'utf8')).join('\n');
globalThis.window = {};
// Evaluates this repo's own source file (no outside input), the same way the build concatenates it.
const M = new Function('pretty', `${src}; return { insTopics, insUnused, insMatchMr, insChecklist, insSignature, insKeys, insRuns, insStatus, insTrend, insFreshness, insProgress, insReport, insRunPrompt, insWritePrompt, insAutomatePrompt, insCaseFile };`)(s => s);

const day = 86400, now = 1_800_000_000;
const res = {
  exists: true, dir: '/p/docs/insights',
  docs: [{ file: 'docs/einvoice.json', mtime: now - 20 * day, data: {
    title: 'E-Invoice: tổng hợp', summary: 's', source: '/a/x.md; /a/y.md; /a/x.md',
    requirements: [
      { id: 'REQ-1', text: 'Confirm creates EINVOICE_PROVISIONING and moves to PENDING_CONFIRM' },
      { id: 'REQ-2', text: 'Webhook from CQT_GATEWAY updates TAX_STATUS' },
    ] } }],
  testcases: [{ file: 'testcases/einvoice.json', mtime: now - 20 * day, data: { cases: [
    { id: 'TC-1', title: 'confirm', requirement: 'REQ-1', priority: 'High', status: 'untested' },
    { id: 'TC-2', title: 'webhook', requirement: 'REQ-2, REQ-9', priority: 'Low', status: 'blocked' },
  ] } }],
  diagrams: [
    { file: 'einvoice-01-order.mmd', kind: 'mermaid', mtime: now - 21 * day, source: '%% title: Order\nstateDiagram-v2\n DRAFT --> PENDING_CONFIRM\n PENDING_CONFIRM --> EINVOICE_PROVISIONING' },
    { file: 'einvoice-02-webhook.mmd', kind: 'mermaid', mtime: now - 21 * day, source: 'flowchart LR\n CQT_GATEWAY --> TAX_STATUS' },
    { file: '01-wf01-pricing.mmd', kind: 'mermaid', mtime: now - 30 * day, source: 'flowchart LR\n A --> B' },
  ],
};

const topics = M.insTopics(res);
assert.equal(topics.length, 2, 'one topic plus the unsorted group');
const [t, other] = topics;
assert.equal(t.slug, 'einvoice');
assert.equal(t.diagrams.length, 2, 'einvoice-* diagrams join the topic');
assert.ok(other.other && other.diagrams.length === 1, 'a diagram no topic names is unsorted, and last');
assert.deepEqual(t.sources, ['/a/x.md', '/a/y.md'], 'sources split and deduplicated');
assert.deepEqual(t.keys, ['einvoice', 'e-invoice'], 'keys from the slug and the title head');
assert.deepEqual(t.reqs.map(r => r.id), ['REQ-1', 'REQ-2', 'REQ-9'], 'a cited requirement the document lacks still gets a row');
const row = id => t.trace.find(r => r.req.id === id);
assert.deepEqual(row('REQ-1').diagrams, ['einvoice-01-order.mmd'], 'shared state names link a requirement to its diagram');
assert.deepEqual(row('REQ-2').diagrams, ['einvoice-02-webhook.mmd']);
assert.equal(row('REQ-2').cases.length, 1);
assert.equal(t.n.ran, 0);
assert.equal(M.insUnused(t, now * 1000), 20, 'never run and 20 days old: folded');
assert.equal(M.insUnused(t, (now - 19 * day) * 1000), 0, 'a day old: shown');

const m = M.insMatchMr(topics, { title: 'fix: x', source: 'feature/12-e-invoice-confirm', body: 'covers REQ-1', tags: [] }, ['apps/a/einvoice/form.tsx', 'apps/b/c.ts']);
assert.equal(m.length, 1);
assert.deepEqual(m[0].exact.map(c => c.id), ['TC-1'], 'a cited requirement picks its cases');
assert.deepEqual(m[0].words, ['e-invoice']);
assert.deepEqual(m[0].files, ['apps/a/einvoice/form.tsx']);
assert.equal(M.insMatchMr(topics, { title: 'chore', source: 'x', body: '', tags: [] }, []).length, 0, 'unrelated MR: nothing');

assert.match(M.insChecklist(t, t.cases), /- \[ \] \*\*TC-2\*\* webhook · Low \(REQ-2, REQ-9\)/);
assert.notEqual(M.insSignature(res), M.insSignature({ ...res, diagrams: res.diagrams.map((d, i) => (i ? d : { ...d, mtime: d.mtime + 1 })) }), 'a rewritten file changes the signature');
console.log('insights-model ok');
// Whole words only: "einvoice" is a substring of "CreateInvoiceFields" but not one of its words.
assert.equal(M.insMatchMr(topics, { title: 'x', source: 'y', body: '', tags: [] }, ['apps/finance/CreateInvoiceFields.tsx']).length, 0);
assert.equal(M.insMatchMr(topics, { title: 'x', source: 'y', body: '', tags: [] }, ['apps/partner/PartnerEinvoiceTenant.tsx']).length, 1);
console.log('insights-model words ok');
// An MR about one part of a topic gets the cases that name that part first.
{
  const fx = M.insTopics({ exists: true, dir: '/p', docs: [], diagrams: [], testcases: [{ file: 'pay.json', mtime: 1, data: { cases: [
    { id: 'TC-1', title: 'Refund keeps the ledger balanced', priority: 'Low' },
    { id: 'TC-2', title: 'Checkout shows the total', priority: 'Critical' },
    { id: 'TC-3', title: 'Checkout applies a voucher', priority: 'High' },
    { id: 'TC-4', title: 'Checkout rounds to dong', priority: 'High' },
    { id: 'TC-5', title: 'Checkout retries on timeout', priority: 'High' },
    { id: 'TC-6', title: 'Checkout logs the order', priority: 'High' },
  ] } }] });
  const h = M.insMatchMr(fx, { title: 'fix(pay): refund rounding', source: '', body: '', tags: [] }, ['apps/pay/PayRefundDialog.tsx'])[0];
  assert.equal(h.related[0].id, 'TC-1', 'the refund case comes first');
  assert.ok(!h.related.some(c => c.id === 'TC-2'), '"checkout" is in most cases: it says nothing');
}
console.log('insights-model related ok');

// Runs: a history in `runs`, or one run in the case's own fields; trend, freshness, progress, report, prompts.
{
  const legacy = { id: 'TC-L', status: 'pass', ran_at: '2026-12-03T06:40:00Z', run_note: 'ok', evidence: 'a.png', commit: 'abc12345' };
  assert.equal(M.insRuns(legacy).length, 1, 'fields on the case are its one run');
  assert.equal(M.insRuns({ id: 'x', status: 'blocked' }).length, 0, 'a status with no time or note is no run');
  const hist = { id: 'TC-H', runs: [
    { status: 'fail', ran_at: '2026-12-03T08:00:00Z', commit: 'def67890' },
    { status: 'pass', ran_at: '2026-12-01T08:00:00Z', commit: 'abc12345' },
  ] };
  assert.deepEqual(M.insRuns(hist).map(r => r.status), ['pass', 'fail'], 'oldest first, whatever the file order');
  assert.equal(M.insStatus(hist), 'fail', 'no status on the case: the last run');
  assert.equal(M.insTrend(hist), 'regressed');
  assert.equal(M.insTrend({ runs: [{ status: 'pass', ran_at: '1' }, { status: 'fail', ran_at: '2' }, { status: 'pass', ran_at: '3' }].map((r, i) => ({ ...r, ran_at: `2026-12-0${i + 1}` })) }), 'flaky');
  assert.equal(M.insTrend({ runs: [{ status: 'fail', ran_at: '2026-12-01' }, { status: 'pass', ran_at: '2026-12-02' }] }), null, 'fixed is not a warning');
  assert.equal(M.insFreshness(hist, 'def6789012ab'), 'fresh', 'a short SHA names the long one');
  assert.equal(M.insFreshness(hist, 'abc12345'), 'stale');
  assert.equal(M.insFreshness({ id: 'n' }, 'abc12345'), 'never');
  assert.equal(M.insFreshness({ status: 'pass', ran_at: 'x', run_note: 'y' }, 'abc12345'), 'unknown');

  const topic = M.insTopics({ exists: true, dir: '/p/docs/insights', docs: [{ file: 'docs/pay.json', mtime: 1, data: { title: 'Pay', requirements: [{ id: 'REQ-1', text: 'a' }, { id: 'REQ-2', text: 'b' }] } }], diagrams: [],
    testcases: [{ file: 'testcases/pay.json', mtime: 1, data: { cases: [
      { id: 'TC-1', title: 'one | two', requirement: 'REQ-1', ...legacy, id: 'TC-1' },
      { id: 'TC-2', title: 'two', requirement: 'REQ-1', status: 'fail', ran_at: '2026-12-03T09:00:00Z', run_note: 'got 500\nnot 400', automated: 'e2e/pay.spec.ts' },
      { id: 'TC-3', title: 'three', requirement: 'REQ-1' },
    ] } }] })[0];
  const at = Date.parse('2026-12-03T07:00:00Z');
  const pr = M.insProgress(topic, { kind: 'run', ids: ['TC-1', 'TC-2', 'TC-3'], at });
  assert.deepEqual([pr.total, pr.done, pr.fail, pr.pass], [3, 1, 1, 0], 'only runs after the hand-over count');
  assert.deepEqual(M.insProgress(topic, { kind: 'write', ids: ['REQ-1', 'REQ-2'], at }), { total: 2, done: 1 });
  assert.equal(M.insProgress(topic, { kind: 'automate', ids: ['TC-1', 'TC-2'], at }).done, 1);

  const rep = M.insReport(topic, topic.cases, { commit: 'def67890', env: 'UAT' });
  assert.match(rep, /Passed: 1 · Failed: 1 · Blocked: 0 · Not run: 1 · Total: 3/);
  assert.match(rep, /Commit: `def67890` · Environment: UAT/);
  assert.match(rep, /\| TC-1 one \\\| two \| Passed \| 2026-12-03 06:40 · `abc12345` \| ok \| a\.png \|/, 'pipes escaped, run cell has time and commit');
  assert.match(rep, /got 500 not 400/, 'a multi-line note stays on its row');

  assert.equal(M.insCaseFile(topic, '/p/docs/insights'), '/p/docs/insights/testcases/pay.json');
  assert.equal(M.insCaseFile({ slug: 'new' }, '/d'), '/d/testcases/new.json', 'a topic with no cases yet gets a file to create');
  const run = M.insRunPrompt(topic, topic.cases, { file: '/f.json', dir: '/p/docs/insights', env: { name: 'UAT', url: 'https://uat', account: 'qa@x' }, mr: { key: 'g/r!1', branch: 'feat/x', url: 'u', sha: 'def67890' } });
  assert.match(run, /commit def67890/); assert.match(run, /Environment: UAT · https:\/\/uat · log in as qa@x/);
  assert.match(run, /Never print, ask for or write down a password/); assert.match(run, /\/p\/docs\/insights\/evidence\/pay/);
  assert.match(run, /- TC-2 · two/); assert.doesNotMatch(run, /undefined|null/);
  assert.doesNotMatch(M.insRunPrompt(topic, topic.cases, { file: '/f' }), /Environment|password|merge request|undefined/, 'nothing about env or MR when none is given');
  const write = M.insWritePrompt(topic, topic.trace.filter(r => !r.cases.length), { file: '/f.json', dir: '/d' });
  assert.match(write, /these 1 requirements/); assert.match(write, /- REQ-2 · b/); assert.match(write, /Document analysis: \/d\/docs\/pay\.json/);
  assert.match(M.insAutomatePrompt(topic, [topic.cases[0]], { file: '/f' }), /automated field/);
}
console.log('insights-model runs ok');
