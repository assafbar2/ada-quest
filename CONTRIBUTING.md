# Contributing to Ada Quest

Ada Quest is a small public seed. The best contributions make Ada easier to try, easier to understand, or easier to run for real.

## Good first issues

- Add a new beginner mission
- Improve existing mission language
- Add links to Ada, SPARK, Alire, and GNAT resources
- Add syntax highlighting to the editor
- Add keyboard shortcuts and accessibility refinements
- Move mission data into a documented JSON format
- Add a real compile/proof runner proof of concept

## Mission style

Missions should feel concrete. Start with a bug or systems problem, then show the Ada idea that makes the unsafe state visible.

Prefer:

- "A packet length byte can read past the buffer."
- "Meters and milliseconds are both floats until Ada gives them names."
- "Two tasks share a counter; protected objects make the synchronization explicit."

Avoid:

- long textbook explanations
- language-war framing
- examples that only demonstrate syntax without a real problem

## Local workflow

Run the static app:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Validate mission fixtures:

```bash
node scripts/validate-missions.js
```

## Pull request checklist

- Keep the app dependency-free unless the change clearly needs a package.
- Run `node scripts/validate-missions.js`.
- Update README or docs when behavior changes.
- Keep examples friendly to people who have never written Ada.

## Bigger changes

For larger work, please open an issue first. The current architectural questions are:

- how to run untrusted Ada code safely
- how to integrate GNAT and GNATprove
- how to package Alire starter templates
- how to keep browser missions simple while supporting real project workflows
