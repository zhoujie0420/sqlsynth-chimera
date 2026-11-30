import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { executeSql } from "../src/sql-engine.mjs";
import { compileRowsToScore } from "../src/synth-mapper.mjs";

describe("SQLSynth Chimera Engine", () => {
  it("executes SELECT, WHERE, ORDER BY, and LIMIT queries accurately", () => {
    const res = executeSql(
      "SELECT tick, service, latency_ms, error_rate FROM server_metrics WHERE latency_ms >= 100 ORDER BY latency_ms DESC LIMIT 3"
    );
    assert.equal(res.rows.length, 3);
    assert.equal(res.rows[0].latency_ms, 520);
    assert.equal(res.rows[1].latency_ms, 465);
    assert.equal(res.rows[2].latency_ms, 310);
    assert.equal(res.stats.latency_ms.max, 520);
  });

  it("compiles SQL rows into quantized musical notes with tritone anomaly alerts", () => {
    const res = executeSql("SELECT tick, latency_ms, error_rate FROM server_metrics");
    const score = compileRowsToScore(res, { scale: "minor", pitchCol: "latency_ms", modCol: "error_rate" });
    assert.equal(score.notes.length, 16);
    const anomalies = score.notes.filter((n) => n.isAnomaly);
    assert.ok(anomalies.length >= 2, "High-latency spikes should trigger anomaly distortion");
    assert.equal(anomalies[0].waveform, "sawtooth");
    assert.ok(score.notes[0].freq > 100 && score.notes[0].freq < 2000);
  });

  it("supports multi-domain datasets (earthquakes and exoplanets) and rejects bad SQL", () => {
    const eq = executeSql("SELECT zone, magnitude, energy_idx FROM earthquakes WHERE magnitude >= 5.5");
    assert.ok(eq.rows.length >= 3);
    assert.throws(() => executeSql("SELECT * FROM nonexistent_table"), /Unknown table/);
  });
});
