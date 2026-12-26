/* Reader-entered option checks and a separate comparison of dated group prices. */
(() => {
'use strict';
const items = {
  city: 'Round trip from your Beijing pickup point',
  entry: 'Admission to Mutianyu',
  up: 'Enclosed cable car up',
  down: 'Toboggan down',
  shuttle: 'Park shuttle, both ways'
};
const roles = {
  unknown:'Not confirmed', listed:'Guide listed only', none:'No English guide',
  live:'Live English talk, location unknown', briefing:'Briefing only', wall:'On the wall'
};
const matches = {unknown:'Still checking',yes:'Yes, details agree',conflict:'Details conflict'};
const needs = {extra:'Can pay extra',included:'Must be included',skip:'Leave out'};
const coverage = {unknown:'Not confirmed',included:'Included',excluded:'Not included, availability unknown',extra:'Available separately',no:'Unavailable'};
const goal = {live:'Live talk in English',wall:'English talk on the wall',skip:'Skip this check'};
const fields = Object.keys(items);
const valid=(dict,key)=>typeof key==='string' && Object.prototype.hasOwnProperty.call(dict,key);
const empty = () => Object.fromEntries(['checked','role',...fields].map(k=>[k,'unknown']));
const defaults = () => ({goal:'live',city:'included',entry:'included',up:'included',down:'included',shuttle:'extra'});
function assess(request,option){
  const failed=[],open=[],extras=[],skipped=[];
  if(!request || !option || !valid(goal,request.goal) || !valid(matches,option.checked) ||
    !valid(roles,option.role) || fields.some(k=>!valid(needs,request[k]) || !valid(coverage,option[k])))
    return {state:'invalid',message:'Reset this check and select a value from each list.'};
  if(request.goal==='skip' && fields.every(k=>request[k]==='skip'))
    return {state:'empty',message:'Choose at least one requirement.'};
  if(option.checked==='conflict')
    return {state:'conflict',message:'The details conflict. Ask for a single written breakdown before comparing. Clear this column when you change options.'};
  if(option.checked!=='yes')return {state:'pending',message:'Confirm one option for your date, group and pickup before using its details.'};
  if(request.goal!=='skip'){
    if(option.role==='listed' || option.role==='unknown')open.push(request.goal==='wall'?'live English commentary on the wall':'live English commentary and where it happens');
    if(option.role==='live' && request.goal==='wall')open.push('whether the English talk takes place on the wall');
    if(option.role==='none')failed.push('a live English guide');
    if(option.role==='briefing' && request.goal==='wall')failed.push('English commentary on the wall');
  }else skipped.push('guide');
  for(const k of fields){
    if(request[k]==='skip'){ skipped.push(items[k]);continue; }
    if(option[k]==='unknown')open.push(items[k]);
    if(option[k]==='no')failed.push(items[k]+' (unavailable)');
    if(option[k]==='excluded'){
      if(request[k]==='included')failed.push(items[k]+' (not included)');
      else open.push('whether you can buy this separately · '+items[k]);
    }
    if(option[k]==='extra'){
      extras.push(items[k]);
      if(request[k]==='included')failed.push(items[k]+' (not included)');
    }
  }
  const state=failed.length?'mismatch':open.length?'unconfirmed':'match';
  const lines=[];
  if(failed.length)lines.push('Doesn’t meet your requirements. '+failed.join(' · ')+'.');
  if(open.length)lines.push('Still to confirm. '+open.join(' · ')+'.');
  if(state==='match')lines.push('Meets the requirements you checked. Confirm the full price, timings, cancellation terms and ride status.');
  if(request.goal==='live' && option.role==='live')lines.push('Check where the English talk takes place before planning your walk.');
  if(request.goal==='live' && option.role==='briefing')lines.push('The English talk ends before the walk.');
  if(extras.length)lines.push('Price separately. '+extras.join(' · ')+'.');
  if(skipped.length)lines.push('Left out of this check. '+skipped.join(' · ')+'.');
  return {state,failed,open,extras,skipped,message:lines.join(' ')};
}
function mount(doc){
  const by=id=>doc.getElementById('scope-'+id);
  const controls={};
  function prompt(group,key,title,options){
    const label=doc.createElement('label');
    label.textContent=title;
    const control=doc.createElement('select');
    control.id='scope-'+group+'-'+key;
    for(const [id,text] of Object.entries(options)){
      const option=doc.createElement('option');
      option.value=id;option.textContent=text;
      control.appendChild(option);
    }
    label.appendChild(control);
    by(group).appendChild(label);
    controls[group][key]=control;
    control.addEventListener('change',()=>{
      if(key==='checked' && control.value!=='yes')clear(group,control.value);
      if(by('note').textContent)by('note').textContent='Editing the fictional example. Reset both columns before entering your own options.';
      render();
    });
  }
  for(const group of ['need','a','b']){
    controls[group]={};
    if(group==='need')prompt(group,'goal','What kind of commentary do you need?',goal);
    else {
      prompt(group,'checked','Same date, group and pickup as requested?',matches);
      prompt(group,'role','What is confirmed in English?',roles);
    }
    for(const key of fields)prompt(group,key,items[key],group==='need'?needs:coverage);
  }
  const read=group=>Object.fromEntries(Object.entries(controls[group]).map(([k,c])=>[k,c.value]));
  function write(group,data){
    for(const [k,c] of Object.entries(controls[group]))c.value=data[k];
  }
  function clear(group,checked='unknown'){write(group,{...empty(),checked});}
  function render(){
    for(const group of ['a','b']){
      const reply=assess(read('need'),read(group));
      by(group+'-answer').textContent='Option '+group.toUpperCase()+' · '+reply.message;
      for(const [k,c] of Object.entries(controls[group]))if(k!=='checked')c.disabled=controls[group].checked.value!=='yes';
    }
  }
  function reset(){
    write('need',defaults());clear('a');clear('b');
    by('note').textContent='';render();
  }
  for(const group of ['a','b'])by('clear-'+group).addEventListener('click',()=>{clear(group);render();controls[group].checked.focus();});
  by('reset').addEventListener('click',()=>{reset();controls.need.goal.focus();});
  by('example').addEventListener('click',()=>{
    reset();
    const basic={checked:'yes',role:'briefing',city:'included',entry:'included',shuttle:'included',up:'included',down:'included'};
    write('a',basic);write('b',{...basic,role:'wall',down:'extra'});
    by('note').textContent='Fictional example. A has a talk before the walk. B has a guide on the wall and charges separately for the slide. Try requiring commentary on the wall and allowing a separate slide ticket.';
    render();
  });
  reset();by('panel').hidden=false;
}
// Historical group totals in pence, kept separate from the blank comparison above.
const selectedPrices = {
  charter:[11108,11322], fast:[12828,12612], guide:[23729,25162]
};
const scopeNotes = {
  charter:'Shuttle station drop-off. Admission and mountain rides cost extra. Check the shuttle fare.',
  fast:'Parking near the entrance lets you skip the shuttle. Check admission and the lift queue separately.',
  guide:'The driver-guide comes onto the wall. Confirm your drop-off, admission and rides.'
};
function tripQuote(day,count,option){
  if (!['fri','sun'].includes(day) || !['1','2'].includes(count) || !valid(selectedPrices,option)) return null;
  const i=Number(count)-1;
  const total=selectedPrices[option][i], delta=total-selectedPrices.charter[i];
  const gbp=p=>'£'+(p/100).toFixed(2);
  const sum=gbp(total)+(i?' for two adults · '+gbp(total/2)+' each':' for one adult');
  const gap=delta?gbp(delta)+' above the car charter for the same party, before extras.':
    'The lowest displayed fare. Add the separate tickets before comparing totals.';
  const cutoff=day==='sun'?'Sunday departure. Free cancellation before 06:00 on 19 December, Beijing time.':
    'Friday departure. The selected fare was marked non-refundable.';
  return {total,delta,sum,gap,detail:scopeNotes[option],cutoff};
}
function quotePanel(doc){
  const node=s=>doc.getElementById('quote-'+s);
  const panel=node('check');
  if (!panel) return;
  const fields=['day','count','type'].map(node);
  function show(){
    const q=tripQuote(...fields.map(f=>f.value));
    for(const k of ['sum','gap','detail','cutoff'])
      node(k).textContent=q?q[k]:(k==='sum'?'Choose a listed date, party size and option.':'');
  }
  for(const field of fields)field.addEventListener('change',show);
  show();
  panel.hidden=false;
}
// Four-person prices displayed for 27 December 2026. Keep the seller's group totals in cents.
function familySnapshot(young,ride){
  if(!['0','1','2'].includes(young)||!['walk','cable','slide'].includes(ride))return null;
  const under=Number(young),older=2-under;
  const mu=[10000,7500,5000][under];
  const jtr=ride==='walk'?12260:20877;
  const money=cents=>'USD '+(cents/100).toFixed(2);
  const plan={
    walk:'Lunch is included on JTR. Both prices leave out lifts. Check that everyone can manage the climb.',
    cable:'JTR includes lunch and a return cable car ride. Ask MuBus for lunch and both cable car rides for all four.',
    slide:'JTR pairs a chairlift up with the slide down. Check who can ride and price a different way down before you commit. Ask MuBus about lunch and the same rides.'
  }[ride];
  const check=under===0?'Both children pay the adult fare on MuBus.':
    under===1?'Confirm a separate seat for the child under six on MuBus.':
    'Confirm separate seats for both children under six on MuBus.';
  return {mu,jtr,gap:jtr-mu,
    fare:'MuBus '+money(mu)+' · JTR '+money(jtr),
    party:'MuBus form entries in order — 2 adults, '+older+' aged 6 to 17, '+under+' under six. JTR counts all four.',
    comparison:'The gap is '+money(jtr-mu)+' before extras. '+plan,
    action:check+' Keep the full JTR amount in your budget until a refund is confirmed.'};
}
// Observed group quotes for one Sunday, not a tariff for other parties or dates.
function privateAge(age){
  if (typeof age!=='string' || !['4','5','6'].includes(age)) return null;
  const youngerCar=age==='6'?30:0;
  const youngerTour=age==='4'?20:30;
  const youngerGuide=age==='4'?30:40;
  const car=2*88+30+youngerCar;
  const tour=2*80+30+youngerTour;
  const guide=2*130+40+youngerGuide;
  const names=infant=>infant?'2 Adults, 1 Child, 1 Infant':'2 Adults, 2 Children';
  const lower=car<tour?'English-speaking driver':'Day tour without a guide';
  return {
    gap:lower+' showed USD '+Math.abs(car-tour)+' less for four.'+(age==='5'?' The zero fare at five needs confirmation.':''),
    car:'74275P2 · USD '+car+' for the hotel car. '+names(!youngerCar)+'. The younger child showed USD '+youngerCar+'.',
    tour:'74850P2 · USD '+tour+' without a guide. '+names(age==='4')+'. The younger child showed USD '+youngerTour+'.',
    guide:'With a guide the same party showed USD '+guide+' on 74850P2. That adds USD '+(guide-tour)+' for the group.',
    limit:'27 December only. Confirm the child seat and check shuttle coverage before comparing the final cost.'
  };
}
function agePanel(doc){
  const ageField=k=>doc.getElementById('age-'+k);
  if (!ageField('panel')) return;
  const draw=()=>{
    const result=privateAge(ageField('pick').value);
    for (const k of ['gap','car','tour','guide','limit'])
      ageField(k).textContent=result?result[k]:(k==='gap'?'Compare the same three options for four people.':'');
  };
  ageField('pick').addEventListener('change',draw);
  ageField('clear').addEventListener('click',()=>{ageField('pick').value='';draw();ageField('pick').focus();});
  draw();
  ageField('panel').hidden=false;
}
function familyPanel(doc){
  const field=k=>doc.getElementById('family-'+k);
  if(!field('check'))return;
  function show(){
    const result=familySnapshot(field('under').value,field('plan').value);
    for(const k of ['fare','party','comparison','action'])
      field(k).textContent=result?result[k]:(k==='fare'?'Choose both options to see the comparison.':'');
  }
  for(const k of ['under','plan'])field(k).addEventListener('change',show);
  field('reset').addEventListener('click',()=>{
    field('under').value='';
    field('plan').value='';
    show();
    field('under').focus();
  });
  show();
  field('check').hidden=false;
}
if(typeof module!=='undefined')module.exports={privateAge,agePanel,familySnapshot,familyPanel,items,needs,roles,coverage,defaults,empty,assess,mount,tripQuote,quotePanel};
if(typeof document!=='undefined'){mount(document);quotePanel(document);familyPanel(document);agePanel(document);}
})();
