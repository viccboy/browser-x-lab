const result = document.querySelector("#result");
let lastReport = null;

function analyze(name, segments, responseEndpointIndex=0) {
  const valid = segments.every(s => Number.isSafeInteger(s.start) &&
    Number.isSafeInteger(s.end) && s.start >= 0 && s.start <= s.end &&
    typeof s.endpoint === "string");
  const sorted = [...segments].sort((a,b) => a.start-b.start || a.end-b.end);
  let overlap = false, gaps = [];
  for (let i=1;i<sorted.length;i++) {
    if (sorted[i].start <= sorted[i-1].end) overlap = true;
    else if (sorted[i].start > sorted[i-1].end + 1)
      gaps.push([sorted[i-1].end+1, sorted[i].start-1]);
  }
  const coverage = sorted.length ? [sorted[0].start, sorted[sorted.length-1].end] : null;
  const endpoints = [...new Set(segments.map(s=>s.endpoint))];
  const responseLevelEndpoint = segments[responseEndpointIndex]?.endpoint ?? null;
  return {
    name, valid, segments, sorted, overlap, gaps, coverage, endpoints,
    responseLevelEndpoint,
    provenanceLoss: endpoints.length > 1,
    invariants: {
      validIntervals: valid,
      noOverlap: !overlap,
      contiguous: gaps.length === 0,
      perSegmentProvenancePresent: segments.every(s=>!!s.endpoint)
    },
    interpretation: endpoints.length > 1
      ? "LOSSY RESPONSE-LEVEL MODEL: one endpoint label cannot represent all segment origins."
      : "No mixed-endpoint provenance conflict in this case."
  };
}
function show(report){ lastReport=report; result.textContent=JSON.stringify(report,null,2); }
document.querySelector("#run").addEventListener("click",()=>{
  show(analyze("baseline",[
    {start:40,end:49,endpoint:"E0_PUBLIC"},
    {start:30,end:39,endpoint:"E1_LOCAL"}
  ]));
});
document.querySelector("#mutate").addEventListener("click",()=>{
  const cases=[
    analyze("adjacent-mixed-endpoints",[
      {start:40,end:49,endpoint:"E0_PUBLIC"},{start:30,end:39,endpoint:"E1_LOCAL"}]),
    analyze("overlapping-ranges",[
      {start:30,end:42,endpoint:"E1_LOCAL"},{start:40,end:49,endpoint:"E0_PUBLIC"}]),
    analyze("gap-between-ranges",[
      {start:0,end:9,endpoint:"E0_PUBLIC"},{start:11,end:19,endpoint:"E1_LOCAL"}]),
    analyze("same-endpoint",[
      {start:0,end:9,endpoint:"E0_PUBLIC"},{start:10,end:19,endpoint:"E0_PUBLIC"}]),
    analyze("near-safe-integer-boundary",[
      {start:Number.MAX_SAFE_INTEGER-2,end:Number.MAX_SAFE_INTEGER,endpoint:"E0_PUBLIC"}])
  ];
  show({experiment:"adversarial-case-suite",mode:"simulation-only",cases});
});
document.querySelector("#save").addEventListener("click",async()=>{
  if(!lastReport){result.textContent="Run a test first.";return;}
  try{
    const response=await fetch("../api/report",{method:"POST",
      headers:{"Content-Type":"application/json"},body:JSON.stringify(lastReport)});
    const body=await response.json();
    result.textContent += "\\n\\nSaved report: "+JSON.stringify(body);
  }catch(e){
    const blob=new Blob([JSON.stringify(lastReport,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");
    a.href=url;a.download="xlab-report.json";a.click();URL.revokeObjectURL(url);
  }
});
