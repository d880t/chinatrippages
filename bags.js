'use strict';
(() => {
  const sizeKeys = ['width','height','depth','opening','clear','inside','ceiling','closed'];
  const timeKeys = ['collect','meet','descent','retrieve','walk','leave'];
  const axes = ['width','height','depth'];
  const directions = [[0,1,2],[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]];

  // Integer millimetres keep equality distinct from even a 1 mm gap.
  function millimetres(s) {
    if (s === '' || s === undefined) return undefined;
    const parts = typeof s === 'string' && /^(\d{1,3})(?:\.(\d))?$/.exec(s);
    if (!parts) return NaN;
    const n = Number(parts[1])*10 + Number(parts[2] || 0);
    return n > 0 && n <= 5000 ? n : NaN;
  }
  function fit(raw) {
    const values = sizeKeys.map(k => millimetres(raw[k]));
    if (values.some(Number.isNaN)) return {state:'invalid'};
    if (values.includes(undefined)) return {state:'missing'};
    const [w,h,d,opening,clear,inside,ceiling,closed] = values;
    const box = [w,h,d];
    const limits = [Math.min(opening,inside),Math.min(clear,ceiling),closed];
    const constraints = [opening <= inside ? 'opening width' : 'inside width',
      clear <= ceiling ? 'opening height' : 'inside height','depth with the door closed'];
    const tests = directions.map(order => {
      const placed = order.map(i=>box[i]);
      const gaps = limits.map((v,i)=>v-placed[i]);
      const slack = Math.min(...gaps);
      return {order, placed, gaps, slack, tight:constraints[gaps.indexOf(slack)]};
    });
    // Keep the upright position when the smallest clearance is tied.
    const best = tests.reduce((a,b)=>a.slack >= b.slack ? a : b);
    return {...best, state:best.slack<0 ? 'blocked' : best.slack===0 ? 'exact' : 'clear'};
  }
  function cm(n) {return (n/10)+' cm';}
  function sizeText(raw) {
    const f = fit(raw);
    if (f.state==='invalid') return 'Use positive measurements up to 500 cm, with at most one decimal place.';
    if (f.state==='missing') return 'Check all eight measurements. A volume or a door size alone can’t settle this.';
    const how = f.order.map((axis,i)=>cm(f.placed[i])+' '+['across','high','deep'][i]).join(', ')+'.';
    if (f.state==='blocked') return 'No straight fit in the six positions. The closest try is '+how+
      ' Even then, the '+f.tight+' falls short by '+cm(-f.slack)+'. Ask about a staffed counter.';
    const detail = ' Use the bag’s '+axes[f.order[2]]+' front to back. '+how;
    if (f.state==='exact') return 'No spare room at the '+f.tight+'.'+detail+' Allow for the lock and seams before relying on it.';
    return 'Straight fit on paper.'+detail+' The smallest gap is '+cm(f.slack)+' at the '+f.tight+
      '. Check the actual opening and whether a locker is free.';
  }

  function minutes(key,s) {
    if (s==='' || s===undefined) return undefined;
    if (typeof s!=='string') return NaN;
    if (['collect','meet','leave'].includes(key)) {
      return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s) ? Number(s.slice(0,2))*60+Number(s.slice(-2)) : NaN;
    }
    return /^\d{1,4}$/.test(s) && Number(s)<1440 ? Number(s) : NaN;
  }
  function timing(raw) {
    const values = timeKeys.map(k=>minutes(k,raw[k]));
    if (values.some(Number.isNaN)) return {state:'invalid'};
    if (values.slice(0,5).includes(undefined)) return {state:'missing'};
    const [collect,meet,descent,retrieve,walk,leave] = values;
    const rideLimit = meet-walk;
    const bagBy = Math.min(collect,rideLimit);
    const deskBy = bagBy-retrieve;
    const wallBy = deskBy-descent;
    if (wallBy<0) return {state:'outside'};
    const limit = collect===rideLimit ? 'both' : collect<rideLimit ? 'counter' : 'ride';
    const result = {state:'ok', limit, wallBy, deskBy, bagBy, rideBy:bagBy+walk};
    if (leave!==undefined) {
      result.collectionMargin = collect-(leave+descent+retrieve);
      result.rideMargin = meet-(leave+descent+retrieve+walk);
    }
    return result;
  }
  const clock = n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  function margin(n) {
    return n===0 ? 'right on the deadline' : Math.abs(n)+(Math.abs(n)===1?' minute':' minutes')+(n<0?' late':' to spare');
  }
  function timeText(raw) {
    const r = timing(raw);
    if (r.state==='missing') return 'Check both deadlines and all three travel and collection times. Enter zero only if a step takes no time.';
    if (r.state==='invalid') return 'Use same-day clock times and whole minutes from 0 to 1,439.';
    if (r.state==='outside') return 'This plan would require leaving before midnight on the previous day. Change the ride or the storage plan.';
    let text = ({counter:'Collection comes first.',ride:'The ride sets the limit.',both:'Both deadlines are equally tight.'})[r.limit]+
      ' Leave the wall by '+clock(r.wallBy)+', reach the counter by '+clock(r.deskBy)+' and have your bag by '+clock(r.bagBy)+
      '. That puts you at the meeting point at '+clock(r.rideBy)+' if you leave at the limit.';
    if (r.collectionMargin!==undefined) {
      text+=' With your planned start, collection is '+margin(r.collectionMargin)+'. ';
      text+=r.collectionMargin<0 ? 'Don’t count on the ride with your bag.' :
        'At the meeting point, '+margin(r.rideMargin)+'.';
    }
    return text;
  }

  if (typeof module!=='undefined' && module.exports && typeof document==='undefined') {
    module.exports={sizeKeys,timeKeys,fit,timing,sizeText,timeText};
    return;
  }
  const el=id=>document.getElementById(id);
  function install(prefix,keys,describe) {
    const box=el(prefix);
    const fields=keys.map(k=>el('bag-'+k));
    const refresh=()=> {
      const input=Object.fromEntries(fields.map((field,i)=>[keys[i],field.validity.badInput?'invalid':field.value]));
      el(prefix+'Result').textContent=describe(input);
    };
    box.addEventListener('input',refresh);
    box.addEventListener('change',refresh);
    el(prefix+'Clear').addEventListener('click',()=>{
      fields.forEach(field=>{field.value='';});
      refresh();
      fields[0].focus();
    });
    refresh();
    box.hidden=false;
  }
  install('bagFit',sizeKeys,sizeText);
  install('bagTime',timeKeys,timeText);
  function openLinkedCheck() {
    const id=location.hash.slice(1);
    if (id==='bagFit' || id==='bagTime') el(id).open=true;
  }
  window.addEventListener('hashchange',openLinkedCheck);
  openLinkedCheck();
})();
