# Contributing

PocketFolders aims to feel like a native GNOME feature. Contributions should preserve responsiveness, accessibility, and maintainable ownership boundaries.

## Process

1. Open an issue for large behavior or UX changes.
2. Keep pull requests focused.
3. Include tests or validation coverage for non-trivial changes.
4. Run `npm run validate` before submitting.

## Code Quality

- Use modern JavaScript modules.
- Prefer small modules with clear responsibilities.
- Document public classes and non-obvious behavior with JSDoc.
- Avoid hidden global state except GNOME Shell APIs.
- Avoid blocking IO during pointer interaction and animations.

## UX Quality

- Folder and popup interactions should be keyboard reachable.
- Text must remain readable at supported sizes.
- Motion should be fast and purposeful.
- Settings should have immediate, predictable effects.
