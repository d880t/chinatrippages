'use strict';
// The file contains only fixed English route notes, with no passenger or booking fields.
(() => {
  const ways = new Map([
    ['coach', {
      title:'Reserved coach',
      out:'Use the meeting point and check-in time on your booking. At Dongzhimen, check whether it says Hub or Wai.',
      back:'Find the return meeting point, check-in deadline and Beijing drop-off on the booking. Ask whether the seat is reserved for a specific departure.',
      go:['#transfer','Find the meeting point'], home:['#city-return','Check the Beijing arrival'],
      question:'Where do I check in for the return coach, and by what time?'
    }],
    ['bus', {
      title:'Public buses',
      out:'At Dongzhimen Hub look for the 916 Express towards Huairou Bus Station. Change at Huairou Beidajie to the H24 towards Huanghuazhen Lukou. Check that it calls at Mutianyu Great Wall.',
      back:'At Mutianyu Great Wall look for the H24 towards Yujiayuan. Get off at Huairou Beidajie for the 916 Express towards Dongzhimen Hub. Allow time to cross.',
      go:['#outward-change','Check the outward change'], home:['#return-window','Check both buses back'],
      question:'When should I be at the Great Wall stop to catch the H24 that connects with the 916 Express?'
    }],
    ['rail', {
      title:'Train via Yanqihu',
      out:'Check that your train stops at Yanqihu. Look for the H80 to Yujiayuan, then the H24 towards Huanghuazhen Lukou. Ask for the Mutianyu Great Wall stop.',
      back:'At Mutianyu Great Wall look for the H24 towards Yujiayuan. Stay on to Yujiayuan for the H80 towards Yanqihu Railway Station. Check when the train gate closes.',
      go:['#rail','Check the station and buses'], home:['#rail-plan','Work back from the train gate'],
      question:'Which H24 and H80 would get me to Yanqihu before the train gate closes?'
    }],
    ['driver', {
      title:'Prebooked car',
      out:'Agree on the pickup and exact drop-off. Ask whether the quote includes waiting and a return journey.',
      back:'Get a pickup point, a time and the end of any included waiting period in writing. Agree on the charge for a delay.',
      go:['#driver','Check the arrangement'], home:['#budget','Compare fares and waiting'],
      question:'Where will you wait, and when would extra charges start?'
    }],
    ['ride', {
      title:'Ride on request',
      out:'Confirm the destination with the driver. The attraction and the Great Wall bus stop have similar names and different map pins.',
      back:'Check the permitted pickup point. Pick a backup you can actually board and set a time to stop waiting for a car.',
      go:['#names','Distinguish the map pins'], home:['#backup','Set a time to switch'],
      question:'If I can’t get a car here, where is the stop for my backup ride?'
    }]
  ]);
  function compare(out, back) {
    if (out === 'rail' && back === 'bus')
      return 'Change earlier on the way back. Leave the H24 at Huairou Beidajie for the Express, before Yujiayuan where you changed on the way out.';
    if (out === 'bus' && back === 'rail')
      return 'On the way back, stay on the H24 past Huairou Beidajie. Change at Yujiayuan for the H80 to the railway station.';
    if (out === 'bus' && back === 'bus')
      return 'Both changes are at Huairou Beidajie. Check the crossing each time. Ask for times at your stop in both directions.';
    if (out === 'rail' && back === 'rail')
      return 'The train leaves you two buses from the wall. Check all four bus rides before buying the return train ticket.';
    if (out === 'coach' && back === 'coach')
      return 'Check that your booking covers both seats. The coach back may drop you in a different part of Beijing.';
    if (out === 'driver' && back === 'driver')
      return 'One driver waiting or two pickups? Confirm who will be there if you come down late.';
    if (back === 'ride')
      return 'A ride out tells you little about getting a car back. Check the backup before leaving Beijing.';
    if (back === 'coach')
      return 'Ask whether you can board for the return only and whether you need to reserve a seat in advance.';
    if (out === 'coach')
      return 'Check whether you can buy the outward seat alone. Tell the operator if you won’t be joining the return group.';
    if (back === 'driver')
      return 'Confirm a separate pickup at Mutianyu. Send the driver the agreed meeting point before setting off.';
    return 'Find the Great Wall bus stop before you go up. Your drop-off point may be some distance from it.';
  }
  const advice='Check service, boarding points and times for your date. The park shuttle is a separate ride.';
  function plan(out,back) {
    const a=ways.get(out), b=ways.get(back);
    if (!a || !b) return null;
    const change=compare(out,back);
    const text=['RIDGE & GATE  /  MUTIANYU','Beijing day trip  ·  Route notes only',advice,'',
      'CHECK FIRST',change,'','OUT  /  '+a.title,a.out,'','BACK  /  '+b.title,b.back,b.question,'',
      'BEFORE GOING UP','Return meeting point ____________________','Be there by ________ Beijing time',
      'Backup ride _____________________________','Switch by ________ Beijing time','',
      'Map and directory checks · December 2026','Map data © OpenStreetMap contributors'].join('\n')+'\n';
    return {out:a.out,back:b.back,ask:b.question,go:a.go,home:b.home,change,text};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports={ways,plan};
  if (typeof document === 'undefined') return;
  const get=id=>document.getElementById('pair-'+id);
  const panel=get('panel');
  if(!panel) return;
  const out=get('out'), back=get('back'), save=get('save');
  for(const field of [out,back]) {
    for(const [value,way] of ways) {
      const opt=document.createElement('option');
      opt.value=value;
      opt.textContent=way.title;
      field.appendChild(opt);
    }
  }
  function show(){
    const route=plan(out.value,back.value);
    get('result').hidden=!route;
    get('status').textContent=route ? route.change :
      (back.value ? 'Now choose your ride to the wall.' : out.value ? 'Now choose your ride back to Beijing.' : 'Choose the ride back first, then the trip out.');
    for(const key of ['outward','return','ask'])get(key).textContent='';
    for(const key of ['go','home','save'])get(key).removeAttribute('href');
    if(!route)return;
    get('outward').textContent=route.out;
    get('return').textContent=route.back;
    get('ask').textContent=route.ask;
    for(const key of ['go','home']){
      get(key).href=route[key][0];
      get(key).textContent=route[key][1];
    }
    save.href='data:text/plain;charset=utf-8,'+encodeURIComponent(route.text);
  }
  for(const field of [out,back])field.addEventListener('change',show);
  get('clear').addEventListener('click',()=>{
    out.value=back.value='';
    show();
    back.focus();
  });
  show();
  panel.hidden=false;
})();
