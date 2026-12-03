# codex-insights-plugin

A read-only **Insights** panel for the Codex desktop app (Linux). It docks on the right of Codex and turns the open project's `docs/insights/` folder into one dossier per topic:

- **Traceability**: every requirement with its test cases and the diagrams that name the same states, codes and routes. Filter the requirements without a test case or without a diagram.
- **Test cases**: grouped by requirement, filterable by status, priority, type, runs on an older commit, and regressed or flaky cases. A set that was never run is folded so it does not pass for current work.
- **Hand work to the agent**: buttons put a prompt in Codex's chat box (never sent on their own): run a set of cases and record each run, write cases for the requirements that have none, or turn passing cases into automated tests. A banner follows the agent's progress from the files it writes.
- **Runs and evidence**: every run keeps its commit, so a result taken on an older commit asks for a rerun. Screenshots show as thumbnails and logs open in place; earlier runs fold under the last one.
- **Environments**: pick where the agent runs the cases (URL and account, never a password), from `docs/insights/environments.json` or saved in the browser.
- **QC report**: copy a Markdown table of pass/fail/blocked with notes and evidence, to paste into a merge request.
- **Diagrams**: Mermaid, SVG, PNG, HTML and Excalidraw, drawn only when opened and cached, themed with Codex's colours.
- **Document**: the analysis folded by section, with search.
- **May be out of date**: the commits that changed files named after the topic since it was written (read-only `git log`).

With [codex-work-plugin](https://github.com/LuuKhoaHoc/codex-work-plugin) installed too, a merge request's page lists the test cases of the topic it touches, shows which were tested on the MR's head commit, and hands the rest to the agent.

The plugin also brings the `insights-files` skill, so the agent writes those files in the format the panel reads ([skills/insights-files/SKILL.md](skills/insights-files/SKILL.md)).

The panel follows Codex's language (English and Vietnamese) and never writes or deletes a file.

## Install

```bash
codex plugin marketplace add LuuKhoaHoc/codex-insights-plugin
codex plugin add codex-insights@codex-insights-plugin
bash ~/.codex/plugins/cache/codex-insights-plugin/codex-insights/*/scripts/install.sh
```

Then restart Codex desktop. A flask button appears in the left rail.

`install.sh` sets up the **codex-panels runtime**, shared with codex-work-plugin:

- adds `--remote-debugging-port=9230` to `~/.config/codex-flags.conf` (read by the `chatgpt` launcher), so Codex opens a DevTools port on `127.0.0.1`;
- installs a user service, `codex-panels`, that waits for Codex and injects the panels of every enabled codex-panels plugin.

Codex has no UI extension API, so the panels are injected through that port; Codex's own files are not modified. Any process running as your user can drive Codex through the port while it is open: if that is not acceptable on your machine, do not install this.

Needs Python 3.11+ (standard library only) and `git`. Set `CODEX_CDP_PORT` before `install.sh` for another port.

## Uninstall

```bash
bash ~/.codex/plugins/cache/codex-insights-plugin/codex-insights/*/scripts/uninstall.sh   # --keep-port if codex-work stays
codex plugin remove codex-insights@codex-insights-plugin
```

Disabling the plugin in Codex hides its button from the next Codex start.

## How it works

```
runtime/launcher.py    the service: finds enabled plugins in ~/.codex/plugins/cache, waits for Codex
runtime/controller.py  connects over CDP, injects host.js and the bundles, answers the panel's reads
runtime/host.js        rail buttons and panel layout inside Codex
dist/                  core.js/core.css (React, UI kit, shared), insights.js/insights.css, mermaid.js
src/insights/          the dossier (topic model, panel, MR checklist)
src/core/              UI kit shared with codex-work-plugin
```

Both plugins carry the same runtime; when both are installed, one controller serves them and the newest runtime wins.

## Build

The bundles are prebuilt in `dist/`. To rebuild, check out [omp-desktop](https://github.com/apoc/omp-desktop) (it supplies React, Babel and the diagram renderer) and run:

```bash
OMP_SRC=/path/to/omp-desktop/src node build/build.mjs
node test/insights-model.test.mjs
```

## Credits

The diagram card, Mermaid renderer, icons and i18n come from [omp-desktop](https://github.com/apoc/omp-desktop) (MIT). See [NOTICE](NOTICE) for bundled third-party code. MIT licensed.
