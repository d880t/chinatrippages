/* Compare two arrivals at the same gate, with tickets ready. Beijing local time. */
(() => {
  'use strict';
  const stamps=['early','later','gate','first'];
  const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  function compare(input) {
    const v={};
    for (const key of [...stamps,'approach','ride']) {
      const raw=input[key];
      if (raw==='' || raw===undefined) return {state:'missing'};
      if (typeof raw!=='string') return {state:'invalid'};
      if (stamps.includes(key)) {
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw)) return {state:'invalid'};
        v[key]=Number(raw.slice(0,2))*60+Number(raw.slice(3));
      } else {
        if (!/^\d{1,4}$/.test(raw) || +raw>=1440 || +raw<(key==='ride'?1:0)) return {state:'invalid'};
        v[key]=Number(raw);
      }
    }
    if (v.early>=v.later) return {state:'order'};
    function trip(at) {
      const entry=Math.max(at,v.gate);
      const ready=entry+v.approach;
      const board=Math.max(ready,v.first);
      return {at,gateWait:entry-at,rideWait:board-ready,board,top:board+v.ride};
    }
    const a=trip(v.early),b=trip(v.later);
    if (b.top>=1440) return {state:'day'};
    return {state:'ok',a,b,lead:b.at-a.at,gain:b.top-a.top};
  }
  function describe(r) {
    if (r.state!=='ok') return [{
      missing:'Enter both arrival times, both opening times and the two durations. Leave unknowns blank.',
      invalid:'Check the times and use whole minutes. Allow at least one minute for the ride.',
      order:'Put the earlier gate arrival first.',
      day:'The calculation goes past midnight. Check the times and date.'
    }[r.state]];
    const result=r.gain===0 ? 'Both plans reach the upper station at '+clock(r.a.top)+'.' :
      'Arriving '+r.lead+' min earlier at the gate gets you to the upper station '+r.gain+' min earlier.';
    const line=t=>clock(t.at)+' at the gate. Wait for opening — gate '+t.gateWait+' min, lift '+t.rideWait+
      ' min. Board at '+clock(t.board)+', reach the upper station at '+clock(t.top)+'.';
    return [result,line(r.a),line(r.b),'These times assume continuous service after opening and no extra queues. Check your ticket slot and the lift before you leave.'];
  }
  function mount(doc) {
    const byId=id=>doc.getElementById(id);
    const box=byId('firstRide');
    const fields=Array.from(box.querySelectorAll('[data-morning]'));
    const sample={early:'07:40',later:'08:10',gate:'08:00',first:'08:30',approach:'15',ride:'15'};
    const demo=byId('morningDemo');
    const practice=byId('morningPractice');
    function render() {
      const values={};
      for (const f of fields) values[f.dataset.morning]=f.validity.valid?f.value:'?';
      demo.disabled=Object.values(values).some(v=>v!=='');
      const lines=describe(compare(values));
      byId('morningResult').replaceChildren(...lines.map((s,i)=>{
        const p=doc.createElement(i?'p':'strong');
        p.textContent=s;
        return p;
      }));
    }
    function set(useDemo) {
      for (const f of fields) f.value=useDemo?sample[f.dataset.morning]:'';
      practice.hidden=!useDemo;
      render();
      fields[0].focus();
    }
    demo.addEventListener('click',()=>{if (!demo.disabled) set(true);});
    byId('morningClear').addEventListener('click',()=>set(false));
    box.addEventListener('input',render);
    box.addEventListener('change',render);
    render();
    box.hidden=false;
  }
  if (typeof module!=='undefined') module.exports={compare,describe,mount};
  if (typeof document!=='undefined') mount(document);
})();
