const out = document.querySelector("#quickOutput");
document.querySelector("#runQuick").addEventListener("click", () => {
  const segments = [
    {start: 40, end: 49, endpoint: "E0_PUBLIC"},
    {start: 30, end: 39, endpoint: "E1_LOCAL"}
  ];
  const sorted = [...segments].sort((a,b) => a.start-b.start);
  const contiguous = sorted[0].end + 1 === sorted[1].start;
  const report = {
    experiment: "sparse-range-provenance-model",
    mode: "simulation-only",
    segments,
    coverage: [sorted[0].start, sorted[1].end],
    contiguous,
    responseLevelEndpoint: segments[0].endpoint,
    perSegmentProvenancePreserved: segments.every(s => !!s.endpoint),
    finding: "A single response-level endpoint cannot faithfully describe two distinct segment origins."
  };
  out.textContent = JSON.stringify(report, null, 2);
});
