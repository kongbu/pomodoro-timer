# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start        # 启动 Electron 应用
```

No build step, no tests, no linter configured.

## Architecture

Single-process Electron app with `nodeIntegration: true` (no preload/IPC bridge).

| File | Role |
|------|------|
| `main.js` | Electron main process — creates a fixed 380×480 window with `titleBarStyle: 'hiddenInset'` |
| `index.html` | UI skeleton — SVG ring, timer display, three buttons, tomato count |
| `style.css` | Dark theme (`#1a1a2e`), red accent for work (`#e74c3c`), green for break (`#2ecc71`) |
| `renderer.js` | All timer logic — state machine, SVG progress, localStorage persistence |

### State machine (`renderer.js`)

Two modes: `work` (25 min) → `break` (5 min) → repeat.

- `tick()` runs every second via `setInterval`; when `remaining` hits 0 it flips the mode and fires an Electron `Notification`
- SVG ring progress: `stroke-dashoffset = CIRCUMFERENCE × (1 − remaining/totalSeconds)`, where `CIRCUMFERENCE = 2π × 120 ≈ 754`
- Tomato count stored in `localStorage` with a date key; resets automatically on a new day

### Adding features

- **Custom durations**: add inputs in `index.html`, read them in `setMode()` instead of the constants
- **Long break (every 4 pomodoros)**: check `tomatoCount % 4 === 0` in the `work` completion branch of `tick()`
- **Sound**: add an `<audio>` element and call `.play()` inside `notify()`
