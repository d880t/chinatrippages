'use strict';
// Regional data from ERA5 via Open-Meteo and NASA POWER / MERRA-2. See about.html#precipitation-data.
(() => {
  const data = [[310,[0,1,0,1,2,0,1],[0,0,0,0,0,0,0],0,1],[310,[0,0,0,0,1,0,0],[0,0,0,0,0,0,0],0,0],[310,[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],0,0],[310,[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],0,0],[283,[10,8,7,-1,-3,-3,-1],[7,4,2,0,-3,-4,0],7,10],[283,[6,4,2,-2,-4,-3,-1],[4,2,1,-1,-1,-3,0],6,4],[283,[0,0,0,-1,0,0,0],[1,0,0,-1,-1,-1,0],1,0],[283,[0,0,0,0,0,0,0],[0,0,0,-1,0,0,0],0,0],[310,[14,19,10,5,0,1,6],[7,11,4,2,3,1,5],9,14],[310,[7,7,3,4,3,-2,3],[4,5,2,0,2,0,1],7,4],[310,[1,4,1,2,3,2,3],[3,3,1,-1,-1,-1,1],4,3],[310,[0,0,0,0,0,0,0],[1,0,0,-1,0,-1,0],1,0],[300,[11,16,5,3,3,0,7],[13,14,7,3,-2,-1,4],14,14],[300,[7,10,3,2,5,1,5],[4,8,2,3,1,3,4],9,8],[300,[4,7,2,2,2,1,4],[1,4,1,3,2,2,3],3,5],[300,[1,0,0,0,-1,-1,0],[1,1,0,-1,2,-1,1],0,1],[310,[15,26,11,3,11,8,12],[28,24,12,-1,-7,-7,-1],19,24],[310,[12,17,8,0,4,3,6],[19,18,6,0,-3,-4,1],17,19],[310,[7,4,2,0,-1,-3,-2],[8,6,2,-3,0,-3,-1],7,4],[310,[4,0,0,0,-3,-4,-3],[4,1,0,-3,-3,-4,-2],2,1],[300,[25,41,12,6,27,10,17],[46,50,30,5,5,-1,9],33,37],[300,[16,27,8,-3,20,8,12],[28,37,21,3,9,6,11],24,26],[300,[13,19,7,0,11,4,8],[13,19,5,-1,6,4,7],12,18],[300,[3,5,1,0,2,0,3],[4,3,1,1,0,-2,0],7,4],[310,[87,81,48,-4,0,-9,0],[90,90,67,4,-7,-3,2],63,83],[310,[63,60,35,-10,0,-6,0],[64,65,40,-3,-9,-2,4],53,71],[310,[42,43,16,-4,10,-3,5],[34,30,18,-11,0,-6,0],32,41],[310,[16,20,7,4,7,2,5],[13,10,6,-5,2,-4,-1],19,20],[310,[57,87,42,18,27,24,29],[71,88,60,21,1,11,20],56,73],[310,[39,60,21,6,22,16,21],[39,61,29,20,4,17,23],36,49],[310,[26,32,12,1,9,3,8],[24,25,15,3,4,-2,3],22,27],[310,[17,12,7,-7,-4,-6,-3],[8,7,3,-3,-2,-2,1],11,9],[300,[32,34,19,-1,10,0,4],[38,47,27,8,3,6,13],28,39],[300,[21,20,14,-4,2,-2,1],[25,26,14,3,-4,-1,5],16,28],[300,[13,12,6,0,-7,-3,1],[10,14,4,2,3,2,5],7,12],[300,[5,4,1,1,-1,-2,0],[4,0,0,-4,-3,-4,-3],5,4],[310,[22,22,10,2,-3,-1,2],[16,15,8,-4,2,-3,1],16,13],[310,[17,17,5,0,0,-3,2],[11,13,7,0,1,0,3],12,6],[310,[7,7,2,-2,1,-2,1],[7,9,3,4,1,0,3],10,4],[310,[1,3,1,2,3,0,2],[1,3,1,3,1,0,2],0,4],[300,[13,8,5,-6,-3,-8,-3],[10,6,5,-6,-2,-5,-2],9,4],[300,[11,3,3,-7,-5,-8,-6],[6,4,2,-4,-1,-3,-1],5,3],[300,[2,3,1,1,0,0,2],[3,4,1,1,1,0,2],1,3],[300,[0,2,0,2,1,1,2],[2,0,0,-1,0,-2,-1],2,2],[310,[3,3,1,-1,-1,-1,2],[1,1,0,-2,1,-1,1],2,2],[310,[1,0,0,0,0,-1,0],[0,1,0,0,1,0,1],1,1],[310,[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],0,0],[310,[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],0,0]];
  const months = 'January February March April May June July August September October November December'.split(' ');
  const cuts = [0.5, 1, 2, 5];
  const sources = ['ERA5', 'NASA POWER'];
  const days = n => n + (n === 1 ? ' day' : ' days');

  function compare(month, cut) {
    if (!Number.isInteger(month) || month < 1 || month > 12 || !cuts.includes(cut)) return null;
    const [total, era, power, amDiff, pmDiff] = data[(month-1)*4 + cuts.indexOf(cut)];
    const models = [era, power].map(([am,pm,both,early,late,low,high], i) => ({
      name:sources[i], am, pm, both, early, late, low, high,
      amOnly:am-both, pmOnly:pm-both, neither:total-am-pm+both
    }));
    const deltas = models.map(m => m.pm-m.am);
    const signs = new Set(deltas.map(Math.sign));
    const hours = models.some((m,i) => [m.early,m.late].some(x => Math.sign(x)!==Math.sign(deltas[i])));
    const years = models.some((m,i) => [m.low,m.high].some(x => Math.sign(x)!==Math.sign(deltas[i])));
    let finding;
    if (signs.size>1) finding='The two sources disagree about which part of the day reached this amount more often.';
    else if (!deltas[0]) finding='The two parts of the day are tied in both sources.';
    else finding='Both sources count more '+(deltas[0]>0 ? 'afternoons' : 'mornings')+' at or above this amount.';
    if (hours) finding+=' Moving both sets of hours by one hour can change the comparison in at least one source.';
    if (years) finding+=' Leaving out a single year can change a result.';
    const title = 'At least '+cut+' mm in three hourly readings';
    const context = 'Across '+total+' days in '+months[month-1]+', 2016–2025';
    const differences = 'The two sources put the same date on different sides of the threshold on '+
      days(amDiff)+' in the morning and '+days(pmDiff)+' in the afternoon.';
    return {total, models, amDiff, pmDiff, title, context, finding, differences};
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = compare;
  if (typeof document === 'undefined') return;
  const el = key => document.getElementById('rain-'+key);
  function draw() {
    const r = compare(Number(el('month').value), Number(el('cut').value));
    el('result').hidden = !r;
    if (!r) return;
    el('title').textContent = r.title;
    el('context').textContent = r.context;
    for (const [i,m] of r.models.entries()) {
      for (const k of ['am','pm']) {
        el(k+i).textContent = days(m[k]);
        el(k+i+'bar').style.width = (m[k]*100/r.total)+'%';
      }
      el('both'+i).textContent = 'Morning only '+m.amOnly+' · Afternoon only '+m.pmOnly+
        ' · Both '+m.both+' · Neither '+m.neither;
    }
    el('finding').textContent = r.finding;
    el('difference').textContent = r.differences;
  }
  for (const k of ['month','cut']) el(k).addEventListener('change',draw);
  el('reset').addEventListener('click',()=>{
    el('month').value='7';
    el('cut').value='1';
    draw();
  });
  draw();
  el('panel').hidden=false;
})();
