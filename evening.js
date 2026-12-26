'use strict';
(() => {
  const sample={arrive:'18:30',leave:'20:00',on:'19:00',off:'20:00',walk:'15',line:'19:40',transfer:'35',pickup:'20:05'};
  const stamp=n=>[Math.floor(n/60),n%60].map(t=>String(t).padStart(2,'0')).join(':');
  const span=n=>n+(n===1?' minute':' minutes');
  const readTime=s=>typeof s==='string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)
    ? Number(s.slice(0,2))*60+Number(s.slice(3)) : NaN;
  function calculate(input){
    const values={};
    for(const key of ['arrive','leave','line','pickup']){
      values[key]=readTime(input[key]);
      if(!Number.isInteger(values[key]))return {error:'Enter your arrival and departure limits, the queue deadline and your pickup time for the same day.'};
    }
    for(const key of ['walk','transfer']){
      const raw=input[key];
      if(typeof raw!=='string'||!/^\d{1,4}$/.test(raw)||Number(raw)<1||Number(raw)>1439)
        return {error:'Allow at least one whole minute for each part of the journey back. Include waiting and a margin for delays.'};
      values[key]=Number(raw);
    }
    const {arrive,leave,line,pickup,walk,transfer}=values;
    const atLine=Math.min(line,pickup-transfer);
    const limits=[['the time to leave this spot',leave],['last admission to the queue',line-walk],['your pickup',pickup-transfer-walk]];
    const latest=Math.min(...limits.map(([,t])=>t));
    const reasons=limits.filter(([,t])=>t===latest).map(([name])=>name);
    const stay=latest-arrive;
    const base={arrive,atLine,latest,reasons,stay};
    if(stay<=0)return base;
    if([input.on,input.off].every(s=>s===''||s===undefined))return base;
    const on=readTime(input.on),off=readTime(input.off);
    if(!Number.isInteger(on)||!Number.isInteger(off)||off<=on)
      return {...base,warning:'For the lights, enter both times on the same day, with the end after the start. Otherwise leave both blank.'};
    const start=Math.max(arrive,on),end=Math.min(latest,off);
    return {...base,on,off,start,end,lit:Math.max(0,end-start)};
  }

  function describe(r){
    if(r.error)return [r.error];
    const limits='The limit comes from '+r.reasons.join(' and ')+'.';
    if(r.stay<0)return ['Your plan falls short by '+span(-r.stay)+' even without a stop.',limits,'Check a different return plan before going up.'];
    if(!r.stay)return ['No time to stop. You’d have to leave as soon as you arrive at '+stamp(r.arrive)+'.',limits];
    const line='You have up to '+span(r.stay)+' at this spot. Leave by '+stamp(r.latest)+' and join the line by '+stamp(r.atLine)+'.';
    if(r.warning)return [line,limits,r.warning];
    if(r.lit===undefined)return [line,limits,'Lighting times unknown. Check which part of the wall will be lit.'];
    if(!r.lit){
      const gap=r.on>=r.latest?r.on-r.latest:r.arrive-r.off;
      const why=r.on>=r.latest
        ?(gap?'The lights start '+span(gap)+' after you must leave.':'The lights start just as you must leave.')
        :(gap?'The lights go off '+span(gap)+' before you arrive.':'The lights go off just as you arrive.');
      return ['No time under the lights. '+why,line,limits];
    }
    return ['Up to '+span(r.lit)+' under the lights, from '+stamp(r.start)+' to '+stamp(r.end)+'.',line,limits];
  }

  function mount(doc){
    const el=id=>doc.getElementById(id);
    const panel=el('eveningPlan');
    const fields=Array.from(panel.querySelectorAll('[data-evening]'));
    const demo=el('eveningDemo');
    function refresh(){
      const plan=Object.fromEntries(fields.map(f=>[f.dataset.evening,f.validity.valid?f.value:'?']));
      demo.disabled=Object.values(plan).some(v=>v!=='');
      const lines=describe(calculate(plan));
      el('eveningResult').replaceChildren(...lines.map((s,i)=>{
        const node=doc.createElement(i?'p':'strong');
        node.textContent=s;
        return node;
      }));
    }
    function set(practice){
      for(const f of fields)f.value=practice?sample[f.dataset.evening]:'';
      el('eveningPractice').hidden=!practice;
      refresh();
      fields[0].focus();
    }
    demo.addEventListener('click',()=>{if(!demo.disabled)set(true);});
    el('eveningClear').addEventListener('click',()=>set(false));
    panel.addEventListener('input',refresh);
    panel.addEventListener('change',refresh);
    refresh();
    panel.hidden=false;
  }
  if(typeof module!=='undefined')module.exports={sample,calculate,describe,mount};
  if(typeof document!=='undefined')mount(document);
})();
