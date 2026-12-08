# Fork maintenance — Styx Router

Styx Router is Darren Labs' fork of 9Router (MIT). This file is the contract for
how the fork stays rebranded while still taking upstream changes.

## The rule

Upstream code is never merged straight into a branch. It is brought in through
the rebrand transform so upstream names never reach the tree:

```sh
git fetch upstream master
git checkout -b upstream/sync-$(date +%Y%m%d) upstream/master
node tools/rebrand/rebrand.mjs . router --apply   # rewrite upstream names
node tools/rebrand/rebrand.mjs . router --audit   # must exit 0
git commit -am "chore(sync): mirror upstream <ref> through the rebrand map"
git push origin HEAD                               # open a PR against master
```

Then reconcile conflicts in the PR. The transform is deterministic, so the same
upstream commit always produces the same fork tree — which is what keeps this
repeatable across releases.

## Why a transform and not a merge

A normal `git merge upstream/master` would reintroduce 9Router names on every
upstream release and resurrect the conflicts the initial rebrand resolved. The
transform instead applies one ordered rename map (`tools/rebrand/rebrand.mjs`)
after the fetch, so the only conflicts are genuine upstream behaviour changes,
not brand churn.

## CI guard

`.github/workflows/branding-guard.yml` runs `--audit` on every push and PR. It
fails if any `9router` / `9 Router` token reappears in a tracked file. A missed
rename is therefore a red build, not a silent regression. If upstream adds a new
name form the map does not catch, add a rule in `COMMON.router` there.

## What is intentionally not rebranded

- `LICENSE` copyright text (MIT requires preserving it). The copyright holder
  line names the fork; the granted terms are unchanged.
- The upstream project URL inside the license text only.

## Compatibility note

This fork made a hard cut from the upstream names: the data directory is
`~/.styx-router` (not `~/.9router`), the install state and systemd/launchd unit
names follow `styx-router`, and there is no legacy-path fallback. Anyone moving
from the old fork or upstream must point `DATA_DIR` at their existing folder or
start fresh.
