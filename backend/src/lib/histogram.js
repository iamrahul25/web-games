// Bucket numbers for level_histograms. Times use buckets 15% wide (1 s up to ~19 h), so a 9 s and a 10 s solve
// differ, while 600 s and 610 s share a bucket. Moves and scores are counted exactly up to a cap.
const TIME_STEP = Math.log(1.15);

export function bucketFor(metric, value) {
  if (metric === "time") return Math.max(0, Math.min(80, Math.floor(Math.log(Math.max(1000, value) / 1000) / TIME_STEP)));
  if (metric === "moves") return Math.min(1000, Math.max(0, Math.round(value)));
  return Math.min(1000, Math.floor(Math.max(0, value) / 100)); // score, in hundreds
}

/**
 * Share of earlier results this one beats, 0-100: for time and moves lower is better, for score higher is. Ties
 * count half. Returns null when there are fewer than `min` results to compare with.
 */
export function percentile(hist, metric, value, min = 30) {
  if (!hist || hist.n < min) return null;
  const mine = bucketFor(metric, value);
  let worse = 0;
  let same = 0;
  for (const [key, count] of hist.b instanceof Map ? hist.b : Object.entries(hist.b ?? {})) {
    const bucket = Number(key);
    if (bucket === mine) same += count;
    else if (metric === "score" ? bucket < mine : bucket > mine) worse += count;
  }
  return Math.round(((worse + same / 2) / hist.n) * 100);
}
