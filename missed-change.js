// Four places near Huairou. Rows contain a map relation, a stop and up to two subsequent names.
(() => {
  'use strict';
  const rows = [[2118746,"Yujiayuan Area 1","Yujiayuan","Xiayuan"],[2118746,"Yujiayuan","Xiayuan","Huairou Zhaoshangju"],[2118747,"Yujiayuan","Yujiayuan Area 1","Yangjiayuan"],[2118747,"Yujiayuan Area 1","Yangjiayuan","Binhu Xiaoqu"],[2116126,"Huairou Beidajie","Yangjiayuan","Binhu Xiaoqu"],[2118748,"Huairou Beidajie","Xinxingju Xiaoqu","Huguang Xiaoqu"],[16229091,"Yujiayuan","Yujiayuan Area 1","Huairou Xueguan Zhongxin"],[16229091,"Yujiayuan Area 1","Huairou Xueguan Zhongxin","Huairou Beidajie"],[16229091,"Huairou Xueguan Zhongxin","Huairou Beidajie","Guojiawu"],[16229091,"Huairou Beidajie","Guojiawu","Xiaodongzhuang"],[16229142,"Huairou Beidajie","Huairou Xueguan Zhongxin","Yujiayuan Area 1"],[16229142,"Huairou Xueguan Zhongxin","Yujiayuan Area 1","Yujiayuan"],[16229142,"Yujiayuan Area 1","Yujiayuan"],[16229142,"Yujiayuan"]];
  const services = {
    2118746:['regular','Regular 916 towards Huairou Bus Station','This is the direction away from central Beijing. At Yujiayuan Area 1 it shares a map pin with the H24 returning from the wall.'],
    2118747:['regular','Regular 916 towards Beijing','Check the boarding point with the driver. Ask about Houshayu for Line 15. The map and bus directory disagree about the end of this route.'],
    2116126:['express','916 Express towards Huairou Bus Station','This is the direction away from central Beijing. The Express back to Dongzhimen lists Xinxingju Xiaoqu after Huairou Beidajie.'],
    2118748:['express','916 Express towards Dongzhimen Hub','Check the departure time at Huairou Beidajie. Allow time to get to the boarding point and check the destination with the driver.'],
    16229091:['h24','H24 towards Huanghuazhen Lukou','This H24 heads towards the wall. For the Express back to Beijing, ask where to change at Huairou Beidajie.'],
    16229142:['h24','H24 towards Yujiayuan','Huairou Beidajie is the change for the Express back to Beijing. If you’ve passed it, ask the driver about a connection before getting off.']
  };
  const end = 'End of route';
  const other = 'A different name';
  const distinct = items => [...new Set(items)];
  const places = ['Huairou Beidajie','Huairou Xueguan Zhongxin','Yujiayuan Area 1','Yujiayuan'];
  const names = [...distinct(rows.flatMap(row=>row.slice(2))).sort(),end,other];
  const buses = {h24:'H24',either:'916, type unclear',regular:'Regular 916',express:'916 Express',other:'Another bus'};
  const text = (state,title,note) => ({state,title,note});
  function match(place,bus,next,later) {
    if (![place,bus,next,later].every(x=>typeof x==='string') ||
        (place && !places.includes(place)) || (bus && !Object.prototype.hasOwnProperty.call(buses,bus)) ||
        (next && !names.includes(next)) || (later && (!names.includes(later) || !next || next===end || next===other)))
      return text('invalid','Check the stop names','Clear the check and read one list from top to bottom.');
    if (!place) return text('start','Choose the stop you’re at','Use the name on the stop sign. Check the full name, including Area 1.');
    if (bus==='other' || next===other || later===other)
      return text('outside','Outside these lists','Only the H24 and two 916 services are included. Check the full sign with the driver.');
    const found=rows.filter(([id,here,a=end,b=end])=>{
      const type=services[id][0];
      return here===place && (!bus || bus===type || (bus==='either' && type!=='h24')) &&
        (!next || next===a) && (!later || later===b);
    });
    if (!found.length) return text('conflict','No match in the saved lists','Confirm the current stop, bus number and direction with staff. Stops and routes can change.');
    if (found.length>1) {
      const choices = distinct(found.map(r=>(next?r[3]:r[2])||end));
      return text('more','More than one route fits', (next?'One more line can help. Look for ':'Look at the next line. Options here include ')+choices.join(' or ')+'. Check the service and the side of the road.');
    }
    const [id,here,a,b]=found[0], [,title,note]=services[id];
    if (!a) return text('end','H24 ends here in this direction','This Yujiayuan pin is for getting off. Ask where to board the regular 916 for Houshayu. Check today’s service before relying on a connection.');
    const trace=[here,a,b||end].join(' → ')+'. ';
    return text('match',title,trace+note+(bus?'':' Check the bus number too.'));
  }
  function mount(doc) {
    const get=k=>doc.getElementById('missed-'+k);
    const fill=(k,values)=>{
      for(const [v,t] of values) {
        const option=doc.createElement('option');
        option.value=v;option.textContent=t;get(k).appendChild(option);
      }
    };
    fill('place',places.map(v=>[v,v]));
    fill('bus',Object.entries(buses));
    for(const k of ['next','later'])fill(k,names.map(v=>[v,v]));
    const fields=['place','bus','next','later'];
    function update() {
      const next=get('next').value;
      get('later').disabled=!next || next===end || next===other;
      if(get('later').disabled)get('later').value='';
      const r=match(...fields.map(k=>get(k).value));
      get('title').textContent=r.title;
      get('note').textContent=r.note;
    }
    for (const [i,k] of fields.entries()) get(k).addEventListener('change',()=>{
      for (const field of fields.slice(i+1))get(field).value='';
      update();
    });
    get('clear').addEventListener('click',()=>{
      for (const k of fields)get(k).value='';
      update();get('place').focus();
    });
    update();get('panel').hidden=false;
  }
  if (typeof module!=='undefined' && module.exports) module.exports={rows,match,mount,services,places,names,buses};
  else mount(document);
})();
