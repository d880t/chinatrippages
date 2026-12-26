/* Selected stop order only. No station times or vehicle positions. */
(()=>{
'use strict';
const stops={transfer:'Huairou Beidajie',roundabout:'Mutianyu Roundabout',wall:'Great Wall stop'};
const out={H7:'Xiangshuihu',H23:'Tiekuangyu',H24:'Huanghuazhen Lukou',H35:'Longquanzhuang',H36:'Tianxianyu',H50:'Huairou Sancha',H71:'Tiekuangyu'};
const back='Yujiayuan';
const routes=Object.keys(out);
const has=(dict,k)=>typeof k==='string' && Object.prototype.hasOwnProperty.call(dict,k);
function check(from,to,line,sign){
  const message=(state,text)=>({state,text});
  if([from,to,line,sign].some(x=>typeof x!=='string') ||
     (from&&!has(stops,from)) || (to&&!has(stops,to)) || (line&&!has(out,line)) ||
     !['','out','back','other'].includes(sign))return message('invalid','Clear the check and choose from the lists again.');
  if(!from || !to || !line)return message('empty','Choose two stops and the bus number you see.');
  if(from===to)return message('same','Choose a different stop for the other end. For a return trip, check which side to wait on.');
  if(line==='H71')return message('absent','H71 shares the two end names of the H23. Our H71 lists show neither the roundabout nor the Great Wall stop. Ask about the actual stop before boarding.');
  if(line!=='H24' && [from,to].includes('wall'))return message('absent',line+' lists the roundabout, but the Great Wall stop is missing from both records. Check H24 for that stop. If you need the ticket office, confirm its location first.');
  const outbound=Object.keys(stops).indexOf(from)<Object.keys(stops).indexOf(to);
  const direction=outbound?'out':'back';
  const head=outbound?out[line]:back;
  const expect=line+' towards '+head+'. ';
  if(sign==='other')return message('unlisted','That destination is outside these records. Ask the driver to confirm both stops on this trip.');
  if(sign && sign!==direction)return message('reverse','The sign points the other way in the saved lists. Look for '+expect+'Confirm the side of the road before boarding.');
  const scope=sign?'The saved stop order matches. ':'Check the destination on the bus. ';
  let extra='';
  if(line==='H24' && [from,to].includes('wall') && [from,to].includes('transfer'))
    extra=outbound?'The roundabout comes before the Great Wall stop. ':'The roundabout comes after the Great Wall stop. ';
  else if([from,to].includes('roundabout'))
    extra=to==='roundabout'?'Check the way from the roundabout to your meeting point. ':'Confirm which roundabout platform serves this direction. ';
  return {state:sign?'match':'direction',head,text:scope+expect+extra+'Confirm today’s stops and the time at '+stops[from]+'.'};
}
function mount(doc){
  const get=key=>doc.getElementById('branch-'+key);
  const add=(key,items)=>{
    for(const [v,t] of Object.entries(items)){
      const option=doc.createElement('option');option.value=v;option.textContent=t;get(key).appendChild(option);
    }
  };
  for(const key of ['from','to'])add(key,stops);
  add('line',Object.fromEntries(routes.map(l=>[l,l])));
  function display(){
    const line=get('line').value;
    get('sign').disabled=!has(out,line);
    get('reply').textContent=check(get('from').value,get('to').value,line,get('sign').value).text;
  }
  function signs(){
    const line=get('line').value;
    get('sign').replaceChildren();
    add('sign',{'':'I haven’t checked yet'});
    if(has(out,line))add('sign',{out:out[line],back,other:'A different destination'});
    get('sign').value='';
    display();
  }
  function reset(){for(const k of ['from','to','line'])get(k).value='';signs();}
  for(const k of ['from','to','sign'])get(k).addEventListener('change',display);
  get('line').addEventListener('change',signs);
  get('swap').addEventListener('click',()=>{
    const a=get('from').value;get('from').value=get('to').value;get('to').value=a;
    signs();get('from').focus();
  });
  get('clear').addEventListener('click',()=>{reset();get('from').focus();});
  reset();get('panel').hidden=false;
}
if(typeof module!=='undefined')module.exports={check,mount,stops,out,back};
if(typeof document!=='undefined')mount(document);
})();
