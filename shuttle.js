'use strict';
(() => {
  const shared = ['meet','close','approach','ride','beyond','extra'];
  const modes = {fixed:['early','first','next'], flow:['wait']};
  const clocks = new Set(['meet','close','first','next']);
  function parse(key,raw) {
    if (typeof raw !== 'string') return null;
    if (clocks.has(key)) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw)) return null;
      return Number(raw.slice(0,2))*60 + Number(raw.slice(3));
    }
    if (!/^\d{1,4}$/.test(raw)) return null;
    const value = Number(raw);
    return value < 1440 && (value > 0 || key !== 'ride') ? value : null;
  }
  function plan(input) {
    const type=input.type;
    if (type !== 'fixed' && type !== 'flow') return {state:'mode'};
    const v={};
    for (const key of shared.concat(modes[type])) {
      if (key==='next' && (input[key]==='' || input[key]===undefined)) continue;
      v[key]=parse(key,input[key]);
      if (v[key]===null) return {state:'incomplete',key};
    }
    const limit=v.meet-v.ride-v.beyond-v.extra;
    if (type==='flow') {
      const queue=Math.min(v.close,limit-v.wait);
      const exit=queue-v.approach;
      if (exit<0) return {state:'previous'};
      return {state:'flow',queue,exit,depart:queue+v.wait,slack:limit-queue-v.wait};
    }
    if (v.next!==undefined && v.next<=v.first) return {state:'order'};
    const trips=[v.first];
    if (v.next!==undefined) trips.push(v.next);
    return {state:'fixed',trips:trips.map(depart=>{
      const queue=Math.min(v.close,depart-v.early);
      const exit=queue-v.approach;
      const slack=limit-depart;
      if (exit<0) return {depart,state:'previous'};
      if (slack<0) return {depart,state:'late',short:-slack};
      return {depart,state:'possible',exit,queue,slack};
    })};
  }
  const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function describe(result) {
    const note={
      mode:'Ask how the shuttle runs today, then choose the matching option.',
      incomplete:'Fill the required times and whole minutes. A ride takes at least one minute. Leave unknowns blank.',
      order:'The second departure must be later on the same day.',
      previous:'This would require a start before midnight on the previous day. Check the day and times.'
    };
    function report(r) {
      if (r.state==='previous') return note.previous;
      if (r.state==='late') return 'Short by '+r.short+' min with your reserve. Check an earlier departure.';
      return 'Leave the lower lift exit by '+stamp(r.exit)+'. Join the queue by '+stamp(r.queue)+'. '+
        (r.state==='flow'?'You’re allowing until '+stamp(r.depart)+' to board. ':'')+
        (r.slack===0?'No spare time beyond your reserve.':r.slack+' min spare beyond your reserve.');
    }
    if (result.state==='fixed') return result.trips.map(r=>stamp(r.depart)+' departure. '+report(r)).join('\n');
    if (result.state==='flow') return report(result);
    return note[result.state];
  }
  // Invert the connection when the traveller has no reliable ride duration.
  function budget(raw) {
    if (!['line','depart'].includes(raw.from)) return {state:'mode'};
    const v={};
    for (const k of ['meet','first','beyond','extra','next']) {
      if (k==='next' && (raw.next==='' || raw.next===undefined)) continue;
      v[k]=parse(k,raw[k]);
      if (v[k]===null) return {state:'incomplete'};
    }
    if (v.next!==undefined && v.next<=v.first) return {state:'order'};
    const by=v.meet-v.beyond-v.extra;
    if (by<0) return {state:'previous'};
    const starts=v.next===undefined ? [v.first] : [v.first,v.next];
    return {state:'budget',from:raw.from,by,slots:starts.map(start=>({start,minutes:by-start}))};
  }
  function allowance(r) {
    if (r.state==='mode') return 'Choose when your clock starts at the shuttle stop.';
    if (r.state==='incomplete') return 'Add the first time, check-in, final walk and reserve. Use whole minutes.';
    if (r.state==='order') return 'Enter the later time second, on the same day.';
    if (r.state==='previous') return 'The walk and reserve put the deadline on the previous day. Check your times.';
    const scope=r.from==='line'?'the queue and ride together':'the ride after departure';
    return 'Get off the shuttle by '+stamp(r.by)+'. '+r.slots.map(s=>{
      const prefix=stamp(s.start)+' — ';
      if (s.minutes<0) return prefix+'already '+(-s.minutes)+' min past that deadline. Try an earlier time.';
      if (s.minutes===0) return prefix+'no time left for the ride. Try an earlier time.';
      return prefix+'at most '+s.minutes+' min for '+scope+'.';
    }).join(' ');
  }
  if (typeof module!=='undefined') module.exports={plan,describe,budget,allowance};
  if (typeof document==='undefined') return;
  const el=id=>document.getElementById(id);
  const budgetBox=el('rideAllowance');
  const fields=Array.from(budgetBox.querySelectorAll('[data-allow]'));
  function updateBudget() {
    const raw={};
    for (const f of fields) raw[f.dataset.allow]=f.validity.badInput?'?':f.value;
    el('rideAllowanceResult').textContent=allowance(budget(raw));
  }
  budgetBox.addEventListener('input',updateBudget);
  budgetBox.addEventListener('change',updateBudget);
  el('clearAllowance').addEventListener('click',()=>{
    for (const f of fields) f.value='';
    updateBudget();
    fields[0].focus();
  });
  updateBudget();
  budgetBox.hidden=false;
  const wrap=el('shuttleInputs');
  const controls=Array.from(wrap.querySelectorAll('[data-shuttle]'));
  function refresh(){
    const raw={};
    for (const field of controls) raw[field.dataset.shuttle]=field.validity.badInput ? '?' : field.value;
    el('fixedShuttle').hidden=raw.type!=='fixed';
    el('flowShuttle').hidden=raw.type!=='flow';
    el('shuttleResult').textContent=describe(plan(raw));
  }
  wrap.addEventListener('input',refresh);
  wrap.addEventListener('change',refresh);
  el('clearShuttle').addEventListener('click',()=>{
    for (const field of controls) field.value='';
    refresh();
  });
  refresh();
  wrap.hidden=false;
})();
