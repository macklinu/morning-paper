---
name: conventional-commits
description: Write Conventional Commit messages and pull request titles. Use when drafting or reviewing commit messages or pull request titles.
---

# Conventional Commits

Use `type(scope)!: description` for the commit subject or pull request title. The scope and `!` are optional.

- Use `feat` for new features and `fix` for bug fixes. For other changes, choose the type that best describes the work, such as `docs`, `refactor`, `perf`, `test`, `build`, `ci`, or `chore`.
- Use a scope when it names the affected app, package, or subsystem. Omit it when no single scope fits.
- Start the description with an imperative verb, use lowercase for the type, and omit the trailing period.
- Put `!` before the colon for a breaking change. Explain what breaks and how to migrate in the pull request body or a `BREAKING CHANGE:` commit footer.
- Describe the commit in its subject and the full change in the pull request title. Add a commit body after a blank line when the reason is not clear from the subject.

Examples:

- `feat(printing-press): add PDF story previews`
- `docs: explain local setup`
- `fix(api)!: remove the legacy response format`

See the [Conventional Commits 1.0.0 specification](https://www.conventionalcommits.org/en/v1.0.0/) for footer syntax.
