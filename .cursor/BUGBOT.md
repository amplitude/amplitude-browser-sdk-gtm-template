# GTM release metadata

Apply these checks only when `metadata.yaml` changes.

- A release prepends one entry to `versions`. Only the first entry is published.
  Flag misplaced or multiple new entries and unintended edits, deletions, or
  reordering of earlier releases. Allow explicit corrections to older notes.
- Compare new `changeNotes` with `template.tpl` at the entry's `sha`, using the
  previous release as the baseline. For a Browser SDK bump, check
  `WRAPPER_VERSION` in both templates. Cite the conflicting lines if a claim
  contradicts the template. If the referenced commit is unavailable, don't
  infer a mismatch from the metadata PR alone.
- Prefer plain text for ordinary notes. Allow quotes that preserve the value,
  such as `"Fix #72"`. Flag text lost to a YAML comment or a misspelled
  `changeNotes` key. Treat equivalent quoting as a style suggestion only.
