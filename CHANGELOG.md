# Changelog

All notable changes to React Notebook will be documented in this file.

## [0.0.2] - 2026-07-17

### Added

- Added **Create New React Notebook** command with a ready-to-use getting-started template.
- Added **Create Example React Notebook** command with interactive React examples.
- Added built-in examples demonstrating React state, effects, component composition, event handling, forms, browser APIs, and Canvas.
- Added inline error handling for React rendering and runtime errors.
- Added support for displaying helpful error messages directly below failed component renders.

### Improved

- Improved React component lifecycle management and cleanup.
- Improved handling of rapid cell re-execution to prevent stale renders from replacing newer output.
- Improved memory management by automatically revoking temporary Blob URLs.
- Improved React root cleanup when cells are rerun, deleted, or notebooks are closed.
- Improved renderer reliability by safely creating and managing output containers.
- Improved JSX and TSX handling with language-specific Sucrase transformations.
- Improved handling of empty notebook cells.
- Improved notebook file validation and error reporting for malformed `.reactbook` and `.rnb` files.
- Improved error handling throughout notebook execution and rendering.

### Changed

- Notebook starter content is now loaded from packaged `.reactbook` templates, making the getting-started experience easier to maintain and expand.
- JavaScript React and TypeScript React cells now use their appropriate transformation pipelines.
- Removed unnecessary cell metadata from renderer payloads.

### Fixed

- Fixed React rendering errors sometimes resulting in blank output with no visible error message.
- Fixed potential memory leaks caused by unreleased Blob URLs.
- Fixed race conditions when running the same cell multiple times in quick succession.
- Fixed stale asynchronous renders appearing after a cell was rerun or removed.
- Fixed React roots not being safely cleaned up in certain output lifecycle scenarios.

## [0.0.1] - Initial Release

### Added

- Interactive React notebook support for `.reactbook` and `.rnb` files.
- JSX and TSX transpilation powered by Sucrase.
- Inline rendering of React components directly below notebook cells.
- Support for interactive React features, including state and event handlers.
- Built-in React runtime with no project setup or `npm install` required.
- Tailwind CSS support for zero-config component styling.
- Independent cell execution with isolated React component mounting.
- Automatic cleanup and unmounting of React roots when cell outputs are removed.
- Support for saving and reopening React Notebook files.
