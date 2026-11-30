# Requirements — SQLSynth Chimera (Kiroween 2026 · Frankenstein)

## Problem Statement
Database query tools return silent, lifeless tables where anomalies, spikes, and rhythmic trends are easy to miss. Conversely, audio synthesizers lack structured analytical inputs.

## Core Requirements
1. **In-Browser Relational SQL Engine (`src/sql-engine.mjs`)**
   - Parse and execute `SELECT`, `FROM`, `WHERE` (`=`, `!=`, `>`, `>=`, `<`, `<=`, `AND`), `ORDER BY` (`ASC`/`DESC`), and `LIMIT` clauses with zero external dependencies.
   - Support built-in multi-domain datasets (`server_metrics`, `earthquakes`, `exoplanets`, `market_ticks`) plus user-editable CSV/JSON table import.
   - Return structured `{ columns, rows, stats, executionMs }` with clear error messages on invalid SQL.
2. **Data-to-Music Sonification Mapper (`src/synth-mapper.mjs`)**
   - Deterministically map numeric query result columns to musical pitch (quantized to Minor, Dorian, Pentatonic, or Phrygian scales), note duration, filter cutoff, and stereo pan.
   - Highlight anomaly rows (e.g., latency spikes or high magnitude) with harmonic tension / distortion accents so operators can *hear* outliers instantly.
3. **Live Bio-Electric UI & Oscilloscope (`docs/index.html`)**
   - Split-pane Frankenstein Laboratory UI: SQL Editor + Preset Recipes + Live Result Table (synced row highlight) + Web Audio Polyphonic Synth Controls + 60fps Canvas Oscilloscope/Spectrum.
   - Zero backend required; deployable directly on GitHub Pages.
