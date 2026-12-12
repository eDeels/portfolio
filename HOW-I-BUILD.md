# How I build

I am not a hand-coding programmer and do not claim mastery of a programming language. I build with **AI-augmented development** ("vibe coding"): I own the problem, the requirements, the architecture decisions, the rules and the acceptance tests; AI coding agents (Claude Code, Lovable) write most of the code under those rules, and I review, test and ship it.

What that looks like in practice:

- **Written rules first.** Each repository has an agent rules file (`CLAUDE.md` / `AGENTS.md`): what the system must never do, which tests are the contract, what needs my approval.
- **Tests as the contract.** Calculations are checked against hand-computed values; a failing test is never edited to pass.
- **Governed agent team.** Nine specialised agents with permission rules, tool isolation (file hashes before and after any external tool), and an independent security reviewer running at the highest effort.
- **27-step pre-launch security checklist** before anything goes live (see [SECURITY-PROGRAM.md](SECURITY-PROGRAM.md)).
- **Honest limits.** Code comments state what a control cannot prove (for example, a browser-side hash is not a signature).
