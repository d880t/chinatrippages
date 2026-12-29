/* Beijing civil times, without device timezone assumptions or saved input. */
(function(){
 'use strict';
 const day=86400000;
 const today=(now=Date.now())=>new Date(now+28800000).toISOString().slice(0,10);
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*day).toISOString().slice(0,10);
 const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function plan(d,t,h,n,boxes,base=today()){
  const fail=text=>({title:text,price:'',line:'',tip:'',ok:false});
  if(!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||shift(d,0)!==d||d<base||d>shift(base,365))return fail('Pick a date from today to 365 days ahead in Beijing.');
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)||![3,5].includes(h))return fail('Check your gate time and length of visit.');
  if(!Number.isInteger(n)||n<1||n>10)return fail('Enter 1 to 10 full-price adults.');
  const date=new Date(d+'T00:00:00Z'),m=date.getUTCMonth()+1,peak=m>=4&&m<=10;
  const [open,entry,end,start,last,shut,fare]=peak?[360,1140,1200,480,1050,1080,30]:[390,1080,1140,510,990,1020,20];
  const begin=Number(t.slice(0,2))*60+Number(t.slice(3)),finish=begin+h*60;
  const park='Park '+clock(open)+'–'+clock(end)+'. Enter before '+clock(entry)+'.';
  if(begin<open)return fail('Move your arrival later. '+park);
  if(begin>=entry)return fail('Too late to start. '+park);
  if(finish>end)return fail('A '+h+'-hour walk would run past closing. Start before '+clock(end-h*60)+' for a margin. '+park);
  const add=[5,10,10,20].reduce((a,x,i)=>a+(boxes[i]?x:0),0);
  const names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const line=names[date.getUTCDay()]+' · '+(h===3?'Turn back at '+clock(begin+75)+'.':'Check progress at '+clock(begin+120)+'.')+' Aim to exit by '+clock(finish)+'. Park closes '+clock(end)+'.';
  const basic='Park only · CNY '+fare*n+' for '+n+(n>1?' adults':' adult');
  const walk=(title,tip)=>({title,price:basic,line,tip,ok:true});
  if(date.getUTCDay()===1)return walk('Monday · plan a park walk','The four paid sights normally close. Check holiday exceptions before buying extras.');
  const window='Paid sights '+clock(start)+'–'+clock(shut)+'. Enter each before '+clock(last)+'.';
  if(begin>=last||finish<=start)return walk('Skip the extras for this time',window);
  if(!add)return walk('Basic entry covers the walk',window);
  const time=Math.min(finish,shut)-Math.max(begin,start);
  if(time<60||last-begin<60)return walk('Time is tight. Check at the gate.',window+' Allow time to walk there. We omit the extras when the available window or time to last entry is under an hour.');
  const amount=Math.abs(add-30)*n;
  const title=add===30?'Same price either way':(add<30?'Separate tickets':'Combined tickets')+' save CNY '+amount;
  const price='For '+n+(n>1?' adults':' adult')+' · separate CNY '+(fare+add)*n+' ('+fare+' + '+add+' each) · combined CNY '+(fare+30)*n+'.';
  const tip=window+(begin<start?' Start outdoors.':'')+(finish>=shut?' Visit paid sights first.':'')+' Price comparison only. Allow for queues and detours. '+(h===3&&(boxes[2]||boxes[1]||boxes[3])?'The short east walk skips some of your choices. ':'')+(add>30?'Buy the pass only if you can reach enough sights.':'Pay separately if you might skip a stop.');
  return {title,price,line,tip,ok:true};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={today,shift,plan};return;}
 const el=k=>document.getElementById('lake-'+k),form=el('form');
 if(!form)return;
 function update(){
  const d=el('date'),base=today();
  d.min=base;d.max=shift(base,365);
  const h=Number(el('stay').value);
  const result=plan(d.value,el('time').value,h,Number(el('count').value),Array.from(form.querySelectorAll('input[type=checkbox]'),c=>c.checked),base);
  el('result').textContent=result.title;
  el('price').textContent=result.price;
  el('clock').textContent=result.line;
  el('tip').textContent=result.tip;
  el('route').href=result.ok?(h===3?'#east':'#north'):'#hours';
  el('route').textContent=result.ok?(h===3?'East gate walk':'North to East walk'):'Check regular hours';
 }
 function init(){el('date').value=shift(today(),1);update();}
 form.addEventListener('submit',e=>e.preventDefault());
 for(const event of ['change','input'])form.addEventListener(event,update);
 form.addEventListener('reset',()=>requestAnimationFrame(init));
 window.addEventListener('pageshow',update);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 init();form.hidden=false;
})();
