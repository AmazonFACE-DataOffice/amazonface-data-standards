# AmazonFACE data standards

Interactive guide to the **proposed** data standard for the AmazonFACE programme: processing levels by data type, file naming, package structure, repository collections, metadata layers, and the mapping of the datasets described in the programme's Data Reports.

Status: proposal under discussion (as of 15 December 2026). Nothing described here has been implemented or validated with the science groups, and no data files were inspected. Items marked "to be confirmed" depend on checking the data packages or asking the people responsible.

The page is available in Portuguese and English (switch in the top-right corner, or append `?lang=pt` / `?lang=en` to the URL).

## Structure

| Path | Content |
|---|---|
| `index.html` | The published page: a single self-contained file (styles and script inlined, no external requests) |
| `src/head.html` | Page skeleton |
| `src/pt.js`, `src/en.js` | Content in Portuguese and English (levels, datasets, package tree, metadata layers) |
| `src/ui.js` | Interface strings in both languages |
| `src/logic.js`, `src/helpers.js` | Rendering and language switch |
| `src/export.js` | File export: pre-configured metadata files, package template (.zip), filtered list (CSV/JSON) |
| `src/styles.css` | Tailwind CSS entry file |
| `build.py` | Compiles the CSS and assembles `index.html` |

## Editing

Edit the files in `src/`, then rebuild:

```
npm install      # once
python build.py
```

`index.html` is generated: do not edit it by hand. When adding or reordering datasets, keep the same order in `src/pt.js` and `src/en.js` (the English entries are matched to the Portuguese ones by position).
