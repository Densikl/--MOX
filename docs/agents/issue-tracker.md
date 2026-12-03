# Issue tracker: Linear

Issues and specs for this repo live in Linear, team **engineer simulator** (key `DEN`).
Use the Linear MCP tools (`mcp__linear__*`) for all operations. There is no CLI.

## Conventions

- **Create an issue**: `save_issue` with `team: "DEN"` (omit `id`). Check `list_issues`
  with a `query` first to avoid duplicates.
- **Read an issue**: `get_issue` with the identifier (e.g. `DEN-12`). It does not include
  comments: also call `list_comments`.
- **List issues**: `list_issues` with `team: "DEN"`, filtered by `state`, `label`, `parentId`
  or `query`. Paginate while `hasNextPage` is true.
- **Sub-issue of a parent**: set `parentId` on `save_issue`.
- **Blocking**: Linear's native "blocked by" relation (`blockedBy` on `save_issue`). A
  ticket is unblocked when every blocker is Done or Canceled.
- **Comment**: `save_comment`.
- **Labels**: `addLabels` / `removeLabels` on `save_issue` (`labels` replaces the whole set).
- **Statuses**: Backlog → Todo → In Progress → Done (also Canceled, Duplicate).
  Start work: In Progress. Close: comment with the explanation, then set Done or Canceled.

Write descriptions for people. Put agent-only detail (plans, file lists) in a collapsible
`+++ Agent notes` section at the end.

File issues only into team `DEN`.

## When a skill says "publish to the issue tracker"

Create a Linear issue in team `DEN`. A spec is a parent issue; its tickets are sub-issues.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above, including comments.
