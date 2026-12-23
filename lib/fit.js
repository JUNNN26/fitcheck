// Fit-confidence: compare body measurements (cm) to garment size chart.
function scoreSize(body, chart){ // chart {S:{chest,waist},...}
  const out=[];
  for(const [size,s] of Object.entries(chart)){
    const dC=s.chest-body.chest, dW=s.waist-body.waist; // ease cm
    const easeScore=(d)=> d<0? Math.max(0,100+d*14) : d<=6? 100-Math.abs(d-3)*4 : Math.max(0,88-(d-6)*7);
    const score=Math.round((easeScore(dC)*0.6+easeScore(dW)*0.4));
    out.push({size,score,chestEase:+dC.toFixed(1),waistEase:+dW.toFixed(1),
      verdict: score>=88?'Great fit':score>=72?'Good fit':score>=55?'Check sizing':'Likely poor fit'});
  }
  return out.sort((a,b)=>b.score-a.score);
}
function recommend(body,chart,preference='regular'){
  const ranked=scoreSize(body,chart); let best=ranked[0];
  if(preference==='relaxed'){const r=ranked.find(x=>x.chestEase>=5&&x.score>=70); if(r)best=r;}
  if(preference==='slim'){const r=ranked.find(x=>x.chestEase>=1&&x.chestEase<=4&&x.score>=70); if(r)best=r;}
  return {recommended:best, ranked, confidence:best.score,
    note: best.chestEase<0?`Size ${best.size} may feel tight across the chest.`:
          best.chestEase>8?`Size ${best.size} will drape loose; consider sizing down.`:
          `Size ${best.size} gives ${best.chestEase} cm chest ease — comfortable for most shoppers.`};
}
module.exports={scoreSize,recommend};
