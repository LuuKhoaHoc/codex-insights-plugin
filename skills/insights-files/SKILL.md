---
name: insights-files
description: Use when asked to analyse a spec, write test cases or draw flow diagrams for the Insights panel. Writes docs/insights files the panel reads.
---

# Insights files

The Insights panel in Codex desktop (codex-insights plugin) reads the open project's `docs/insights/` folder and shows one **dossier per topic**: traceability (requirement → test cases → diagrams), test cases, diagrams and the document analysis. It only reads; this skill is how the files get there.

## Layout: one slug per topic

A topic is the file stem its files share. Pick a short kebab-case slug for the subject (`einvoice`, `payroll-v2`) and keep it for every file about that subject. Check `docs/insights/` first and reuse an existing slug when the subject is the same; a new subject gets a new slug, never overwrite another topic.

```
docs/insights/
  docs/<slug>.json             document analysis
  testcases/<slug>.json        test case set
  diagrams/<slug>-<name>.mmd   one diagram per file (.mmd/.mermaid, .svg, .png, .html, .excalidraw)
```

A diagram whose name does not start with `<slug>-` lands under "Unsorted diagrams". Each file stays under 2 MB, at most 60 diagrams.

## docs/<slug>.json

```json
{
  "title": "Payroll v2: period closing",
  "source": "docs/specs/payroll-v2.pdf; docs/specs/payroll-api.md",
  "summary": "One paragraph: what the document asks for and why.",
  "sections": [{ "heading": "Main flow", "points": ["...", "..."] }],
  "requirements": [{ "id": "REQ-PV-01", "text": "...", "priority": "High" }]
}
```

- `source`: every input file, separated by `;`.
- Requirement ids are stable and unique within the topic (`REQ-<AREA>-NN`). The text states one testable obligation in the source's words.
- `priority`: `Critical`, `High`, `Medium` or `Low`.
- The title's first part (before `:`) also names the topic in the panel, and is one of the words the stale check looks for in changed file names (with the slug).

## testcases/<slug>.json

```json
{
  "source": "docs/specs/payroll-v2.pdf",
  "cases": [
    {
      "id": "TC-PV-01",
      "title": "Close a period from a locked timesheet",
      "requirement": "REQ-PV-01",
      "source": "§3.2 Main flow",
      "priority": "High",
      "type": "functional",
      "preconditions": "October's timesheet is locked",
      "steps": [{ "action": "Open Payroll → Periods → Close", "expected": "The confirmation opens" }, "A plain string step works too"],
      "expected": "The period is closed and payslips are generated",
      "status": "untested"
    }
  ]
}
```

- Every case names the requirement(s) it checks in `requirement` (one id, a list, or `"REQ-1, REQ-2"`). Traceability and the MR checklist are built from these ids, so a case without one shows as "No requirement".
- `type`: `functional`, `edge` or `security`. `status`: `untested` (default), `pass`, `fail`, `blocked`.
- Follow the source: reuse the spec's field names, values and messages, and when reading code use the real UI labels, routes and API fields (`source` is `path:line`). Where spec and code disagree or the source is silent, keep the case as `blocked` with a `note` naming the gap.
- Titles and steps use the source's language.
- When a case is run, update its `status` in place. A set older than 14 days with no case run is folded in the panel as unused.

## Diagrams

- Mermaid: first line `%% title: <Readable title>`; the panel uses it as the card title.
- Name the same states, error codes and routes the requirements use (`EINVOICE_PROVISIONING`, `/orders/:id/confirm`): the panel links a requirement to the diagrams that share those identifiers.
- SVG and HTML must be static (no scripts, no CDN); HTML is shown in a sandboxed frame.

## Merge requests

The Work panel's MR page lists the topic's test cases as a QC checklist when the MR touches the topic. It matches, strongest first: requirement ids cited in the MR title, branch or description, files whose names contain the slug, then words shared with case titles. To make the match exact, cite the requirement ids in the MR description (`Covers REQ-PV-01, REQ-PV-03`).

## Check

Before finishing, parse every JSON file you wrote (`python3 -m json.tool <file> >/dev/null`) and confirm each case's `requirement` exists in `docs/<slug>.json`.
