/* Mapped paths © OpenStreetMap contributors. Surface credits and method in about.html#terrain-data. */
(() => {
'use strict';
const mapData = {"position":{"20":-1184260,"19":-1009270,"18":-882680,"17":-698562,"16":-560714,"B":-264387,"A":-105715,"14":0,"13":133300,"12":269974,"11":473260,"10":540405,"9":683058,"8":795232,"7":952054,"6":1149494,"slide":1179911,"5":1269094,"pass":1351955,"3":1430008,"2":1515947,"corner":1623376},"spurs":{"11":46861,"slide":83462},"higher":["19>20","18>20","17>20","16>20","B>20","A>20","14>20","13>20","12>20","11>20","10>20","9>20","8>20","7>20","6>20","slide>20","5>20","pass>20","3>20","2>20","corner>20","13>19","12>19","11>19","10>19","9>19","8>19","7>19","6>19","slide>19","5>19","pass>19","3>19","2>19","corner>19","13>18","12>18","11>18","10>18","9>18","8>18","7>18","6>18","slide>18","5>18","pass>18","3>18","2>18","corner>18","12>17","11>17","10>17","9>17","8>17","7>17","6>17","slide>17","5>17","pass>17","3>17","2>17","12>16","11>16","10>16","9>16","8>16","7>16","6>16","slide>16","5>16","pass>16","3>16","2>16","corner>16","13>B","12>B","11>B","10>B","9>B","8>B","7>B","6>B","slide>B","5>B","pass>B","3>B","2>B","corner>B","13>A","12>A","11>A","10>A","9>A","8>A","7>A","6>A","slide>A","5>A","pass>A","3>A","2>A","corner>A","13>14","12>14","11>14","10>14","9>14","8>14","7>14","6>14","slide>14","5>14","pass>14","3>14","2>14","corner>14","12>13","11>13","10>13","9>13","8>13","7>13","6>13","slide>13","5>13","pass>13","3>13","2>13","9>12","8>12","7>12","6>12","slide>12","5>12","pass>12","3>12","9>11","8>11","5>11","pass>11","11>corner","8>10","5>10","pass>10","10>corner","9>2","9>corner","8>2","8>corner","7>corner","pass>6","6>corner","slide>2","slide>corner","5>2","5>corner","pass>2","pass>corner","3>corner"],"climbs":{"20>2":["pass","2"],"20>corner":["pass","corner"],"19>2":["pass","2"],"19>corner":["pass","corner"],"18>2":["pass","2"],"18>corner":["pass","corner"],"17>2":["pass","2"],"17>corner":["pass","corner"],"16>2":["pass","2"],"16>corner":["pass","corner"],"B>2":["pass","2"],"B>corner":["pass","corner"],"A>2":["pass","2"],"A>corner":["pass","corner"],"14>2":["pass","2"],"14>corner":["pass","corner"],"13>17":["13","14"],"13>16":["13","14"],"13>2":["pass","2"],"13>corner":["pass","corner"],"12>2":["pass","2"],"12>corner":["pass","corner"],"11>2":["pass","2"],"10>2":["pass","2"],"7>11":["8","11"],"7>10":["8","10"],"7>2":["pass","2"],"6>11":["8","11"],"6>10":["8","10"],"6>2":["pass","2"],"slide>11":["8","11"],"slide>10":["8","10"],"pass>9":["pass","6"],"pass>8":["pass","6"],"pass>7":["pass","6"],"3>11":["pass","11"],"3>10":["pass","10"],"3>9":["pass","6"],"3>8":["pass","6"],"3>7":["pass","6"],"3>6":["pass","6"],"2>12":["pass","12"],"2>11":["pass","11"],"2>10":["pass","10"],"2>9":["pass","6"],"2>8":["pass","6"],"2>7":["pass","6"],"2>6":["pass","6"],"corner>17":["pass","14"],"corner>13":["pass","13"],"corner>12":["pass","12"],"corner>11":["pass","11"],"corner>10":["pass","10"],"corner>9":["pass","6"],"corner>8":["pass","6"],"corner>7":["pass","6"],"corner>6":["pass","6"]}};
const { position, spurs, higher, climbs } = mapData;
const rises = new Set(higher);
const keys = Object.keys(position).sort((a,b) => position[a]-position[b]);
const labels = {slide:'Slide entrance pin',pass:'Zhengguantai Pass',corner:'Great Corner Tower',A:'Pin A',B:'Pin B',16:'Tower 16 west of B'};
const name = k => labels[k] || 'Tower '+k;
const metres = n => Math.round(n/1000).toLocaleString('en-GB')+' m';
const length = (a,b) => a===b ? 0 : Math.abs(position[b]-position[a]) + (spurs[a] || 0) + (spurs[b] || 0);
function leg(a,b) {
  const delta = length(a,b);
  const rise = rises.has(a+'>'+b);
  const drop = rises.has(b+'>'+a);
  const across = position[a]*position[b]<0;
  const text = name(a)+' → '+name(b)+' · '+metres(delta)+'. ';
  let note = rise ? 'Allow for climbing towards the higher end.' :
    drop ? 'This leg ends lower on the grids. It can still include climbs.' :
    'The grids give no clear direction here. Expect changes in grade.';
  const climb = climbs[a+'>'+b];
  if (climb) note = (drop ? 'The finish is lower. ' : 'The difference between the ends is unclear. ')+
    'Allow for a climb from '+name(climb[0])+' to '+name(climb[1])+'.';
  if (across) note += ' Pass Tower 14 on the way.';
  if (b==='11') note += ' Take the side path at the fork.';
  if (a==='11') note += ' Return to the fork first.';
  if (b==='slide') note += ' Turn off the ridge for the slide.';
  if (a==='slide') note += ' Start by retracing the link to the ridge.';
  return {a,b,delta,rise,drop,climb,text:text+note};
}
function compute({start,via='',next='',end,extra='',limit=''}) {
  if (![start,end].every(k=>keys.includes(k)) || ![via,next].every(k=>k==='' || keys.includes(k)))
    return {error:'Choose a start and finish from the list.'};
  const stops = [start,via,next,end].filter(k=>k!=='');
  const legs = [];
  for (let i=1;i<stops.length;i++) if (stops[i]!==stops[i-1]) legs.push(leg(stops[i-1],stops[i]));
  if (!legs.length) return {error:'For a return walk, choose a different turning point in either stop box.'};
  const valid = (v,min) => typeof v==='string' && (v==='' || (/^[0-9]{1,5}$/.test(v) && +v>=min));
  if (!valid(extra,0) || !valid(limit,1)) return {error:'Use whole metres up to 99,999. The limit must be at least one metre. You can leave either box empty.'};
  const mapped = legs.reduce((n,l)=>n+l.delta,0);
  const detour = mapped-length(start,end);
  const total = mapped+Number(extra)*1000;
  const budget = limit==='' ? null : Number(limit)*1000-total;
  const notes = [];
  if (start===end) notes.push('This includes the walk back.');
  else if (detour) notes.push('About '+metres(detour)+' more than walking between the same endpoints without the detour.');
  else if (legs.length>1) notes.push('Your stops lie along the direct route.');
  if (stops.includes('slide')) notes.push('The slide spur includes steps. Check where the queue starts.');
  if (stops.some(k=>['A','B','16'].includes(k))) notes.push('Check the number on the sign. The pocket map marks A and B. The next tower west of B is also labelled 16.');
  if (stops.slice(1,-1).includes('slide') && start!=='slide' && end!=='slide')
    notes.push('This route assumes you walk back from the slide entrance. If you take the ride down, finish your walk at the slide.');
  if (extra==='') notes.push('Mapped sections only. Walks to the ride and queue are still uncounted.');
  else notes.push('Includes '+metres(Number(extra)*1000)+' of extra walking you entered.');
  if (budget!==null) {
    if (Math.abs(budget)<1000) notes.push('Within a metre of your limit. Leave room for map error.');
    else notes.push('About '+metres(Math.abs(budget))+(budget<0 ? ' over' : ' below')+' your limit. Allow for map error.');
  }
  return {legs,mapped,total,detour,budget,notes,headline:'About '+metres(total)+(extra==='' ? ' on the map' : ' in all')};
}
// A stop counts only on the pass the reader selected. Extra walking at either end
// is entered as a single total, so it cannot be assigned to a particular leg.
function breaks(legs) {
  const total = legs.reduce((m,l)=>m+l.delta,0);
  const all = Math.max(...legs.map(l=>l.delta));
  const lost = legs.slice(0,-1).map((leg,i) => ({
    stop:leg.b, longest:Math.max(all,leg.delta+legs[i+1].delta)
  }));
  return {total,all,lost};
}
function pauseText(legs) {
  if (!legs) return '';
  const r=breaks(legs);
  if (r.lost.length===0) return 'No intermediate pause selected. Add a stop to compare distances between breaks.';
  const intro='Longest stretch on the map with '+(r.lost.length===1?'one break':'both breaks')+' — about '+metres(r.all)+'. ';
  const skip=r.lost.length===1 ? '' : r.lost.map(x=>'Without the break at '+name(x.stop)+', about '+metres(x.longest)+'. ').join('');
  return intro+skip+'Without a break, about '+metres(r.total)+'. This excludes any extra walking. Check where you can actually stop.';
}
function mount(doc) {
  const field = k=>doc.getElementById('tower-'+k);
  const fields=['start','via','next','end','extra','limit'];
  function update(){
    const r=compute(Object.fromEntries(fields.map(k=>[k,field(k).value])));
    field('result').textContent=r.error || r.headline;
    field('first').textContent=r.legs?.[0]?.text || '';
    field('second').textContent=r.legs?.[1]?.text || '';
    field('third').textContent=r.legs?.[2]?.text || '';
    field('breaks').textContent=pauseText(r.legs);
    field('notes').textContent=r.notes?.join(' ') || '';
  }
  function reset(){
    for (const k of fields) field(k).value=({start:'14',via:'13',end:'14'})[k] || '';
    update();
  }
  for (const k of fields) {
    if (['start','via','next','end'].includes(k)) for (const id of keys) {
      const option=doc.createElement('option');
      option.value=id;
      option.textContent=name(id);
      field(k).appendChild(option);
    }
    field(k).addEventListener('input',update);
    field(k).addEventListener('change',update);
  }
  field('pause').addEventListener('click',()=>{
    for (const [k,v] of Object.entries({start:'14',via:'13',next:'12',end:'10',extra:'',limit:''})) field(k).value=v;
    update();
  });
  field('six-trip').addEventListener('click',()=>{
    for (const [k,v] of Object.entries({start:'6',via:'20',next:'',end:'6'})) field(k).value=v;
    update();
  });
  field('both').addEventListener('click',()=>{
    for (const [k,v] of Object.entries({start:'14',via:'20',next:'corner',end:'14'})) field(k).value=v;
    update();
  });
  field('reset').addEventListener('click',reset);
  reset();
  field('panel').hidden=false;
}
if (typeof module!=='undefined') module.exports={compute,mount,keys,breaks,pauseText};
if (typeof document!=='undefined') mount(document);
})();
