'use strict';
(() => {
  const common = ['ride','gate','toGate','reserve'];
  const counter = ['walk','open','limit','service'];
  const labels = {
    start:'planned departure', ride:'time to the drop-off', gate:'last entry',
    toGate:'time to get through the gate', reserve:'extra time to keep in hand',
    open:'counter opening time', limit:'counter cutoff', service:'queue and service time',
    wall:'time from the gate to the wall', walk:'time from drop-off to the counter'
  };
  const clock = n => [Math.floor(n/60),n%60].map(p=>String(p).padStart(2,'0')).join(':');
  function read(k,raw) {
    if (typeof raw!=='string') return null;
    if (['start','gate','open','limit'].includes(k)) {
      if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(raw)) return null;
      return +raw.slice(0,2)*60 + +raw.slice(3);
    }
    return /^[0-9]{1,4}$/.test(raw) && +raw<1440 ? +raw : null;
  }
  function calculate(x) {
    if (!['buy','exchange','direct'].includes(x.mode)) return {state:'mode'};
    const desk = x.mode!=='direct';
    if (desk && !['finish','join'].includes(x.rule)) return {state:'rule'};
    const v={};
    for (const k of [...common,...(desk?counter:[]),'start','wall']) {
      if (['start','wall'].includes(k) && (x[k]==='' || x[k]===undefined)) continue;
      v[k]=read(k,x[k]);
      if (v[k]===null) return {state:'missing',key:k};
    }
    if (desk && v.limit<v.open) return {state:'order'};
    // Compute the latest minute for starting at the counter, or leaving the drop-off.
    // One reserve protects both deadlines, including a wait for the desk to open.
    const lastGate=v.gate-v.toGate-(desk?v.service:0);
    const lastDesk=desk?v.limit-(x.rule==='finish'?v.service:0):Infinity;
    const last=Math.min(lastGate,lastDesk)-v.reserve;
    const binds=lastDesk===lastGate?'both':lastDesk<lastGate?'counter':'gate';
    if (desk && v.open>last) return {state:'closed',binds};
    const latest=last-v.ride-(desk?v.walk:0);
    if (latest<0) return {state:'day'};
    const at = v.start===undefined?latest:v.start;
    const drop=at+v.ride;
    const join=desk?Math.max(v.open,drop+v.walk):undefined;
    const done=desk?join+v.service:undefined;
    const through=(desk?done:drop)+v.toGate;
    if (through>=1440) return {state:'overnight',latest};
    const wall=v.wall===undefined?undefined:through+v.wall;
    const gateMargin=v.gate-through;
    const deskMargin=desk?v.limit-(x.rule==='finish'?done:join):undefined;
    const spare=Math.min(gateMargin,desk?deskMargin:Infinity);
    const state=spare<0?'miss':spare<v.reserve?'short':'fits';
    return {state,latest,binds,drop,join,done,through,wall,gateMargin,deskMargin,
      start:at,custom:v.start!==undefined,desk,rule:desk?x.rule:undefined,reserve:v.reserve};
  }
  function describe(r) {
    const messages={
      mode:'Check whether you need to buy a ticket, exchange a voucher or go straight to the gate.',
      rule:'Ask whether the cutoff is for joining the line or finishing at the counter.',
      order:'The cutoff precedes opening. Check the counter, date and times.',
      closed:'Even at opening, the counter and gate times leave too little room. Check the service times and reserve.',
      day:'This would require a departure on the previous day. Use one local day only.',
      missing:'Complete or correct the '+labels[r.key]+'.'
    };
    if (messages[r.state]) return [messages[r.state]];
    const latest='Leave by '+clock(r.latest);
    if (r.state==='overnight') return [latest+' for same-day entry. Your proposed trip extends past midnight.'];
    const binding={both:'Both deadlines matter equally.',gate:'Last entry sets the limit.',counter:'The counter sets the limit.'};
    const margin=(n,label)=>n===0?'Exactly at '+label+'.':Math.abs(n)+' min '+(n>0?'before ':'past ')+label+'.';
    const lines=[latest+' with '+r.reserve+' min in hand. '+binding[r.binds]];
    lines.push((r.custom?'Your plan':'At that departure')+' · Leave at '+clock(r.start)+' and reach the drop-off at '+clock(r.drop)+'.');
    if (r.desk) lines.push('Join at '+clock(r.join)+' and finish at '+clock(r.done)+'. '+
      margin(r.deskMargin,r.rule==='finish'?'the transaction cutoff':'the queue cutoff'));
    lines.push('Gate check at '+clock(r.through)+'. '+margin(r.gateMargin,'last entry'));
    if (r.state==='miss') lines.push('This plan misses a deadline. Check an earlier departure before booking.');
    else if (r.state==='short') lines.push('This leaves less than your chosen reserve. Allow more time.');
    else if (r.wall!==undefined) lines.push(r.wall>=1440?'The wall estimate crosses midnight. Check the day again.':
      'Estimated arrival on the wall at '+clock(r.wall)+'. Check the last ride up and your return separately.');
    return lines;
  }
  const example={mode:'buy',rule:'finish',ride:'60',start:'15:00',walk:'10',open:'09:00',
    limit:'16:30',service:'20',gate:'16:40',toGate:'15',reserve:'5',wall:''};
  if (typeof module!=='undefined' && module.exports) module.exports={calculate,describe,example};
  if (typeof document==='undefined') return;
  const el=id=>document.getElementById(id);
  const panel=el('entryTool');
  const inputs=Array.from(panel.querySelectorAll('[data-entry]'));
  const field=Object.fromEntries(inputs.map(n=>[n.dataset.entry,n]));
  const desk=el('entryDesk'), demo=el('entryDemo'), results=el('entryAnswer');
  let exampleActive=false;
  let previous=field.mode.value;
  function render() {
    const mode=field.mode.value;
    if (previous!==mode) {
      // A different transaction may mean a different counter and a different route.
      for (const k of ['rule',...counter,'toGate']) field[k].value='';
      previous=mode;
    }
    desk.hidden=!['buy','exchange'].includes(mode);
    for (const k of ['rule',...counter]) field[k].disabled=desk.hidden;
    el('entryFrom').textContent=mode==='direct'?'Drop-off to completed gate check (min)':'Counter to completed gate check (min)';
    el('entrySteps').hidden=!mode;
    const data={};
    for (const n of inputs) if (!n.disabled) data[n.dataset.entry]=n.validity && !n.validity.valid?'invalid':n.value;
    demo.disabled=inputs.some(n=>n.value || (n.validity && !n.validity.valid));
    el('entryExample').hidden=!exampleActive;
    const lines=describe(calculate(data));
    results.replaceChildren(...lines.map((s,i)=>{
      const p=document.createElement(i?'p':'strong');
      p.textContent=s;
      return p;
    }));
  }
  function set(values) {
    for (const n of inputs) n.value=values[n.dataset.entry] || '';
    previous=field.mode.value;
    render();
  }
  demo.addEventListener('click',()=>{
    if (demo.disabled) return;
    exampleActive=true;
    set(example);
    field.start.focus();
  });
  el('entryClear').addEventListener('click',()=>{
    exampleActive=false;
    set({});
    field.mode.focus();
  });
  for (const n of inputs) {
    n.addEventListener('input',render);
    n.addEventListener('change',render);
  }
  window.addEventListener('pageshow',render);
  panel.hidden=false;
  render();
})();
