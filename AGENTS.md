# Agent Rules

## README.md — Step Log

`README.md` serves as a running log of every step taken throughout this project. After each user message, append that step to the end of `README.md` as a numbered entry — entries are ordered oldest to newest, and new entries are always added at the bottom. Each entry must be written in English (translate if necessary), with grammar, spelling, and phrasing errors corrected — preserving the original meaning in clear, professional language. Do NOT shorten, summarize, or omit any part of the message; every detail must be retained in full.

If the user explicitly states that a step should not be logged, skip that entry entirely.

The user may perform the following management operations on existing entries — do not log these management messages, only apply the requested operation:

- **Add**: If the user wants to insert a step at a specific position, add the new entry there and renumber all subsequent entries.
- **Delete**: If the user wants to remove a specific step, remove that entry and renumber all subsequent entries.
- **Replace**: If the user wants to replace a specific step, update that entry's content while preserving its number.

Separate each entry with a horizontal rule (`---`). Format:

```
**[N]** <English-translated step, content preserved verbatim>

---
```

This log is cumulative — except for management operations (add, delete, replace), never overwrite or delete previous entries; only append to the bottom or insert with correct renumbering.

## Commit Workflow

Whenever the user requests a commit, follow this process:

1. **Propose** a concise, conventional commit message (e.g., `feat: ...`, `fix: ...`, `refactor: ...`) and ask the user for approval.
2. **Wait** for explicit confirmation before running any git commands.
3. Once approved, run `git add .` and `git commit -m "<approved message>"`.
4. Append `**[N]** Commit.` as the next numbered entry in `README.md`, then include it in the same commit.
