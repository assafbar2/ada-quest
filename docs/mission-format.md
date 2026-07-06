# Mission Format

Mission data currently lives in `game.js`. A near-term contribution is to move it into JSON.

Each mission needs:

- `id`: stable URL-safe identifier
- `title`: short display name
- `file`: sample Ada file name
- `level`: beginner, intermediate, or advanced
- `time`: estimated completion time
- `summary`: one-line mission teaser
- `problem`: the bug or engineering risk
- `idea`: the Ada or SPARK concept
- `goal`: what the learner should change
- `code`: starting snippet
- `solution`: one passing solution
- `checks`: beginner-friendly validation rules
- `hint`: one useful nudge

Example:

```json
{
  "id": "unit-safe",
  "title": "Unit-Safe Navigation",
  "file": "unit_safe_navigation.ads",
  "level": "Beginner",
  "time": "8 min",
  "summary": "Prevent meters and milliseconds from quietly mixing.",
  "problem": "A drone update path accepts plain Float values.",
  "idea": "Ada distinct types keep values meaningful.",
  "goal": "Introduce separate Distance_Meters and Time_Milliseconds types.",
  "checks": [],
  "hint": "Use Ada's is new type declaration."
}
```

The current checks use JavaScript regular expressions. A real runner should replace or supplement them with GNAT and GNATprove diagnostics.
