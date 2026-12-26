// Keep the four directions separate. Only a confirmed zero or an included fare costs nothing.
(() => {
  'use strict';
  const legs = ['916 Express out','H24 out','H24 back','916 Express back'];
  const money = fen => '¥' + Math.floor(fen / 100) + '.' + String(fen % 100).padStart(2,'0');
  function cents(s) {
    if (typeof s !== 'string' || !/^(?:\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.test(s.trim())) return null;
    const [whole,part=''] = s.trim().split('.');
    const amount = Number(whole) * 100 + Number(part.padEnd(2,'0'));
    return amount > 0 ? amount : null;
  }
  function calculate(people,rows) {
    const fail = summary => ({status:'incomplete',summary,details:[]});
    if (typeof people !== 'string' || !/^[1-9]\d?$/.test(people.trim()))
      return fail('Enter a party size from 1 to 99.');
    if (!Array.isArray(rows) || rows.length !== 4) return fail('Check all four rides.');
    let total=0, paid=false;
    const unknown=[], details=[];
    for (const [i,leg] of legs.entries()) {
      const {kind,cost} = rows[i] || {};
      let label;
      if (kind==='each' || kind==='party') {
        const amount=cents(cost);
        if (amount===null) return fail('Check the '+leg+' fare. Use a positive amount in yuan with up to two decimal places.');
        const value=kind==='each' ? amount*Number(people) : amount;
        total+=value;
        paid=true;
        label=(kind==='each' ? money(amount)+' × '+Number(people)+' = ' : '')+money(value);
      } else if (kind==='included') {
        if (!paid) return fail('For '+leg+', first enter the earlier fare that covers this ride.');
        label='Included above';
      } else if (kind==='free') label='Free';
      else if (kind==='unknown') {
        unknown.push(leg);
        label='Still to check';
      } else return fail('Choose a fare basis for '+leg+'.');
      details.push(leg+' · '+label);
    }
    if (unknown.length) {
      const known=paid ? 'Fares entered so far add up to '+money(total)+'. ' : '';
      return {status:'pending',details,summary:known+'No round-trip total yet. Check '+unknown.join(', ')+'.'};
    }
    return {status:'complete',details,total,summary:'Four rides for '+Number(people)+
      (Number(people)===1?' person':' people')+' · '+money(total)+' in all.'};
  }
  if (typeof document==='undefined') {
    if (typeof module!=='undefined') module.exports={calculate,cents,money};
    return;
  }
  const el=id=>document.getElementById('fare-'+id);
  const controls=legs.map((_,i)=>({kind:el('kind'+(i+1)),cost:el('cost'+(i+1)),wrap:el('wrap'+(i+1))}));
  function update() {
    const rows=controls.map(({kind,cost,wrap})=>{
      wrap.hidden=kind.value!=='each' && kind.value!=='party';
      cost.disabled=wrap.hidden;
      return {kind:kind.value,cost:cost.value};
    });
    const result=calculate(el('people').value,rows);
    el('summary').textContent=result.summary;
    el('legs').textContent=result.details.join('\n');
    el('legs').hidden=!result.details.length;
  }
  for (const {kind,cost} of controls) {
    kind.addEventListener('change',()=>{cost.value='';update();});
    cost.addEventListener('input',update);
  }
  el('people').addEventListener('input',()=>{
    for (const {kind,cost} of controls) if (kind.value==='party') cost.value='';
    update();
  });
  el('clear').addEventListener('click',()=>{
    for (const {kind,cost} of controls) {kind.value='unknown';cost.value='';}
    el('people').value='';
    update();
    el('people').focus();
  });
  el('plan').hidden=false;
  update();
})();
