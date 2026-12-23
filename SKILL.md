---
name: linen
description: Find, integrate, adapt, or create Linen-style animated web controls using the bundled collection of monochrome HTML, CSS, and JavaScript components. Use when a user asks for Linen, one of its components, or its interaction style.
---

# Linen

## Find a component

Resolve resource paths relative to this skill file. Look up the requested interaction in [the catalog](elements/catalog.js). Each entry pairs a display name with the basename of its HTML demo. For example, “Slide to Confirm” opens `elements/index.html`, while “Lock / Unlock” opens `elements/lock.html`. The [component index](README.md) links directly to each demo.

## Integrate it

Read the selected HTML and its linked styles and scripts. Some demos define custom elements with shadow DOM, some use native controls, and others attach listeners to a single document-level button. Use the actual markup, event names, and state transitions from that demo.

Bring the component and its relevant dependencies into the target project. Scope document-level selectors and demo styles to the component instance when embedding it. Keep page centering, sample content, and automatic demo resets only where they serve the requested interaction. For a framework project, connect the same states to the project's existing events and rendering conventions.

Several demos simulate an operation, including downloads, AI responses, and phone connections. When integrating with an existing operation, drive progress, cancellation, and completion from its actual lifecycle. Use simulated feedback for a requested visual prototype.

## Adapt or extend it

Match the requested variant to a close example. For instance, read `elements/repeat.js` for arrows that follow a path and `elements/hold-delete.js` for interrupted holds. Linen generally uses neutral colors, rounded geometry, visible keyboard focus, and motion that explains the change in state. Respect the target site's reduced-motion preference when adapting demos that opt into full animation.

Exercise activation, reversal or cancellation, and keyboard input where applicable. When adding a demo to the Linen collection itself, place it in `elements/`, append its name and basename to `elements/catalog.js`, and add a numbered link in the root README. Search and pagination both read that catalog.
