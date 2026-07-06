# Roadmap

Ada Quest should grow from a compelling static demo into a real Ada learning and tooling surface.

## Milestone 1: Public seed

- Publish the static app
- Document the simulated-check limitation
- Add contribution docs and issue templates
- Invite Ada, SPARK, embedded, and formal-methods contributors

## Milestone 2: Mission system

- Move mission data out of `game.js`
- Define a JSON mission format
- Add shareable mission URLs
- Add syntax highlighting
- Add at least 10 beginner missions

## Milestone 3: Real Ada feedback

- Run GNAT compile checks for mission snippets
- Return structured diagnostics to the browser
- Add a safe execution boundary for untrusted code
- Keep local-only and hosted-runner options separate
- Use [docs/gnat-gnatprove.md](docs/gnat-gnatprove.md) as the initial integration model

## Milestone 4: SPARK proof path

- Run GNATprove for selected missions
- Show proof obligations in a beginner-friendly way
- Add missions around preconditions, postconditions, loop invariants, and absence of runtime errors

## Milestone 5: Local project bridge

- Add Alire starter templates
- Add a small `adaquest` CLI prototype
- Generate local projects from completed missions
- Add CI examples for GNAT and GNATprove

## Milestone 6: Community launch

- Publish a "30 Days of Ada" learning arc
- Add short proof-demo videos
- Mark issues for `good first issue`, `mission`, `runner`, and `docs`
- Invite maintainers from Ada, embedded, and formal-methods communities
