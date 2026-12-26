'use strict';
// One meal service and one or two possible breaks. All values are Beijing minutes.
(() => {
  const clock=n=>Number.isInteger(n)&&n>=0&&n<1440;
  const at=n=>[Math.floor(n/60),n%60].map(k=>String(k).padStart(2,'0')).join(':');
  const duration=n=>n+(n===1?' minute':' minutes');
  const bad=message=>({ok:false,message});
  const read=(raw,span)=>typeof raw!=='string'?NaN:span?
    (/^\d{1,4}$/.test(raw)&&clock(Number(raw))?Number(raw):NaN):
    (/^([01]\d|2[0-3]):[0-5]\d$/.test(raw)?60*Number(raw.slice(0,2))+Number(raw.slice(3)):NaN);
  function plan(v){
    if(![v.open,v.admit,v.counter,v.seat].every(clock))
      return bad('Enter all four restaurant times for the same service and date.');
    if(v.admit<v.open||v.counter<v.admit||v.seat<v.admit)
      return bad('Check the order of the hours. Last admission must fall between opening and both closing times.');
    if(![v.wait,v.serve,v.eat].every(clock)||!v.serve||!v.eat)
      return bad('Enter whole minutes for the wait, collecting food and eating. Allow at least one minute each to collect food and eat.');
    if(typeof v.compare!=='boolean')return bad('Choose whether to compare a second break.');
    const breaks=[[v.arrive,v.leave]];
    if(v.compare)breaks.push([v.next,v.end]);
    if(breaks.some(([a,b])=>!clock(a)||!clock(b)||a>=b))
      return bad('For each break enter an arrival and a later leave-by time on the same day.');
    function check([arrive,leave]){
      const start=Math.max(arrive,v.open);
      const enter=start+v.wait;
      const plate=enter+v.serve;
      const finish=plate+v.eat;
      const out=Math.min(v.seat,leave);
      const limits=[
        ['last admission',v.admit-enter],['food being cleared',v.counter-plate],
        ['the end of seating',v.seat-finish],['your next commitment',leave-finish]
      ];
      const slack=Math.min(...limits.map(pair=>pair[1]));
      const reasons=limits.filter(pair=>pair[1]===slack).map(pair=>pair[0]);
      const latest=start+slack;
      return {arrive,leave,start,enter,plate,finish,out,slack,reasons,
        latest:latest>=v.open?latest:null,
        seated:enter<=v.admit&&plate<=v.counter?Math.max(0,out-plate):0,
        state:slack<0?'miss':slack===0?'edge':'fits'};
    }
    return {ok:true,results:breaks.map(check)};
  }
  function describe(t){
    const status=t.state==='miss'?'Too short':t.state==='edge'?'Fits with no spare time':'Fits your estimates';
    const why='The tightest limit is '+t.reasons.join(' and ')+'.';
    if(t.state==='miss'){
      const fix=t.latest===null?'No arrival time works with this service and these deadlines.':
        'You would have to arrive by '+at(t.latest)+', '+duration(t.arrive-t.latest)+' earlier.';
      return {status,detail:fix+' '+why,room:t.seated?
        'With your current arrival, at most '+duration(t.seated)+' would be available to sit and eat.':
        'There is no usable seated meal time on this plan.'};
    }
    const detail='Enter at '+at(t.enter)+', finish collecting food by '+at(t.plate)+
      ' and finish eating at '+at(t.finish)+'. Leave the table by '+at(t.out)+'.';
    const room='Reach the door by '+at(t.latest)+'. '+why+' '+
      (t.slack?'You can absorb '+duration(t.slack)+' of extra queueing.':'There is no room for extra queueing.');
    return {status,detail,room};
  }
  function compare([a,b]){
    if(!b)return '';
    if(a.slack<0&&b.slack<0)return 'Neither break works. Check another meal or meeting time.';
    if(a.slack<0||b.slack<0)return 'Only the '+(a.slack<0?'second':'first')+' break fits your entries.';
    if(a.slack===b.slack)return 'Both breaks have the same allowance for extra queueing.';
    return 'The '+(a.slack>b.slack?'first':'second')+' break allows '+duration(Math.abs(a.slack-b.slack))+' more in the queue.';
  }
  // One venue per calculation. Work in fen until formatting the two outputs.
  const menus={
    yisong:[['Pork belly with chestnuts',128,1],['Kung Pao chicken',48,1],['Meat with chestnut mushrooms',68,0]],
    beigala:[['Freshly sliced lamb',68,1],['Sesame shaobing',4,2]]
  };
  function splitBill(shop,counts,guests,extras){
    const items=menus[shop];
    const whole=v=>typeof v==='string'&&/^[0-9]{1,2}$/.test(v);
    if(!Array.isArray(items)||!Array.isArray(counts)||counts.length!==items.length||
       !items.every((_,i)=>whole(counts[i])))return bad('Use a whole number from 0 to 99 for each dish.');
    if(!whole(guests)||Number(guests)<1)return bad('Enter 1 to 99 people sharing the bill.');
    if(typeof extras!=='string'||(extras!==''&&!/^[0-9]{1,6}(?:[.][0-9]{1,2})?$/.test(extras)))
      return bad('Enter a non-negative amount with up to six digits and two decimal places, or leave extras blank.');
    const food=items.reduce((sum,item,i)=>sum+item[1]*100*Number(counts[i]),0);
    if(!food)return bad('Choose at least one dish to split the bill.');
    const known=extras!=='';
    const total=food+Math.round(Number(extras)*100);
    const money=n=>(n/100).toFixed(2);
    const split=total%Number(guests)?'About ':'';
    return {ok:true,food,total,known,
      summary:(known?'With your extras':'Dishes only')+' · CNY '+money(total),
      share:split+'CNY '+money(Math.round(total/Number(guests)))+' per person.'};
  }
  function lunchTable(){
    const get=key=>document.getElementById('dish-'+key);
    const shop=get('shop'),guests=get('guests'),extras=get('extras'),items=get('items');
    const out=get('result');
    let counts=[];
    function render(){
      const bill=splitBill(shop.value,counts.map(el=>el.value),guests.value,extras.value);
      out.replaceChildren();
      const line=document.createElement('strong');
      line.textContent=bill.ok?bill.summary:bill.message;
      out.append(line);
      if(bill.ok){
        const each=document.createElement('p');
        each.textContent=bill.share+(bill.known?'':' Extras are still unknown.');
        out.append(each);
      }
    }
    function loadOrder(){
      items.replaceChildren();
      extras.value='';
      counts=menus[shop.value].map(([name,price,start])=>{
        const label=document.createElement('label');
        label.textContent=name+' · CNY '+price;
        const field=document.createElement('input');
        field.type='number';field.inputMode='numeric';field.autocomplete='off';
        field.min='0';field.max='99';field.step='1';field.value=String(start);
        field.addEventListener('input',render);label.append(field);items.append(label);
        return field;
      });
      get('reminder').textContent=shop.value==='beigala'?'Check the pot, broth and sauce charges.':'Add rice, tea and any fish at the price the kitchen confirms.';
      render();
    }
    function reset(){guests.value='2';loadOrder();}
    shop.addEventListener('change',loadOrder);
    guests.addEventListener('input',render);
    extras.addEventListener('input',render);
    get('reset').addEventListener('click',()=>{reset();shop.focus();});
    reset();
    get('plan').hidden=false;
  }
  if(typeof module!=='undefined'&&module.exports&&typeof document==='undefined'){
    module.exports={plan,describe,compare,read,at,splitBill};return;
  }
  if(document.getElementById('dish-plan'))lunchTable();
  const field=id=>document.getElementById('meal-'+id);
  const spans=['wait','serve','eat'];
  const controls=['open','admit','counter','seat',...spans,'arrive','leave','next','end'];
  const out=field('result');
  function line(tag,value){
    const node=document.createElement(tag);
    node.textContent=value;
    out.append(node);
  }
  function refresh(){
    const v={compare:field('compare').checked};
    field('second').hidden=!v.compare;
    for(const id of controls)v[id]=read(field(id).value,spans.includes(id));
    const p=plan(v);
    out.replaceChildren();
    if(!p.ok){line('p',p.message);return;}
    p.results.forEach((t,i)=>{
      const d=describe(t);
      line('strong',(v.compare?(i?'Second break · ':'First break · '):'')+d.status);
      line('p',d.detail);
      line('p',d.room);
    });
    if(v.compare)line('strong',compare(p.results));
  }
  for(const id of controls)field(id).addEventListener('input',refresh);
  field('compare').addEventListener('change',()=>{
    if(!field('compare').checked){field('next').value='';field('end').value='';}
    refresh();
  });
  field('reset').addEventListener('click',()=>{
    for(const id of controls)field(id).value='';
    field('compare').checked=false;
    refresh();
    field('open').focus();
  });
  field('plan').hidden=false;
  refresh();
})();
