/**
 * Deterministic Data-to-Music Sonification Mapper for SQLSynth Chimera.
 * Maps SQL query result rows into quantized musical notes, filter cutoffs,
 * stereo pan positions, and anomaly distortion accents.
 */

export const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 3, 5, 7, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};

export function midiToFreq(midi) {
  return Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));
}

export function compileRowsToScore(result, options = {}) {
  const scaleName = options.scale && SCALES[options.scale] ? options.scale : "minor";
  const scale = SCALES[scaleName];
  const baseMidi = options.baseMidi ?? 48; // C3
  const pitchCol =
    options.pitchCol && result.numericColumns.includes(options.pitchCol)
      ? options.pitchCol
      : result.numericColumns[1] || result.numericColumns[0];
  const modCol =
    options.modCol && result.numericColumns.includes(options.modCol)
      ? options.modCol
      : result.numericColumns[result.numericColumns.length - 1] || pitchCol;

  if (!pitchCol || result.rows.length === 0) {
    return { pitchCol: null, modCol: null, scale: scaleName, notes: [] };
  }

  const pStat = result.stats[pitchCol];
  const mStat = result.stats[modCol] || pStat;
  const pSpan = Math.max(1e-6, pStat.max - pStat.min);
  const mSpan = Math.max(1e-6, mStat.max - mStat.min);

  const notes = result.rows.map((row, idx) => {
    const pVal = Number(row[pitchCol]);
    const mVal = Number(row[modCol]);
    const pNorm = (pVal - pStat.min) / pSpan; // 0..1
    const mNorm = (mVal - mStat.min) / mSpan; // 0..1

    const degree = Math.round(pNorm * (scale.length * 2 - 1));
    const octave = Math.floor(degree / scale.length);
    const semitone = scale[degree % scale.length];
    const midi = baseMidi + octave * 12 + semitone;

    const isAnomaly = pNorm >= 0.78 || mNorm >= 0.82;
    const cutoffHz = Math.round(450 + mNorm * 3200);
    const pan = Number(((idx / Math.max(1, result.rows.length - 1)) * 1.4 - 0.7).toFixed(2));

    return {
      step: idx,
      midi,
      freq: midiToFreq(midi),
      chordFreq: midiToFreq(midi + (isAnomaly ? 6 : 7)), // tritone on anomaly, fifth on normal!
      cutoffHz,
      pan,
      isAnomaly,
      waveform: isAnomaly ? "sawtooth" : "triangle",
      pitchValue: pVal,
      modValue: mVal,
    };
  });

  return { pitchCol, modCol, scale: scaleName, notes };
}
