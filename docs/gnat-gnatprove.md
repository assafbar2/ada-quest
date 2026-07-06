# GNAT and GNATprove

Ada Quest currently simulates compiler and proof feedback. This page explains the real workflow we want the project to grow toward.

## The short version

GNAT is the Ada compiler and build toolchain. It checks Ada/SPARK syntax and types, builds executables, and supports normal compile-and-test workflows.

GNATprove is the SPARK verification tool. It analyzes code written in the SPARK subset of Ada and tries to prove properties such as absence of runtime errors, correct data initialization, contract satisfaction, and information-flow rules.

The important idea for Ada Quest is that you should not need separate "proof code" and "production code." The same source files and project setup can be compiled, tested, and formally analyzed.

## One project, two kinds of feedback

A typical Ada/SPARK project can be checked with both commands:

```bash
gprbuild -P my_project.gpr
gnatprove -P my_project.gpr
```

The first command asks GNAT to compile the project. The second asks GNATprove to analyze the SPARK parts of that same project.

In Alire-based projects, the shape may become:

```bash
alr build
alr exec -- gnatprove -P my_project.gpr
```

The exact command should depend on the project template, but the product idea is stable: compile feedback and proof feedback should appear in one learning loop.

## The learning loop

1. Write Ada or SPARK code.
2. Add contracts such as `Pre`, `Post`, `Global`, and `Depends` when the mission needs them.
3. Compile with GNAT to catch syntax, type, and build errors.
4. Run GNATprove to check SPARK rules and generate verification conditions.
5. Fix failures by clarifying intent:
   - add a stronger precondition
   - add a postcondition
   - add a loop invariant
   - tighten a subtype range
   - refactor code so the proof is easier
   - or notice that the tool found a real bug

## Tiny example

```ada
procedure Increment (X : in out Integer)
   with
      Pre  => X < Integer'Last,
      Post => X = X'Old + 1
is
begin
   X := X + 1;
end Increment;
```

GNAT checks that this is valid Ada. GNATprove can then try to prove that `X + 1` cannot overflow and that the postcondition always holds.

The precondition is not decorative documentation. It is part of the contract between caller and callee.

## What this means for Ada Quest

The current browser checks are intentionally simple. They help explain the shape of the Ada idea before the project has a safe runner.

A real Ada Quest runner should eventually:

- take a mission's starting code or edited solution
- place it in a small project template
- compile it with GNAT
- run GNATprove for SPARK missions
- normalize diagnostics into beginner-friendly messages
- show raw output for advanced users
- keep untrusted code isolated from the host system

The browser should make the loop feel immediate, but the underlying tools should remain real.

## Safety requirements

Running submitted code is different from rendering a static lesson. Any hosted runner must treat code as untrusted.

At minimum, a real runner needs:

- filesystem isolation
- network isolation
- CPU and memory limits
- short execution timeouts
- no access to secrets
- structured logs and diagnostics
- a clear split between local-only experiments and hosted execution

This is why the first public version simulates compiler and proof output. It gives contributors a shared product target while leaving room to design the runner carefully.

## Useful links

- [AdaCore GNAT documentation](https://docs.adacore.com/)
- [SPARK documentation](https://docs.adacore.com/spark2014-docs/html/ug/en/)
- [Alire documentation](https://alire.ada.dev/docs/)
