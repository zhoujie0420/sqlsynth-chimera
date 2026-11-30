# Design — SQLSynth Chimera

## Architecture
```
[SQL Editor] --> [src/sql-engine.mjs] --> [Result Rows + Min/Max Stats]
                                                    |
                                                    v
[Canvas 60fps Oscilloscope] <-- [Web Audio API] <-- [src/synth-mapper.mjs]
```

- **Pure ES Modules**: `src/sql-engine.mjs` and `src/synth-mapper.mjs` run identically in Node.js (for `node --test`) and directly in the browser (`docs/index.html` copies/imports the exact same engine).
- **Audio Safety**: Soft limiter (`DynamicsCompressorNode`) prevents clipping regardless of SQL data ranges.
- **Kiro Workflow**: Spec-driven development via `.kiro/specs/`, steering conventions in `.kiro/steering/`, and automated verification hook in `.kiro/hooks/verify-chimera.kiro.hook`.
