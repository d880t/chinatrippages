'use strict';
// All quotes are for the whole party. Use integer fen for the strict ceiling.
(() => {
  const money = ['limit','outward','returning','extras','round','fees','rate'];
  const minutes = ['wait','included','block'];
  const fields = [...money,...minutes];
  function read(raw, asMoney) {
    if (raw === '' || raw === undefined) return undefined;
    if (typeof raw !== 'string') return NaN;
    if (!asMoney) return /^\d+$/.test(raw) && Number(raw)<1440 ? Number(raw) : NaN;
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw);
    if (!match) return NaN;
    const n = Number(match[1])*100 + Number((match[2]||'').padEnd(2,'0'));
    return Number.isSafeInteger(n) && n<=1000000000 ? n : NaN;
  }
  function plan(raw) {
    const v = Object.fromEntries(fields.map(k => [k,read(raw[k],money.includes(k))]));
    const blocks = raw.policy==='blocks';
    const keys = blocks ? fields : money.slice(0,-1);
    if (!['ask','fixed','blocks'].includes(raw.policy) || keys.some(k=>Number.isNaN(v[k])) ||
        v.limit===0 || (blocks && (v.block===0 || v.rate===0))) return {error:true};
    const ready = (...names) => names.every(k=>v[k]!==undefined);
    const result = {};
    if (ready('outward','extras')) {
      const fixed = v.outward+v.extras;
      if (ready('limit')) result.cap = v.limit-fixed-1;
      if (ready('returning')) result.separate = fixed+v.returning;
    }
    if (raw.policy==='fixed') result.waiting=0;
    if (blocks && ready('wait','included','block','rate')) {
      result.units=Math.ceil(Math.max(0,v.wait-v.included)/v.block);
      result.waiting=result.units*v.rate;
    }
    if (ready('round','fees') && result.waiting!==undefined) result.car=v.round+v.fees+result.waiting;
    if (v.limit!==undefined) {
      if (result.car!==undefined) result.carGap=v.limit-result.car;
      if (result.separate!==undefined) result.separateGap=v.limit-result.separate;
    }
    if (raw.scope==='same') {
      if (result.car!==undefined && ready('outward','extras')) {
        // A missing return quote still allows a break-even calculation.
        result.equalAt=result.car-v.outward-v.extras;
        if (result.cap!==undefined) result.bothCap=Math.min(result.cap,result.equalAt-1);
        if (result.separate!==undefined) result.diff=result.separate-result.car;
      }
      if (blocks && result.separate!==undefined && ready('round','fees','included','block','rate')) {
        // The last included minute is free. Starting even one further minute
        // incurs the entire next block. Equal totals are allowed here.
        const room=result.separate-v.round-v.fees;
        result.waitThrough=room<0 ? -1 : Math.min(1439,v.included+Math.floor(room/v.rate)*v.block);
      }
    }
    return result;
  }
  function describe(raw) {
    const r=plan(raw);
    const yuan=n=>'¥'+Math.floor(n/100)+'.'+String(n%100).padStart(2,'0');
    const gap=n=>n===undefined?'':n===0?' Exactly at the limit, so it misses your target.':
      ' '+yuan(Math.abs(n))+(n>0?' below the limit.':' over the limit.');
    if(r.error) return ['Check the figures. Use at most two decimal places for yuan and whole minutes under 1,440. The limit, block length and block price must be positive.','','','','',''];
    const cap=r.cap===undefined?'Enter a limit, the outward quote and all extras to see the return fare ceiling.':
      r.cap<0?'Even a zero return fare would reach or exceed the limit.':
      'Maximum return fare to stay below your limit · '+yuan(r.cap)+'. Confirm an actual quote before leaving.';
    const separate=r.separate===undefined?'Two rides · total pending. Check the return fare and extras.':
      'Two rides · '+yuan(r.separate)+'.'+gap(r.separateGap);
    const blocks=r.units===undefined?'':r.units+' billed '+(r.units===1?'block':'blocks')+' · '+yuan(r.waiting)+' extra. ';
    const car=blocks+(r.car!==undefined?'One car · '+yuan(r.car)+'.'+gap(r.carGap):
      r.waiting===undefined?'One car · check the waiting terms.':'One car · add the round trip and extras.');
    const diff=r.diff===undefined?(raw.scope==='same'?'Complete both totals to compare the actual quotes.':'Check that both options cover the same trip before comparing.'):
      r.diff===0?'The totals are equal.':(r.diff>0?'One car costs ':'Two rides cost ')+yuan(Math.abs(r.diff))+' less for the group.';
    const balance=r.equalAt===undefined?'':r.equalAt<0?'Even with a free ride back, two rides would cost more.':
      'The totals match at a return fare of '+yuan(r.equalAt)+'. '+
      (r.equalAt===0?'Any positive return fare makes the waiting car cheaper.':
        r.bothCap===undefined?'Below that fare, two rides cost less.':
        r.bothCap<0?'No return fare meets both targets.':
        'To spend less than both the waiting car and your budget, pay at most '+yuan(r.bothCap)+' for the ride back.');
    const wait=r.waitThrough===undefined?'':r.waitThrough<0?'The car already costs more before any extra waiting charges.':
      r.waitThrough===1439?'The car costs no more than two rides throughout the range checked (0 to 1,439 minutes of waiting).':
      'The car costs no more than two rides for a total wait of up to '+r.waitThrough+(r.waitThrough===1?' minute.':' minutes.')+
      ' At '+(r.waitThrough+1)+(r.waitThrough===0?' minute':' minutes')+' it costs more. Check how long the driver can stay.';
    return [cap,separate,car,diff,balance,wait];
  }
  if(typeof module!=='undefined' && module.exports && typeof document==='undefined'){
    module.exports={plan,describe};return;
  }
  const el=id=>document.getElementById(id);
  const panel=el('rideBudget'), policy=el('budgetPolicy'), scope=el('budgetScope');
  const input=k=>document.getElementById('fare-'+k);
  const lines=[el('fareCap'),el('fareTwo'),el('fareOne'),el('fareDifference'),el('fareBalance'),el('fareWait')];
  function reset(keys){for(const k of keys) input(k).value='';}
  function render(){
    el('waitBlocks').hidden=policy.value!=='blocks';
    const raw={policy:policy.value,scope:scope.value};
    for(const k of fields)raw[k]=input(k).validity.valid?input(k).value:null;
    describe(raw).forEach((value,i)=>{lines[i].textContent=value;});
  }
  policy.addEventListener('change',()=>{reset([...minutes,'rate']);render();});
  scope.addEventListener('change',render);
  for(const k of fields) input(k).addEventListener('input',render);
  el('fareClear').addEventListener('click',()=>{
    reset(fields);policy.value='ask';scope.value='ask';render();input('limit').focus();
  });
  render();
  panel.hidden=false;
})();
