# ⚡ SQLSynth Chimera

**Kiroween 2026 (Frankenstein Category)** — *Stitches a zero-dependency Relational SQL Query Engine directly into a Procedural Web Audio Synthesizer & 60fps FFT Oscilloscope.*

- **Live Demo (GitHub Pages)**: https://zhoujie0420.github.io/sqlsynth-chimera/
- **Category**: Frankenstein
- **Built with Kiro**: Includes `.kiro/specs/`, `.kiro/steering/`, and `.kiro/hooks/` at repository root.

## Why It's a Frankenstein Chimera
1. **Relational SQL Engine (`src/sql-engine.mjs`)**: Parses and executes `SELECT`, `WHERE`, `ORDER BY`, `LIMIT` over multi-domain datasets (`server_metrics`, `earthquakes`, `exoplanets`) directly in the browser.
2. **Data-to-Music Sonification Mapper (`src/synth-mapper.mjs`)**: Compiles SQL rows into quantized musical scales (`Minor`, `Phrygian`, `Dorian`, `Pentatonic`), mapping numeric columns to pitch and low-pass filter cutoff—automatically morphing statistical outliers (≥78th percentile) into **sawtooth tritone alarm chords** so you can *hear* anomalies instantly.
3. **Bio-Electric Oscilloscope (`docs/index.html`)**: 60fps HTML5 Canvas waveform visualizer synced to the SQL result table playhead.

## Run Tests
```bash
npm test
```

## License
MIT
