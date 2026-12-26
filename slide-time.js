/* Count the minutes available between boarding and getting off. No assumed ride time. */
(function () {
  'use strict';
  function read(raw,clock) {
    if (typeof raw!=='string') return null;
    if (clock) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw)) return null;
      return Number(raw.slice(0,2))*60+Number(raw.slice(3));
    }
    return /^\d{1,4}$/.test(raw) && Number(raw)<1440 ? Number(raw) : null;
  }
  const stamp=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  function plan(fields) {
    const v={};
    for (const k of ['join','cutoff','meet','after','reserve','wait','longer']) {
      if ((k==='cutoff'||k==='longer') && (fields[k]===''||fields[k]===undefined)) continue;
      v[k]=read(fields[k],k==='join'||k==='cutoff'||k==='meet');
      if (v[k]===null) return {state:'missing'};
    }
    if (v.meet<=v.join) return {state:'day'};
    if (v.longer!==undefined && v.longer<=v.wait) return {state:'order'};
    if (v.cutoff!==undefined && v.join>v.cutoff) return {state:'closed',late:v.join-v.cutoff};
    const exit=v.meet-v.reserve-v.after;
    if (exit<0) return {state:'previous'};
    const waits=v.longer===undefined?[v.wait]:[v.wait,v.longer];
    return {state:'ready',exit,gate:v.cutoff===undefined?null:v.cutoff-v.join,
      scenarios:waits.map(wait=>({wait,board:v.join+wait,left:exit-v.join-wait}))};
  }
  function describe(p) {
    if (p.state==='closed') return 'That puts you at the line '+p.late+' min after the last time to join. Check another way down.';
    if (p.state==='missing') return 'Enter both times, the trip after the slide, your reserve and a wait. Use whole minutes. Leave unknowns blank.';
    if (p.state==='day') return 'Choose a deadline later than your arrival at the line, on the same day in Beijing.';
    if (p.state==='order') return 'Use a longer wait for the second estimate or leave it blank.';
    if (p.state==='previous') return 'The trip after the slide and your reserve would put the deadline on the previous day.';
    const lines=['Get off the slide by '+stamp(p.exit)+'.'];
    for (const s of p.scenarios) {
      const lead='Wait '+s.wait+' min. ';
      if (s.board>=1440) lines.push(lead+'Boarding would fall on the next day, past your deadline.');
      else if (s.left<0) lines.push(lead+'You’d board '+(-s.left)+' min after you need to be off the slide.');
      else if (s.left===0) lines.push(lead+'You’d board at '+stamp(s.board)+', leaving no time to ride.');
      else lines.push(lead+'Board at '+stamp(s.board)+' and you have at most '+s.left+' min for the ride itself.');
    }
    if (p.gate===null) lines.push('Check when staff stop admitting people to the line.');
    if (p.gate===0) lines.push('You’d reach the line exactly at the cutoff. Confirm staff will admit you.');
    if (p.scenarios.every(s=>s.left<=0)) lines.push('Check another way down.');
    else lines.push('Ask staff how long the ride is taking today before you commit.');
    return lines.join('\n');
  }
  const liftExample=Object.freeze({join:'13:50',cutoff:'',estimate:'20',meet:'14:30',after:'10',reserve:'5'});
  function lift(fields) {
    // The estimate ends at one of two events. In the second case it already includes the wait.
    const p=plan({...fields,wait:fields.estimate,longer:''});
    if (p.state==='missing') return {deadline:'Enter the time you’ll join, the estimate, meeting time, walk and reserve. Use whole minutes.'};
    if (p.state==='previous') return {deadline:'The walk and reserve put the deadline on the previous day. Check your times.'};
    if (p.state!=='ready') return {deadline:describe(p)};
    const {board:end,left,wait}=p.scenarios[0];
    if (end>=1440) return {deadline:'The estimate ends on the next day, past your meeting time. Check another way down.'};
    const gate=p.gate===null?' Confirm the last time to join.':p.gate===0?' You would join at the cutoff. Check with staff.':'';
    const deadline='Get off by '+stamp(p.exit)+', allowing for your walk and reserve.'+gate;
    const board='Board at '+stamp(end)+'. '+(left>0 ?
      'You have at most '+left+' min to ride and get off. Check with staff.' :
      left===0?'No time left to ride.':'That’s already '+(-left)+' min past your deadline to get off.');
    const off=wait===0?'A zero-minute estimate can only describe the wait. Check the ride time.' :
      'Get off at '+stamp(end)+'. '+(left>0 ? 'You’re '+left+' min early. The wait is included.' :
      left===0?'Right on the deadline. The wait is included.':'You’re '+(-left)+' min past the deadline to get off.');
    return {deadline,board,off};
  }
  function mountLift(el) {
    const box=el('liftBudget');
    const inputs=Array.from(box.querySelectorAll('[data-lift]'));
    function update() {
      const fields={};
      for (const f of inputs) fields[f.dataset.lift]=f.validity.valid?f.value:null;
      const r=lift(fields);
      el('liftDeadline').textContent=r.deadline;
      el('liftBoard').textContent=r.board||'';
      el('liftOff').textContent=r.off||'';
      el('liftOptions').hidden=!r.board;
    }
    function fill(values) {
      for (const f of inputs) f.value=values[f.dataset.lift]||'';
      update();
    }
    box.addEventListener('input',update);
    box.addEventListener('change',update);
    el('tryLift').addEventListener('click',()=>fill(liftExample));
    el('clearLift').addEventListener('click',()=>{fill({});inputs[0].focus();});
    update();
    box.hidden=false;
  }
  if (typeof module!=='undefined') module.exports={plan,describe,lift,liftExample,mountLift};
  if (typeof document==='undefined') return;
  const el=id=>document.getElementById(id);
  const box=el('slideBudget');
  const inputs=Array.from(box.querySelectorAll('[data-descent]'));
  function update() {
    const fields={};
    for (const f of inputs) fields[f.dataset.descent]=f.validity.valid?f.value:null;
    el('slideBudgetResult').textContent=describe(plan(fields));
  }
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  el('clearSlideBudget').addEventListener('click',()=>{
    for (const f of inputs) f.value='';
    update();
    inputs[0].focus();
  });
  update();
  box.hidden=false;
  if (el('liftBudget')) mountLift(el);
})();
