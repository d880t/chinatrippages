'use strict';
// One visit day. The guided segment and the walk back from its end are distinct.
(() => {
  const roles = {
    unknown: 'Ask who walks with you on the wall, in which language, and for how long. Check the exact option you selected.',
    driver: 'A driver is listed. If you want a guided walk, ask who joins you on the wall and what that costs.',
    listed: 'Ask whether the guide comes up onto the wall with you. Check the language and the first and last towers you’ll visit together.',
    bus: 'The commentary ends on the bus. This option won’t cover a guided walk on the wall as described.',
    language: 'Confirm the language of the walk and whether an interpreter costs extra.',
    wall: 'Use the times for the guided walk itself.'
  };
  const clock = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const span = n => n+(n===1?' minute':' minutes');
  const valid = n => Number.isInteger(n) && n>=0 && n<1440;
  function plan(v) {
    if(!Object.hasOwn(roles,v.role))return {state:'role',message:roles.unknown};
    if(v.role!=='wall')return {state:'role',message:roles[v.role]};
    if(v.permission!=='yes')return {state:'permission',message:v.permission==='no'?
      'The group stays together. Ask about a longer scheduled stop or look for an option with independent time.':
      'Ask whether you can leave the group, where to meet again and when to be there. Don’t count this as free time yet.'};
    const {start,end,back,down,meet,close,want}=v;
    const required=[start,end,back,down,meet];
    if(required.includes(undefined))return {state:'incomplete',message:'Fill in the walk, return and pickup details. Leave an unknown time blank.'};
    if(!required.every(valid) || down===0 || (close!==undefined && !valid(close)) || (want!==undefined && !valid(want)))
      return {state:'invalid',message:'Check the times and whole minutes. The descent to pickup takes at least one minute.'};
    if(end<=start)return {state:'invalid',message:'The guided walk must end after it starts on the same day.'};
    const latest=meet-down;
    const deadline=close===undefined ? latest : Math.min(latest,close);
    const bound=close===undefined?'pickup only':close===latest?'both limits':close<latest?'last admission to the line':'pickup';
    const guided=end-start;
    const free=deadline-back-end;
    const qualifier=close===undefined?' The last time to join is unknown. Treat this as an upper limit.':'';
    const intro='Guided walk · '+span(guided)+'. ';
    if(free<0){
      const message=intro+'Even going straight to the line, you’re '+span(-free)+' short. Check an earlier finish or a different descent.'+qualifier;
      return {state:'short',guided,free,deadline,bound,message};
    }
    const finish=deadline-back;
    let message=intro+(free===0?'Go straight to the downhill line.':'Up to '+span(free)+' for your own walk, including the return to the guide’s finishing point.');
    const route='Leave that point by '+clock(finish)+'. Join the downhill line by '+clock(deadline)+' ('+bound+').'+qualifier;
    let request='';
    if(want!==undefined){
      request=want>free?'Your plan is '+span(want-free)+' over the limit.':
        want===free?'That uses all the time available.':span(free-want)+' left after your own walk.';
    }
    return {state:'calculated',guided,free,deadline,finish,bound,message,route,request};
  }
  if(typeof module!=='undefined' && module.exports && typeof document==='undefined'){
    module.exports={plan};return;
  }
  const el = name=>document.getElementById(name);
  const root=el('guideCheck');
  const role=el('guideRole');
  const permission=el('guidePermission');
  const fields=['start','end','back','down','meet','close','want'];
  const node=key=>el('guided-'+key);
  function clearTimes(){fields.forEach(k=>{node(k).value='';});}
  function render(){
    const v={role:role.value,permission:permission.value};
    for(const key of fields){
      const entry=node(key);
      v[key]=!entry.validity.valid?NaN:entry.value===''?undefined:
        entry.type==='time'?entry.valueAsNumber/60000:entry.valueAsNumber;
    }
    const result=plan(v);
    el('guidedTimes').hidden=v.role!=='wall';
    el('guidedSchedule').hidden=v.role!=='wall'||v.permission!=='yes';
    el('guideHint').textContent=v.role==='wall'?roles.wall:'';
    el('guidedMain').textContent=result.message;
    el('guidedRoute').textContent=result.route||'';
    el('guidedRequest').textContent=result.request||'';
  }
  role.addEventListener('change',()=>{permission.value='ask';clearTimes();render();});
  permission.addEventListener('change',()=>{clearTimes();render();});
  for(const k of fields){
    node(k).addEventListener('input',render);
    node(k).addEventListener('change',render);
  }
  el('guidedClear').addEventListener('click',()=>{
    role.value='unknown';permission.value='ask';clearTimes();render();role.focus();
  });
  render();
  root.hidden=false;
})();
