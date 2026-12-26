// Compare consecutive names on a posted list. No location, time or live service data.
(function (data) {
  'use strict';
  if (!data) return;
  const {legs,regularOverlap} = data;
  const labels = new Set(legs.flatMap(leg => leg.stops));
  const end = leg => leg.stops[leg.stops.length - 1];
  const name = stop => stop;
  const sameLine = leg => legs.filter(item => item.line === leg.line);

  function find(legId, sign, sequence) {
    const wanted = legs.find(leg => leg.id === legId);
    if (!wanted || !Array.isArray(sequence) || sequence.length > 5 ||
        sequence.some(stop => !labels.has(stop))) return {state:'unknown', matches:[]};
    const pool = sameLine(wanted).filter(leg => !sign || end(leg) === sign);
    if (!pool.length) return {state:'unknown', matches:[]};
    if (!sequence.length) {
      return {state:sign && sign !== end(wanted) ? 'opposite' : 'start', matches:[]};
    }
    const matches = [];
    for (const leg of pool) {
      leg.stops.forEach((stop, start) => {
        if (sequence.every((item,k) => leg.stops[start+k] === item)) matches.push({leg,start});
      });
    }
    if (!matches.length) return {state:'unknown',matches};
    if (matches.every(item => item.leg !== wanted)) return {state:'opposite',matches};
    if (matches.length > 1) {
      // Show each possible continuation only as far as needed to tell the rows apart.
      const paths = matches.map(({leg,start}) => leg.stops.slice(start + sequence.length));
      const choices = paths.map((path,i) => {
        let width = 1;
        while (width <= path.length && paths.some((other,j) => j !== i &&
               path.slice(0,width).every((v,k) => v === other[k]))) width++;
        return {sign:end(matches[i].leg), more:path.slice(0,width), final:width > path.length};
      });
      return {state:'ambiguous',matches,choices};
    }
    const {leg,start} = matches[0];
    const board = leg.stops.indexOf(leg.board), exit = leg.stops.indexOf(leg.leave);
    const state = start < board ? 'before' : start === board ? 'board' :
      start === exit ? 'exit' : start > exit ? 'past' : 'between';
    return {state,matches,remaining:exit-start,singleName:!sign && sequence.length===1};
  }

  function explain(legId, sign, sequence) {
    const wanted = legs.find(leg => leg.id === legId);
    const result = find(legId,sign,sequence);
    const none = {headline:'Check the list with the driver', note:'The names or destination do not match this map. Check for a different line, a bus that turns back early or a stop change.', paths:[]};
    if (result.state==='unknown') return none;
    const goal = name(end(wanted));
    const plan = 'For this leg look for ' + goal + '.';
    if (result.state==='opposite') {
      return {headline:'Only the opposite route matches the map',note:plan+' Confirm the destination before boarding. If you are already aboard, ask the driver where to change.',paths:[]};
    }
    if (result.state==='start') {
      return {headline:sign ? 'The destination matches the map' : 'Check the destination first',
              note:plan+' Board at '+name(wanted.board)+'. Get off at '+name(wanted.leave)+'.',paths:[]};
    }
    if (result.state==='ambiguous') {
      const multiple = new Set(result.choices.map(c => c.sign)).size > 1;
      return {headline:multiple ? 'Both directions fit' : 'That name occurs twice',
              note:'Read farther along the posted list. Compare the names below with the stops after your selection. Don’t ride past your stop to test the order.',
              paths:result.choices.map(({sign,more,final}) => ({
                to:name(sign), path:[...more.map(name),...(final?['End of line']:[])]}))};
    }
    const left=result.remaining;
    const label=name(sequence[0]);
    const move = left > 0 ? name(wanted.leave)+' is '+left+' '+(left===1?'entry':'entries')+' later on this list.' : '';
    const lines = {
      before:['Before the planned boarding point','This route reaches '+name(wanted.board)+' later. Check where to board.'],
      board:['Your planned boarding stop',move],
      between:['On the planned stretch',move],
      exit:['Your planned stop to get off','Check the stop sign and ask the driver to confirm.'],
      past:['Past your planned stop',name(wanted.leave)+' comes earlier on this list. Ask the driver where to change.']
    };
    const [title,detail]=lines[result.state];
    const caveat = result.singleName ? 'A single name cannot confirm direction. ' : '';
    return {headline:title, note:label+'. '+detail+' '+caveat+plan,paths:[]};
  }

  function readSign(legId, service, sign, sequence) {
    const wanted = legs.find(leg => leg.id === legId);
    if (!wanted || wanted.line !== '916 Express' || service === 'express')
      return explain(legId,sign,sequence);
    if (service === 'regular') {
      return {headline:'This trip calls for the express', note:'The regular 916 lists we checked omit Huairou Beidajie. Ask the driver where to change for that stop. Our stop counts apply only to the express.', paths:[]};
    }
    const shared = Array.isArray(sequence) && sequence.length && sequence.length <= 5 &&
      regularOverlap.find(run => run.stops.some((_,i) =>
        sequence.every((stop,k) => stop === run.stops[i+k])));
    const check = 'Ask the driver to confirm 916 Express, the destination and the stop at Huairou Beidajie.';
if (shared) {
      if (sequence.length === 1)
        return {headline:'Both 916 services fit these names',note:'That stop name appears on both lists. '+check,paths:[]};
      const regular = 'regular 916 ' + (shared.regular === 2118746 ? 'from Beijing' : 'towards Beijing');
      const express = 'express ' + (shared.express === 2116126 ? 'from Beijing' : 'towards Beijing');
      const anchor = shared.edge === 'before' ? shared.stops[0] : shared.stops[shared.stops.length-1];
      const overlap = 'The ' + regular + ' and the ' + express +
        ' share these ' + (shared.samePlatforms ? 'platforms' : 'stop names') + ' on the map.';
      const context = sequence.includes(anchor) ? '' : 'Read this part of the sign. ' +
        shared.stops.join(' → ') + '.';
      const clue = 'Look immediately ' + shared.edge + ' ' + anchor + ' on the posted list. ' +
        'The express lists ' + shared.expressCue + '. The regular bus lists ' + shared.regularCue + '.';
      const mapped = legs.find(item => item.id === shared.express);
      const warning = sign && sign !== end(mapped) ? 'Your destination selection differs from this express list.' :
        shared.express !== legId ? 'On the express map, these stops run the other way from your planned trip.' : '';
      return {headline:'Both 916 services fit these names',
        note:[overlap,warning,context,clue,check].filter(Boolean).join(' '),paths:[]};
    }
    return {headline:'Which 916 is it?',note:'The number alone can mean either service. '+check,paths:[]};
  }

  if (typeof module !== 'undefined') {
    module.exports = {find,explain,readSign};
    return;
  }
  const el = id => document.getElementById(id);
  const box = el('stopPanel'), leg = el('stopLeg'), sign = el('stopSign');
  const service = el('stopService');
  const fields = Array.from(box.querySelectorAll('[data-position]'));
  const selected = () => legs.find(item => item.id===Number(leg.value));
  function refresh() {
    const sequence = [];
    for (let i=0;i<fields.length;i++) {
      const field = fields[i];
      const enabled = sequence.length===i && !sequence.includes('?');
      field.parentElement.hidden = !enabled;
      if (!enabled) field.value = '';
      if (field.value) sequence.push(field.value);
    }
    const result = readSign(selected().id,service.value,sign.value,sequence);
    el('stopHeading').textContent = result.headline;
    el('stopDetail').textContent = result.note;
    const list = el('stopOptions');
    list.replaceChildren();
    for (const path of result.paths) {
      const item=document.createElement('li');
      const direction=document.createElement('b');
      direction.textContent='Toward '+path.to;
      item.append(direction,document.createTextNode(path.path.join(' → ')));
      list.append(item);
    }
    list.hidden=!result.paths.length;
  }
  function rebuild() {
    service.value='';
    service.parentElement.hidden=selected().line!=='916 Express';
    const options=sameLine(selected());
    const names=Array.from(new Set(options.flatMap(o => o.stops)))
      .sort((a,b)=>a.localeCompare(b,'en'));
    const terminals=options.map(end);
    const keyNames=['Mutianyu Great Wall','Mutianyu Office','Mutianyu Roundabout','Xinying','Mutianyu Village','Huairou Beidajie','Guojiawu','Huairou Xueguan Zhongxin','Xinxingju Xiaoqu','Yangjiayuan','Yujiayuan Area 1','Yujiayuan','Dongzhimen Hub'];
    const group = (label,values) => {
      const item=document.createElement('optgroup');
      item.label=label;
      for (const value of values) item.append(new Option(name(value),value));
      return item;
    };
    sign.replaceChildren(new Option('I can’t tell',''), ...terminals.map(s=>new Option(name(s),s)), new Option('Different destination','?'));
    fields.forEach((field,i)=>{
      field.replaceChildren(new Option(i?'Add a name if needed':'Choose a stop',''),
        group('Near boarding points and changes',keyNames.filter(s=>names.includes(s))),
        group('Other stops · A–Z by English label',names.filter(s=>!keyNames.includes(s))),
        new Option('Name missing or different','?'));
    });
    refresh();
  }
  leg.addEventListener('change',rebuild);
  service.addEventListener('change',refresh);
  sign.addEventListener('change',refresh);
  fields.forEach((field,i)=>field.addEventListener('change',()=>{
    fields.slice(i+1).forEach(f=>{f.value='';});
    refresh();
  }));
  el('stopSample').addEventListener('click',()=>{
    leg.value='16229142';
    rebuild();
    fields[0].value='Mutianyu Great Wall';
    fields[1].value='Mutianyu Office';
    refresh();
    fields[2].focus();
  });
  function tryShared(regularId) {
    leg.value='2116126';
    rebuild();
    if(regularId===2118746)sign.value=end(selected());
    const run=regularOverlap.find(r=>r.express===selected().id && r.regular===regularId && r.samePlatforms && r.stops.length===4);
    run.stops.forEach((value,i)=>{fields[i].value=value;});
    refresh();
    service.focus();
  }
  el('stopShared').addEventListener('click',()=>tryShared(2118747));
  el('stopBoth').addEventListener('click',()=>tryShared(2118746));
  el('stopReset').addEventListener('click',()=>{
    rebuild();
    (service.parentElement.hidden ? fields[0] : service).focus();
  });
  window.addEventListener('pageshow',event=>{if (event.persisted) rebuild();});
  rebuild();
  box.hidden=false;
})(typeof module !== 'undefined' ? require('./stop-data.js') : (typeof ridgeStopData === 'undefined' ? null : ridgeStopData));
