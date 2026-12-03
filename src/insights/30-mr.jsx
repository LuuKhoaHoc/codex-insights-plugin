/* Work's MR page: the test cases of the Insights topic this MR touches, as a QC checklist.
   The topic comes from the local checkout of the MR's project (insights_for_repo). */
window.__cdxPanels.slot("mr-extra", InsMrCases);
function InsMrCases({ m, view, path, stamp }) {
  const [all, setAll] = useState(false);
  const repo = String(m.raw?.references?.full ?? "").split("!")[0];
  const ins = useLoad(repo ? `ins-repo:${repo}` : "", () => invoke("insights_for_repo", { repo }));
  const env = useInsEnv(ins.value?.project ?? "", ins.value?.envs);
  const topics = useMemo(() => (ins.value?.exists ? insTopics(ins.value) : []), [ins.value]);
  // The same request as the Changes tab, so opening it afterwards costs nothing.
  const diffs = useLoad(topics.some(t => !t.other && t.cases.length) ? `mr-diffs:${stamp}` : "", () => getJson(glReq(view, `${path}/diffs?per_page=100`)));
  const files = useMemo(() => (diffs.value ?? []).map(f => f.new_path || f.old_path), [diffs.value]);
  const hits = useMemo(() => insMatchMr(topics, m, files).filter(h => h.topic.cases.length), [topics, m, files]);
  if (!hits.length) return null;
  const h = hits[0], t = h.topic;
  // Cases the MR cites, else cases sharing a specific word with it, else the topic's Critical and High cases.
  const how = h.exact.length ? "exact" : h.related.length ? "related" : "priority";
  const picked = how === "exact" ? h.exact.slice().sort((a, b) => insPrioRank(a.priority) - insPrioRank(b.priority))
    : how === "related" ? h.related : t.cases.filter(c => insPrioRank(c.priority) <= 1);
  const why = [
    h.exact.length && tx("cites {ids}", { ids: [...new Set(h.exact.flatMap(insReqIds))].slice(0, 3).join(", ") }),
    h.files.length && tx("changes {n} files named {key}", { n: h.files.length, key: t.keys[0] }),
    h.words.length && tx("mentions \"{word}\"", { word: h.words[0] }),
  ].filter(Boolean).join(" · ");
  const heading = `### ${tx("QC checklist")}: ${t.title} (${m.key})`;
  // Which of these cases were tested on the MR's head commit: a push after the run makes it a rerun.
  const fr = picked.map(c => insFreshness(c, m.sha));
  const nFresh = fr.filter(x => x === "fresh").length, nNever = fr.filter(x => x === "never").length, nOld = picked.length - nFresh - nNever;
  const todo = picked.filter((_, i) => fr[i] !== "fresh");
  const dir = ins.value?.dir;
  const o = { file: insCaseFile(t, dir), dir, env: env.current, mr: { key: m.key, branch: m.source || "?", url: m.url, sha: m.sha } };
  const track = list => ({ dir, slug: t.slug, kind: "run", ids: list.map(c => c.id) });
  const runList = nFresh && todo.length ? todo : picked;
  return <section className="wk-section ins-mr">
    <h3>{tx("Test cases from Insights")}<span className="wk-group-count">{picked.length}</span></h3>
    <div className="ins-mr-card">
      <div className="ins-mr-head"><Icon name="tasks" size={14} /><b>{t.title}</b></div>
      <p className="wk-muted">{why}. {how === "exact" ? tx("{n} cases cover the requirements this MR cites.", { n: picked.length })
        : how === "related" ? tx("{n} cases share words with this MR's title and files, of {total}.", { n: picked.length, total: t.cases.length })
        : tx("{n} Critical and High cases of this topic, of {total}.", { n: picked.length, total: t.cases.length })}</p>
      {m.sha && (nNever === picked.length ? <p className="ins-mr-fresh">{tx("None of these cases has run yet.")}</p>
        : <p className="ins-mr-fresh">{tx("Tested on this MR's head")} <code className="ins-commit">{m.sha}</code>: {nFresh}/{picked.length}
          {nOld > 0 && <span className="warn"> · {tx("{n} tested on an older commit", { n: nOld })}</span>}{nNever > 0 && <span> · {tx("{n} never run", { n: nNever })}</span>}</p>)}
      <ul className="ins-mr-list">{(all ? picked : picked.slice(0, 6)).map((c, i) => <li key={c.id}>
        <InsDot status={insStatus(c)} /><code className="ins-id">{c.id}</code><span className="ins-mr-title" title={c.title}>{c.title}</span>
        {fr[i] === "fresh" ? <Icon name="check" size={12} className="ins-mr-ok" /> : fr[i] !== "never" && <span className="ins-mr-old" title={tx("Tested on an older commit")}>{insShort(insLast(c)?.commit) || tx("old")}</span>}
        <InsPrio p={c.priority} />
      </li>)}</ul>
      {picked.length > 6 && <button type="button" className="wk-linkbtn ins-mr-more" onClick={() => setAll(x => !x)}>{all ? tx("Show less") : tx("and {n} more", { n: picked.length - 6 })}</button>}
      <div className="ins-row">
        <InsEnvPicker env={env} />
        <InsAsk primary text={() => insRunPrompt(t, runList, o)} track={track(runList)}
          label={runList === picked ? tx("Have the agent test {n}", { n: picked.length }) : tx("Have the agent test the {n} not yet tested here", { n: runList.length })} />
        <button type="button" className="wk-btn" onClick={() => insOpen(t.slug, "cases", h.exact[0]?.id)}><Icon name="external" size={14} />{tx("Open in Insights")}</button>
        <InsMore items={[
          { icon: "file", label: tx("Copy QC report"), run: () => insCopied(insReport(t, picked, { heading: `### ${tx("QC report")}: ${t.title} (${m.key})`, commit: m.sha, env: env.current?.name })) },
          { icon: "tasks", label: tx("Copy QC checklist"), run: () => insCopied(insChecklist(t, picked, heading)) },
          how !== "exact" && picked.length < t.cases.length && { icon: "tasks", label: tx("Copy all {n}", { n: t.cases.length }), run: () => insCopied(insChecklist(t, t.cases, heading)) },
        ]} />
      </div>
      {hits.length > 1 && <p className="wk-muted">{tx("Also touches: {topics}", { topics: hits.slice(1).map(x => x.topic.title).join(", ") })}</p>}
    </div>
  </section>;
}
