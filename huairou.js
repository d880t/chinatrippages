'use strict';
(() => {
  const fields=['start','due','bus','ride','wait','direct','paid','car','quote'];
  const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const yuan=n=>'¥'+Math.floor(n/100)+'.'+String(n%100).padStart(2,'0');
  const minutes=n=>n+(n===1?' minute':' minutes');
  function read(k,s) {
    if (s===undefined || s==='') return undefined;
    if (typeof s!=='string') return NaN;
    if (k==='start'||k==='due') return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s) ?
      Number(s.slice(0,2))*60+Number(s.slice(-2)) : NaN;
    if (['paid','quote','car'].includes(k)) {
      const m=/^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(s);
      if (!m) return NaN;
      const n=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
      return n<=1000000000 ? n : NaN;
    }
    return /^\d{1,4}$/.test(s) && Number(s)<1440 && (k==='wait'||Number(s)>0) ? Number(s) : NaN;
  }

  function plan(raw) {
    const v=Object.fromEntries(fields.map(k=>[k,read(k,raw[k])]));
    const result={};
    const complete=(...keys)=>keys.every(k=>Number.isInteger(v[k]));
    if (fields.slice(0,6).some(k=>Number.isNaN(v[k]))) result.timeError='invalid';
    else if (complete('start','due') && v.start>=v.due) result.timeError='order';
    else if (complete('start','due','bus','ride')) {
      const fixed=v.bus+v.ride, span=v.due-v.start;
      result.room=span-fixed;
      if (result.room>=0) {
        result.ready=v.start+v.bus;
        result.leave=v.due-v.ride;
      }
      if (complete('wait')) {
        result.margin=result.room-v.wait;
        const eta=v.start+fixed+v.wait;
        if (eta<1440) result.arrive=eta;
      }
      if (complete('direct')) {
        result.directMargin=span-v.direct;
        result.tie=v.direct-fixed;
        if (complete('wait')) result.saved=result.tie-v.wait;
      }
    }
    if (fields.slice(6).some(k=>Number.isNaN(v[k]))) result.priceError=true;
    else if (complete('paid')) {
      if (complete('quote')) result.cap=v.quote-v.paid-1;
      if (complete('car')) {
        result.total=v.paid+v.car;
        if (complete('quote')) result.saving=v.quote-result.total;
      }
    }
    return result;
  }

  function describe(raw) {
    const p=plan(raw);
    const timing=[],cost=[];
    if (p.timeError==='order') timing.push('Use a later deadline on the same day.');
    else if (p.timeError) timing.push('Check both clocks and use whole minutes under 1,440. Only the wait can be zero.');
    else if (p.room===undefined) timing.push('Add both clock times and both travel times to see how long you can wait.');
    else {
      if (p.room<0) timing.push('Even with an immediate pickup you’d be '+minutes(-p.room)+' late.');
      else {
        timing.push('At the pickup point by '+clock(p.ready)+' on your figures. Leave by '+clock(p.leave)+'. '+
          (p.room===0?'No time to wait.':'Maximum wait · '+minutes(p.room)+'.'));
      }
      if (p.margin!==undefined) timing.push((p.arrive===undefined?'Arrival falls outside this day':'Estimated arrival '+clock(p.arrive))+
        (p.margin<0?' · '+minutes(-p.margin)+' late.':p.margin===0?' · exactly on the deadline.':' · '+minutes(p.margin)+' to spare.'));
      if (p.directMargin!==undefined) {
        timing.push(p.directMargin<0?'The direct ride would be '+minutes(-p.directMargin)+' late.':
          p.directMargin===0?'The direct ride arrives on the deadline.':'The direct ride leaves '+minutes(p.directMargin)+' to spare.');
        if (p.saved!==undefined) timing.push(p.saved===0?'Both trips take the same time.':
          (p.saved>0?'Bus and car':'The direct ride')+' would save '+minutes(Math.abs(p.saved))+'.');
        else if (p.tie<0) timing.push('Even without a wait, the direct ride is quicker.');
        else timing.push('A wait of '+minutes(p.tie)+' ties the direct ride.'+
          (p.tie>p.room?' That would be too late.':''));
      }
    }
    if (p.priceError) cost.push('Check the amounts. Use yuan from 0 to 10,000,000 with up to two decimal places.');
    else {
      if (p.cap!==undefined) cost.push(p.cap<0?'Even a free onward ride cannot beat the direct fare.':
        'To pay less, spend at most '+yuan(p.cap)+' on the onward car, including extras.');
      if (p.total!==undefined) cost.push('Bus and car · '+yuan(p.total)+' for the group.');
      if (p.saving!==undefined) cost.push(p.saving===0?'Both trips cost the same.':
        (p.saving>0?'Bus and car':'The direct ride')+' would save '+yuan(Math.abs(p.saving))+'.');
      if (!cost.length) cost.push('Add the cost of getting to the pickup point and the direct fare for a price ceiling.');
    }
    return [timing.join(' '),cost.join(' ')];
  }

  if (typeof module!=='undefined' && module.exports && typeof document==='undefined') {
    module.exports={fields,read,plan,describe};
    return;
  }
  const el=id=>document.getElementById(id);
  const box=el('hybridInputs');
  const controls=fields.map(k=>el('hybrid-'+k));
  function refresh() {
    const raw=Object.fromEntries(controls.map((node,i)=>[fields[i],node.validity.badInput?'invalid':node.value]));
    const [time,cost]=describe(raw);
    el('hybridTime').textContent=time;
    el('hybridCost').textContent=cost;
  }
  box.addEventListener('input',refresh);
  box.addEventListener('change',refresh);
  el('hybridClear').addEventListener('click',()=>{
    for (const node of controls) node.value='';
    refresh();
    controls[0].focus();
  });
  refresh();
  box.hidden=false;
})();
