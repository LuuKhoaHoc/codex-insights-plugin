/* What the panel puts in Codex's chat box. Each prompt names the case file, asks for real runs and says
   exactly what to write back, so the panel reads the agent's progress from the file as it works. */
const insLines = a => a.filter(x => x != null && x !== false && x !== "").join("\n");
const insName = t => t.title || t.slug;
/** The topic's case file, or where a new one goes. */
const insCaseFile = (topic, dir) => `${dir ?? "docs/insights"}/${topic.caseFile ?? `testcases/${topic.slug}.json`}`;
const insCaseLines = cases => (cases.length > 30 ? [cases.map(c => c.id).join(", ")]
  : cases.map(c => `- ${c.id} · ${c.title ?? ""}${c.priority ? ` · ${c.priority}` : ""}`));

/** Where the run happens: the merge request under test and the picked environment. */
function insWhere(o) {
  const e = o.env;
  return [
    o.mr && insT("Test the code of merge request {key} (branch {branch}, commit {sha}): {url}", { ...o.mr, sha: o.mr.sha || "?" }),
    e && [insT("Environment: {name}", { name: e.name }), e.url, e.account && insT("log in as {account}", { account: e.account }), e.note].filter(Boolean).join(" · "),
    e?.account && insT("Use the credentials already available for that account (a vault, a CLI session). Never print, ask for or write down a password."),
  ];
}

/** Run `cases` and append each result to the case's `runs`. o: { file, dir, mr, env }. */
function insRunPrompt(topic, cases, o) {
  return insLines([
    insT("Run these {n} test cases of \"{topic}\" and record the results.", { n: cases.length, topic: insName(topic) }),
    ...insWhere(o),
    insT("Case file: {file}", { file: o.file }),
    ...insCaseLines(cases),
    insT("For each case:"),
    insT("1. Read its preconditions, steps and expected result in the case file."),
    insT("2. Run it for real: the UI in a browser, the API over HTTP, or a test. Never infer a result from the code alone."),
    insT("3. Right after it runs, append a run to the case's runs list, keeping the earlier ones: status (pass, fail or blocked), ran_at (ISO time), commit (short SHA of the code under test), branch, run_note (what actually happened, against the expected result), evidence (paths or links to screenshots, logs, responses), and mr and env when given above. Copy status, ran_at, run_note, evidence and commit onto the case itself too."),
    insT("4. Save screenshots and logs under {dir}, named after the case id.", { dir: `${o.dir ?? "docs/insights"}/evidence/${topic.slug}` }),
    insT("5. Use blocked when a precondition, account or environment is missing, and name it in run_note. Do not change id, title, steps or expected."),
    insT("Finally, summarize how many passed, failed and were blocked, with the cause of each failure."),
  ]);
}

/** Write cases for requirements that have none. `rows`: insTrace rows. */
function insWritePrompt(topic, rows, o) {
  return insLines([
    insT("Write test cases for these {n} requirements of \"{topic}\", which have none yet.", { n: rows.length, topic: insName(topic) }),
    insT("Case file: {file} (create it as {\"cases\": []} if it does not exist)", { file: o.file }),
    topic.docFile && insT("Document analysis: {file}", { file: `${o.dir ?? "docs/insights"}/${topic.docFile}` }),
    ...rows.map(r => `- ${r.req.id}${r.req.text ? ` · ${r.req.text}` : ""}`),
    insT("1. Base each case on the requirement, the document analysis and its sources. Do not invent behaviour they do not state."),
    insT("2. Add each case to the cases list with: id (continue the existing numbering), title, requirement (the requirement id), priority (Critical, High, Medium or Low), type (functional, edge, negative, …), preconditions, steps, expected, and status \"untested\"."),
    insT("3. Cover the main flow first, then the edge and error cases the requirement implies. Do not edit or remove existing cases."),
    insT("Finally, list the cases you added per requirement."),
  ]);
}

/** Turn passing cases into automated tests and record where each test lives. */
function insAutomatePrompt(topic, cases, o) {
  return insLines([
    insT("Turn these {n} passing test cases of \"{topic}\" into automated tests.", { n: cases.length, topic: insName(topic) }),
    insT("Case file: {file}", { file: o.file }),
    ...insCaseLines(cases),
    insT("1. Follow the repository's existing test setup: Playwright for UI flows, its unit or integration runner (Vitest, Jest, …) for logic and API. Do not add a framework it does not use."),
    insT("2. One test per case, with the case id in the test name, asserting the case's expected result."),
    insT("3. Run each new test and make it pass against the current code. Do not change product code to make it pass; when the code disagrees with the case, stop and report it."),
    insT("4. Write the test file path into the case's automated field, and the time into automated_at."),
    insT("Finally, list the tests you added and the command that runs them."),
  ]);
}
