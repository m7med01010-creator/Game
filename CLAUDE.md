# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Status

This repository is currently **uninitialized**: it contains only `README.md` and no source code, build configuration, tests, or tooling. There is nothing to build, lint, or run yet. The first substantive change will need to choose a stack and scaffold the project.

## Project Intent

Per `README.md`, the goal is to create a **cute game** as a 4-month anniversary gift for the owner's girlfriend. Stated preferences:

- **Cats** — she loves cats; cat-themed art, characters, or mechanics fit the brief.
- **Cute / wholesome tone** — visuals, copy, and gameplay should lean soft, friendly, and affectionate. Avoid violence, scary themes, or dark humor.
- **Personal / sentimental** — this is a gift, so small personalized touches (names, dates, inside-reference moments) are appropriate when the owner provides them.

When the stack hasn't been chosen, ask the owner before scaffolding (e.g. plain HTML/JS so it runs in a browser with no install, vs. a game engine like Phaser/Godot/Unity). A single-page browser game is the lowest-friction option for sharing as a gift.

## Conventions to Establish on First Scaffold

Once the project is scaffolded, update this file with:

- Build / run / test commands (including how to run a single test).
- The high-level architecture (entry point, game loop, scene/state structure, asset pipeline).
- Any art/asset sourcing conventions (licensing matters if the game is shared publicly).

Until then, there is no project-specific guidance beyond the above.
