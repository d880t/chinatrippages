'use strict';
(() => {
  // The topic words and the questions all come from the offline edition.
  const common = new Set(('a an at about and are as any be by do does did during for from get got getting go going great how i in is it its just '+
    'me my of on or our please so that the their there these this to too up us was we what when where which will with would you your '+
    'beijing china wall mutianyu can could should have has tips help advice best anyone there around all time visiting visit').split(' '));
  const equivalent = {
    buses:'bus',busses:'bus',coach:'bus',coaches:'bus',baggage:'luggage',backpacks:'bags',backpack:'bags',bag:'bags',locks:'locker',
    lockers:'locker',lockersize:'locker',fares:'fare',drivers:'driver',tickets:'ticket',tours:'tour',guided:'guide',
    fees:'fee',closed:'closure',reopen:'open',reopened:'open',opening:'open',towers:'tower',walking:'walk',hiking:'hike',
    families:'family',child:'children',kids:'children',groups:'group',passengers:'people',times:'timing',crowds:'crowded',hours:'hour',
    restaurants:'restaurant',order:'ordering',priced:'price',costs:'cost',earliest:'first',stops:'stop',stations:'station',
    taxi:'didi',cabs:'didi',taxiing:'didi',taxis:'didi',tobogan:'toboggan',slide:'toboggan',chairlifts:'chairlift',
    return:'back',earlier:'early',payments:'pay',payment:'pay',transporation:'transport',transportation:'transport',
    change:'transfer',book:'booking',reserve:'booking',reservation:'booking',shuttles:'shuttle',afternoons:'afternoon',
    pricing:'price',terminals:'terminal',option:'options',carriage:'cabin',walks:'walk',stairs:'steps'
  };
  function tokens(s){
    const normalized=s.normalize('NFKC').toLowerCase().replace(/\bfifteen\b/g,'15')
      .replace(/\b(?:price of (?:a |the )?whole fish|whole fish (?:price|cost)|how much (?:is|for) (?:a |the )?whole fish)\b/g,' fish total ')
      .replace(/\b(?:how much is|how much for)\b/g,' price ')
      .replace(/\b(?:change (?:a |my |the )?ticket|ticket change)\b/g,' exchange ticket ')
      .replace(/di[ -]di/g,'didi').replace(/chair lift/g,'chairlift')
      .replace(/\b(?:time of day|[0-9]{1,2}(?::[0-9]{2})?\s*(?:am|pm))\b/g,' timing ')
      .replace(/\b(?:transpo|mubus|tourist bus|city cent(?:re|er))\b/g,' public bus ')
      .replace(/\b(?:snow(?:ing|y)?|rain(?:ing|y)?|heat|windy)\b/g,' weather ')
      .replace(/\b(?:winter|spring|summer(?! palace)|autumn|fall)\b/g,' season ')
      .replace(/\b(?:festival|holidays?)\b/g,' holiday ')
      .replace(/cable[ -]?car/g,'cableway').replace(/pick[ -]?up/g,'pickup').replace(/drop[ -]?off/g,'dropoff');
    const words=(normalized.trim()==='time'?'timing':normalized).replace(/\b(?:how (?:do (?:i|we) |to )?(?:get|travel) (?:to|there)|getting there)\b/g,' getthere ')
      .replace(/\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/g,' calendar ')
      .replace(/\b(?:trip|booking)\.com\b/g,' booking website ').match(/[a-z]+[0-9]*|[0-9]+(?::[0-9]+)?/g) || [];
    return [...new Set(words.filter(t=>!common.has(t)).map(t=>Object.hasOwn(equivalent,t)?equivalent[t]:t))];
  }
  function termsOnlyTicket(words){
    return words.includes('ticket')&&words.every(w=>['ticket','price','cost','fee'].includes(w));
  }
  function compile(sections){
    const vocab=new Map();
    const senior=sections.find(s=>s.id==='senior-tickets');
    const riders=sections.find(s=>s.id==='riders');
    const rail=sections.find(s=>s.id==='rail');
    const audio=sections.find(s=>s.id==='audio');
    const buffet=sections.find(s=>s.id==='buffet');
    const ink=sections.find(s=>s.id==='ink');
    const car=sections.find(s=>s.id==='car');
    const bags=sections.find(s=>s.id==='bags');
    const airport=sections.find(s=>s.id==='airport');
    const roundabout=sections.find(s=>s.id==='roundabout');
    const missed=sections.find(s=>s.id==='missed');
    const homeward=sections.find(s=>s.id==='homeward');
    const timing=sections.find(s=>s.id==='time');
    const palaces=sections.find(s=>s.id==='palaces');
    const masonry=sections.find(s=>s.id==='bricks');
    const tourLines=['Does this departure include the return trip','Does the guide help us buy tickets,','On this two-stop tour, where does the','Where do the five hours start? Do','These totals differ. Could you send one']
      .map((opening,i)=>({opening,group:sections.find(s=>s.id===(i===3?'time':'guide'))}));
    const bagLines=['How much width and height can I','By the collection deadline, must I be','Do you charge per bag or per','Will the same car pick us up?','How wide and high is the locker'];
    // Route-specific questions belong to a particular stop and direction.
    const ticketLines=['Can I buy a new ticket here','What’s the last time I can buy','What’s the total for just admission and','Can I buy two separate one-way tickets'];
    const routeLines=['About how early or late could this','I’m changing at Huairou Beidajie for the','With traffic, about when would the later'];
    const data=sections.filter(s=>!['rail','audio','ink','buffet','roundabout','missed','bricks','homeward','palaces','riders','senior-tickets'].includes(s.id)).map(s=>{
      const title=new Set(tokens(s.title)), tags=new Set(tokens(s.tags));
      // Keep their indices, but use them only with a matching location.
      const parts=s.parts.map(([en])=>(s.id==='car' && (en.includes('If I get off the bus at')||en.includes('For a ride from here to Mutianyu')))
        || tourLines.some(line=>en.includes(line.opening))
        || routeLines.some(line=>en.includes(line)) || ticketLines.some(line=>en.includes(line))
        || (s.id==='bags' && bagLines.slice(0,4).some(line=>en.includes(line)))
        ? {text:new Set(),en:''}
        : {text:new Set(tokens(en)),en:en.toLowerCase()});
      const words=new Set([...tags,...title,...parts.flatMap(p=>[...p.text])]);
      for (const term of words) vocab.set(term,(vocab.get(term)||0)+1);
      return {id:s.id,title,tags,parts,words};
    });
    const exactQuestions = new Map();
    for (const group of sections) group.parts.forEach(([text],index)=>{
      exactQuestions.set(text.trim().toLowerCase(), {group,index});
    });
    return raw=>{
      const query=raw.normalize('NFKC').toLowerCase().replace(/[-\s]+/g,' ').trim();
      // A park rental, a desk stamp and a human guide are separate questions.
      if (/\b(?:microphones?|headsets? for guides?|voice amplifiers?)\b/.test(query))return [];
      const ordered=(group,first)=>group?[{id:group.id,indices:[first,...group.parts.map((p,i)=>i).filter(i=>i!==first)]}]:[];
      const direct=exactQuestions.get(raw.trim().toLowerCase());
      if(direct)return ordered(direct.group,direct.index);
      if(senior && /\b(?:seniors?|elderly|older (?:adults?|visitors?|people)|pensioners?)\b/.test(query) &&
          /\b(?:tickets?|admission|entry|fees?|rates?|discounts?|concessions?|free|fares?|prices?|reduced)\b/.test(query) &&
          !/\b(?:badaling|jinshanling|simatai|train|bus|flight|hotel|tour|refund|age limit|height|weight|museum)\b/.test(query)){
        const n=/\b(?:shuttle|cable ?car|total|both)\b/.test(query)?3:
          /\b(?:book|reserve|reservation|collect|free)\b/.test(query)?2:
          /\b(?:age|proof|document|passport|id)\b/.test(query)?1:0;
        return ordered(senior,n);
      }
      if(riders && /\b(tob+og+an\w*|slides?|slideways?|chair ?lifts?|cable ?cars?|gondolas?)\b/.test(query) &&
          /\b(ages?|aged|old|weigh\w*|height|how tall|limits?|restrictions?|kids?|child\w*|alone|with an adult|two riders|ride together|who can ride)\b/.test(query) &&
          !/\b(?:fares?|costs?|prices?|discounts?|how much|refunds?|free|fish|history|built)\b/.test(query)){
        if(/\b(?:badaling|jinshanling|water slide|powerpoint|ski resort|airport|playground)\b/.test(query)) return [];
        const pick=/\bchair ?lifts?\b/.test(query)?3:
          /\b(cable ?cars?|gondolas?)\b/.test(query)?4:
          /\b(?:weigh\w*|two riders)\b/.test(query)?1:
          /\b(?:alone|together|with an adult|child\w*|kids?)\b/.test(query)?2:0;
        return ordered(riders,pick);
      }
      if(riders && /\b(?:all get down|everyone get down|way down together|who can ride together)\b/.test(query)) return ordered(riders,5);
      if(palaces && !/\b(?:airport|h24|916|shuttle|price|hotel|weather|opening hours)\b/.test(query)){
        if(/\b(?:pickup (?:point )?photo|photo of (?:the )?(?:meeting|pickup) (?:spot|point))\b/.test(query))return ordered(palaces,0);
        if(/\b(?:bei ?gong ?men|summer palace north gate|north gate of (?:the )?summer palace)\b/.test(query))return ordered(palaces,1);
        if(/\b(?:meridian gate|gate of divine might)\b/.test(query) ||
           (/\bforbidden city\b/.test(query) && /\b(?:luggage|bags?|baggage)\b/.test(query)))return ordered(palaces,2);
        if(/\b(?:palace first|forbidden city first|two sights in (?:one|a) day)\b/.test(query) ||
           (/\b(?:summer palace|forbidden city)\b/.test(query) && /\b(?:entry slots?|which order|same day|one day)\b/.test(query))){
          const out=ordered(palaces,3);
          if(timing && /\b(?:forbidden city|summer palace)\b/.test(query)){
            const where=/\bforbidden city\b/.test(query)?'For the Forbidden City,':'Which Summer Palace gate';
            const pickup=timing.parts.findIndex(([line])=>line.startsWith(where));
            if(pickup>=0)out.push(...ordered(timing,pickup));
          }
          return out;
        }
      }
      if(homeward && !/\b(?:airport|h24|916|shuttle|metro|train|ticket|price|cable car)\b/.test(query)){
        if(/\b(?:other stops before|intermediate stops|extra stops before|stop before ours)\b/.test(query))return ordered(homeward,3);
        if(/\b(?:return traffic|afternoon traffic|traffic on the way back|latest arrival in beijing)\b/.test(query))return ordered(homeward,2);
        if(/\b(?:meeting time or departure|meet or leave|when the coach leaves)\b/.test(query))return ordered(homeward,1);
        if(/\b(?:where in beijing|back in beijing|city drop off|where will we get out)\b/.test(query))return ordered(homeward,0);
      }
      if(masonry && !/\b(bus|ticket\w*|hotel|retreat|food|cable car|slide|road|brickyard|passport)\b/.test(query)){
        if(/\b(?:old|before|pre repair)\b.*\b(?:photo\w*|picture\w*|image\w*)\b|\b(?:photo\w*|picture\w*)\b.*\b(?:before|repair\w*)\b/.test(query))return ordered(masonry,2);
        if(/\b(?:building date|date on (?:the |this )?sign|when was (?:the |this )?(?:wall|tower|mutianyu).*built)\b/.test(query))return ordered(masonry,3);
        if(/\b(?:brickwork|bricks?|masonry|reused|re use)\b/.test(query))return ordered(masonry,1);
        if(/\b(?:restoration|restored|renovated|rebuilt|ming dynasty|original (?:wall|tower|parts))\b/.test(query))return ordered(masonry,0);
      }
      // These are recovery questions. Keep generic bus and meal searches in their usual topics.
      if(missed && !/\b(?:hotel|taxi|didi|restaurant|airport|flight|fare|price)\b/.test(query)) {
        const local=/\b(?:916|h ?24|huai ?rou|yu ?jia ?yuan|yang ?jia ?yuan|mutianyu)\b/.test(query);
        if(local && /\b(?:miss(?:ed|ing)? (?:my |the |our |a )?(?:(?:h ?24 )?stop|change|transfer|huai ?rou|yu ?jia ?yuan)|wrong (?:stop|way|direction)|went past|overshot)\b/.test(query))return ordered(missed,0);
        if(local && /\b(?:hua ?li ?kan)\b/.test(query))return ordered(missed,2);
        if(/\bline 15\b/.test(query) && (local || /\b(?:hou ?sha ?yu|hua ?li ?kan)\b/.test(query)))return ordered(missed,3);
        if(local && (/\bhou ?sha ?yu\b/.test(query) || /\byu ?jia ?yuan\b/.test(query) && /\b(?:area 1|regular|916)\b/.test(query)))return ordered(missed,1);
      }
      if(roundabout){
        const original=roundabout.parts.findIndex(([e])=>raw.trim().toLowerCase()===e.toLowerCase());
        if(original>=0)return ordered(roundabout,original);
        const circle=/\b(?:round ?about|huan ?dao)\b/.test(query);
        const branch=/\bh ?(?:7|23|24|35|36|50|71|82)\b|[hH] ?(?:7|23|24|35|36|50|71|82)(?!\d)/.test(query);
        const counter=/\b(?:ticket (?:office|counter|window)|box office)\b/.test(query);
        if((circle||branch) && /\b(?:adelaide|barcelona|venice|venezia|badaling|jinshanling|live tracking|tracker|live arrivals|real time|driving test)\b/.test(query))return [];
        if((circle||branch) && !/\b(?:mutianyu|beijing|huairou|dongzhimen|tiekuangyu|great wall)\b/.test(query)
           && /\b(?:bus route map|business|music|traffic rules)\b/.test(query))return [];
        if(/\bh ?82\b/.test(query))return [];
        if(circle && /\b(?:walk\w*|pedestrian|footpath|on foot|path)\b/.test(query))return ordered(roundabout,4);
        if(counter && (circle||/\b(?:which stop|what stop|bus stop|nearest stop|closest stop|get off|alight|where to stop)\b/.test(query)))return ordered(roundabout,0);
        if(branch && /\bh ?71\b|h ?71(?!\d)|tie ?kuang ?yu/.test(query))return ordered(roundabout,1);
        if(circle && /\b(?:return|back|home|which side|wait\w*|towards? huairou|to huairou|to beijing)\b/.test(query))return ordered(roundabout,3);
        if(circle && (branch || /\b(?:mutianyu|great wall|bus|huairou|stop)\b/.test(query)))return ordered(roundabout,2);
      }
      // A compound question about the selected tour should not displace a simple ticket request.
      const human=/\b(?:guides?|guided|commentary)\b/.test(query);
      if(human && /\b(?:job[s]?|hiring ads?|employment|phone number|contact details|by photo|from a photo|wechat|whatsapp)\b/.test(query))return [];
      for(const line of tourLines){
        const idx=line.group?.parts.findIndex(([e])=>e.includes(line.opening) && (raw.trim().toLowerCase()===e.toLowerCase()));
        if(idx>=0)return ordered(line.group,idx);
      }
      const bundle=/\b(?:package|tours?|departure|city return|central beijing)\b/.test(query);
      // A navigation request for a named platform isn't an enquiry for the guide.
      // Keep concrete service and pickup questions even if the reader names a seller.
      const destination=/\b(?:get *your *guide|klook|viator|reddit|travel *china *guide|trip\.com)\b/.test(query);
      const task=/\b(?:when|where|which|does|can|is there|do we|cancel\w*|refund\w*|pickup|pick up|drop off|includes?|included|tickets?|admission|language|english|meet\w*|help|extra|return)\b/.test(query);
      if(destination && !task && /\b(?:tours?|guides?|guided|get *your *guide|travel *china *guide)\b/.test(query))return [];
      if(/\bsunset (?:day )?tours?\b/.test(query))return [];
      const guidedOffer=!/\b(?:audio|museum|job|airport|train|badaling|jinshanling|layover)\b/.test(query);
      if(guidedOffer){
        let pick=-1;
        if(human && /\b(?:buys?|buying|arranges?|gets?|collects?)\b/.test(query) &&
           /\b(?:tickets?|admission|passes)\b/.test(query))pick=1;
        else if(human && /\b(?:both|two|2) (?:sites|attractions|stop|stops|sights|places)\b/.test(query))pick=2;
        else if(/\b(?:5|five) *(?:hours?|hrs?|h)\b/.test(query) &&
           /\b(?:tour|includes?|including|trip|lunch|drive|driving|bus)\b/.test(query))pick=3;
        else if(/\b(?:totals?|quotes?|prices?)\b/.test(query) &&
           /\b(?:conflicting|differ\w*|doesn.t match|don.t match|disagree\w*|mismatch\w*)\b/.test(query))pick=4;
        else if(bundle && /\b(?:cable car|admission|tickets?)\b/.test(query) &&
           /\b(?:toboggan|slide|city return|round trip)\b/.test(query))pick=0;
        const line=tourLines[pick];
        const idx=line?.group?.parts.findIndex(([e])=>e.includes(line.opening));
        if(idx>=0)return ordered(line.group,idx);
      }
      // Keep a question about custody distinct from a claim of available storage.
      const baggage=/\b(?:lockers?|luggage|baggage|backpacks?|bags?|storage|hinges?)\b/.test(query);
      if (baggage) {
        const needle=raw.trim().toLowerCase();
        const exact=bags?.parts.findIndex(([en])=>en.toLowerCase()===needle);
        if (exact>=0)return ordered(bags,exact);
        const facility=/\b(?:lockers?|storage|left luggage|store)\b/.test(query);
        const elsewhere=/\b(?:badaling|jinshanling|universal|disneyland|simatai|hotel|airport|pek|pkx|railway station|train station)\b/.test(query);
        if (facility && /\b(?:airport|terminal)\b/.test(query) && /\b(?:on the way back|stop at|stop by)\b/.test(query)) {
          const first=airport?.parts.findIndex(([en])=>en.includes('My bags are in storage at the'));
          if (first>=0)return ordered(airport,first);
        }
        if (facility && (elsewhere || /\b(?:live|real time|availability now)\b/.test(query)))return [];
        let pick=-1;
        if (/\b(?:per bag|per locker|locker fees?|storage fees?|storage price)\b/.test(query) ||
            (facility || /\bcollection\b/.test(query)) && /\b(?:fees?|price|cost|charges?)\b/.test(query))pick=2;
        else if (facility && /\b(?:hinges?|inside|internal|usable|interior)\b/.test(query))pick=0;
        else if (/\b(?:collection deadline|bag in hand|in line|queue before|finish collecting)\b/.test(query))pick=1;
        else if (/\b(?:same car|keep|custody|looks? after|leave (?:my |the )?bags? in)\b/.test(query))pick=3;
        else if (/^lockers?$/.test(query))pick=4;
        if (pick>=0) {
          const first=bags?.parts.findIndex(([en])=>en.includes(bagLines[pick]));
          if (first>=0)return ordered(bags,first);
        }
      }
      if(/\bbuffets?\b|\ball you can eat\b/.test(query)){
        if(!buffet || /\b(?:dinner|breakfast|hotel|airport|badaling|jinshanling|simatai|shanghai|forbidden city|menu pdf)\b/.test(query))return [];
        const pick=/\b(?:clos(?:e|es|ing)|clear(?:ed)?|stay|seated|sit|counter|finish|last serving)\b/.test(query)?5:
          /\b(?:open(?:s|ing)?|start|admission|enter|entry)\b/.test(query)?4:
          /\b(?:include[ds]?|pay|extra|price|fee|cost|charge)\b/.test(query)?1:
          /\b(?:shuttle|where|location|map|find)\b/.test(query)?3:
          /\b(?:before|after|order|when do we eat|when is lunch)\b/.test(query)?2:0;
        return ordered(buffet,pick);
      }
      if(/\bself service kiosk\b/.test(query))return [];
      if (/\b(?:audio ?(?:guides?|tours?)|offline commentary|audio devices?)\b/.test(query)){
        if (/\b(?:badaling|jinshanling|simatai|forbidden city|podcast|audiobook)\b/.test(query))return [];
        const pick=/\b(?:return|due back|drop off)\b/.test(query)?5:
          /\b(?:price|cost|fee|deposit|how much|free)\b/.test(query)?4:
          /\b(?:tower|towers|route|cover|stretch)\b/.test(query)?3:
          /\b(?:offline|download|internet|data)\b/.test(query)?2:
          /\b(?:rent|rental|phone|app|device|park)\b/.test(query)?1:0;
        return ordered(audio,pick);
      }
      if (/\b(?:stamps?|stamping|postmarks?)\b/.test(query)){
        if (/\b(?:passport|visa|immigration|airport|album|badaling|jinshanling)\b/.test(query))return [];
        if (/postage stamp/.test(query)&&!/souvenir|notebook/.test(query))return [];
        const pick=/postmark/.test(query)?5:
          /postage/.test(query)?4:
          /\b(?:closing|closes?|hours?|latest|late|until)\b/.test(query)?3:
          /\b(?:gate|inside|outside)\b/.test(query)?2:
          /\b(?:fee|cost|free|buy|purchase|pay|price)\b/.test(query)?1:0;
        return ordered(ink,pick);
      }
      // Scope checks use the original wording. "Weather closures" and "pickup
      // address" have useful questions, while a forecast or a pin does not.
      if (/\b(?:pdf|forecast|buffet|audio ?guide|audiobook)\b/.test(query))return [];
      // These four questions depend on the ticket type and the direction of travel.
      // Avoid matching a ticket window for the train, a ride or a different site.
      const ticketQuery = /\b(?:tickets?|admission|vouchers?)\b/.test(query);
      if(ticketQuery && /\b(?:badaling|forbidden city|jinshanling|simatai|train station|airport shuttle)\b/.test(query))return [];
      if(/\b(?:tobog+an|slide) (?:ride )?up\b/.test(query))return [];
      const buyPair = /\b(?:cable ?car|cabin)\b/.test(query) && /\b(?:tobog+an|slide)\b/.test(query)
        && /\b(?:separate|separately|one way)\b/.test(query)
        && /(?:cable ?car|cabin) up/.test(query)
        && /(?:tobog+an|slide) down/.test(query);
      const alreadyBooked = /\b(?:admission|entry)\b/.test(query) && /\bshuttles?\b/.test(query)
        && /\b(?:total|price|how much|cost)\b/.test(query)
        && /\b(?:coach|whole group|the group)\b/.test(query);
      const atGate = ticketQuery && !/\b(?:cable ?car|tobog+an|shuttle|slide|train|coach|bus|chair ?lift|airport)\b/.test(query);
      const last = /\b(?:last ticket sale|sales? (?:end|close|cutoff)|how late can i buy|last time i can buy)\b/.test(query);
      const windowSale = /\b(?:walk ins?|new tickets?|only exchange|exchange only)\b/.test(query);
      const pick = buyPair?3:alreadyBooked?2:atGate&&last?1:atGate&&windowSale?0:-1;
      if(pick>=0){
        const group = sections.find(s=>s.id===['advance','gate','family','cable'][pick]);
        const first = group?.parts.findIndex(([en])=>en.includes(ticketLines[pick]));
        if(first>=0)return ordered(group,first);
      }
      const all=tokens(query
        .replace(/\byi song lou\b/g,'yisonglou')
        .replace(/\bticket window\b/g,'ticket office')
        .replace(/\bdriver arrangements\b/g,'private driver')
        .replace(/\bgolden week\b/g,'holiday')
        .replace(/\b(?:elderly|senior|older (?:people|adults|visitors))\b/g,'seniors')
        .replace(/\b(?:difficulty|difficult|strenuous)\b/g,'steep')
        .replace(/\b(?:east (?:or|vs|and) west|west (?:or|vs|and) east)\b/g,'route')
        .replace(/\b(?:travel|journey|driving) time\b/g,'timing')
        .replace(/\bhow long (?:does it take )?to (walk|hike)\b/g,'$1 route')
        .replace(/\b(?:entrance|entry) fees?\b/g,'ticket fee')
        .replace(/\b(?:ticket (?:office|counter)|box office)\b/g, /chair ?lift|cable ?car|toboggan/.test(query) ? 'ticket office' : 'admission advance')
        .replace(/\bneed (?:a |an )?tickets?\b/g,'admission ticket'));
      // A village name by itself is not a request for the Xinying stop.
      if (/^(?:(?:beijing )?mutianyu village|village)$/.test(query))return [];
      if (/\b(?:h ?36|xin ?ying)\b/.test(query))all.push('xinying');
      if (/\b(?:crossing|crosswalk|cross the (?:street|road))\b/.test(query))
        all.push('cross','opposite','side');
      if (/\bshuttles?\b/.test(query)) {
        if (/\bqianmen\b/.test(query))all.push('qianmen','cover','inside');
        if (/\b(?:taxi|didi|ride hailing)\b/.test(query))all.push('driver','drop','out');
        if (/\b(?:next|full)\b/.test(query) && !/when full/.test(query))all.push('fills','next','join');
      }
      if (!all.length && /\b(?:from beijing|beijing to)\b/.test(query))all.push('getthere');
      if (all.length && all.every(x=>['address','location','distance','far','km','miles'].includes(x)))return [];
      if (/\bweather\b/.test(query)&&all.every(x=>['today','weather','tomorrow','current','now'].includes(x)))return [];
      if (/\bofficial (?:web ?site|site)\b/.test(query)&&!all.some(x=>['error','failed','refund','confirmation','cancel','change','reschedule'].includes(x)))return [];
      if (all.includes('distance') && all.includes('tower'))all.push('walk','route');
      if (all.includes('layover'))all.push('airport');
      if (/\b(?:airport|terminal) lounges?\b/.test(query))return [];
      // A locker opening can mean the aperture or the time service begins.
      const storage=/\b(?:lockers?|bags?|backpacks?|luggage|baggage|storage)\b/.test(query);
      if (storage && !/\b(?:airport|train|flight)\b/.test(query)) {
        if (/\b(?:hours?|closes?|closing|opens|last pickup|latest collection)\b/.test(query)) {
          all.push('storage','hour','collect','must');
        } else if (/\b(?:size|dimensions?|width|height|depth|opening|\d+\s*(?:l|litres?|liters?))\b/.test(query)) {
          all.push('locker','wide','deep','high');
        }
      }
      if (all.includes('duck') && all.some(x=>['airport','daxing','security','terminal'].includes(x))) {
        all.push('roast','security','restaurant','departure');
      }
      if (all.includes('didi') && /\b(?:less|below|under|budget|round trip (?:fare|price))\b/.test(query)) {
        all.push('budget','extras','below','total','fare');
      }
      if (/\btrip\.com\b/.test(query) && !/\b(?:refund|cancel|exchange|missing|change|error|failed|voucher)\b/.test(query)) {
        all.push('company','operates','itinerary','selected');
      }
      if (all.includes('chairlift') && all.includes('office'))all.push('bottom','top');
      if (all.includes('bus') && all.some(x=>['cancelled','canceled','cancellation'].includes(x))) {
        all.push('transfer','cancelled','refund','shuttle');
      }
      if (all.includes('didi')&&all.includes('pickup'))all.push('hailing','point');
      if (all.includes('didi')&&all.includes('wait')&&all.includes('late'))all.push('latest','stop','car');
      if (all.includes('backup')&&all.includes('bus'))all.push('latest','car','stop');
      if (/\b(?:free time|time (?:alone|on (?:my|our) own)|independent time)\b/.test(query)
          && /\b(?:guided walk|guide|guided tour|commentary)\b/.test(query)) {
        all.push('own','rejoin','commentary');
      }
      // A place name alone does not specify a route. Unqualified hours
      // at a named attraction usually mean opening hours.
      if (/\bmutianyu\b/.test(query) && all.length===1){
        if (all[0]==='section')return [];
        if (all[0]==='hour' && /\bhours\b/.test(query))all.push('open');
      }
      // A hotel pickup is within scope. Finding a hotel, booking a train or
      // choosing between sections of the Wall needs a different guide.
      if (/\b(?:where to stay|places to stay|where (?:can|should) (?:we|i) stay)\b/i.test(raw))return [];
      if (all.some(x=>['jiankou','jiankuo','badaling','baidaling','jinshanling','jinshaling','jianshaling','simatai',
          'huanghuacheng','gubeikou','stamps','photographer','photographers','overnight','night','nighttime',
          'accommodation','hostel','hotels','contact','hotline'].includes(x)))return [];
      // Limit rail suggestions to the mapped Yanqihu connection. Keep booking,
      // fares, live schedules and unrelated journeys out of the phrase search.
      const cityChoice=/\bqing ?he\b/.test(query) && /\bbeijing north\b/.test(query);
      const between=/\bhuairou north\b/.test(query) && /\byanqi ?hu\b/.test(query);
      const terminus=/\bh ?24\b/.test(query) && /\b(?:huanghuazhen lukou|terminus)\b/.test(query);
      const catch80=/\bh ?24\b/.test(query) && /\bh ?80\b/.test(query)
        && /\b(?:catch|how early|when|what time)\b/.test(query)
        && !/platform|h ?80 (?:to|then) h ?24/.test(query);
      const onRail=cityChoice || terminus || /\b(?:trains?|railway|rail|yanqi ?hu|h ?80)\b/i.test(query);
      if(onRail){
        if(!rail || /\b(?:tickets?|fares?|book(?:ing)?|cost|price|buy|timetable|schedule|shanghai|xian|xi an|airport|subway|metro|live|tracker)\b/.test(query))return [];
        // The last-bus phrase is only for the return to the railway station.
        const lastRide=/\blast (?:bus|h ?80)\b/.test(query);
        if(lastRide && /\b(?:from yanqi ?hu|to yujiayuan)\b/.test(query))return [];
        const focus=cityChoice?'Do I board this train at Beijing':between?'Does this train stop at Yanqihu between':terminus?'Is this when the H24 leaves Huanghuazhen':catch80?'When should I be at the Mutianyu':'';
        if(focus){
          const first=rail.parts.findIndex(([en])=>en.includes(focus));
          if(first>=0)return ordered(rail,first);
        }
        const terms=tokens(query.replace(/\byanqi hu\b/g,'yanqihu').replace(/\bh 80\b/g,'h80'));
        const transfer=query.replace(/\bh (24|80)\b/g,'h$1').match(/(h24|h80)(?:\s*(?:to|then|onto|→)\s*)(h24|h80)/);
        const parts=rail.parts.map(([en],i)=>{
          const words=new Set(tokens(en));
          let score=terms.reduce((a,t)=>a+(words.has(t)?1:0),0);
          if(lastRide&&en.includes('last bus'))score+=10;
          if(/gate clos|stop checking/.test(query)&&en.includes('gate close'))score+=10;
          if(/\bwalk/.test(query)&&en.includes('walk from'))score+=8;
          if(/\bboard\b/.test(query)&&en.includes('Where do I board'))score+=4;
          if(/\btoday\b/.test(query)&&en.includes('today'))score+=6;
          if(/\b(?:train|trains|rail|railway)\b/.test(query)&&en.includes('Does this train stop at Yanqihu?'))score+=2;
          if(transfer && transfer[1]!==transfer[2] && en.includes('I just got off the '+transfer[1].toUpperCase()))score+=10;
          return {i,score};
        });
        parts.sort((a,b)=>b.score-a.score);
        return [{id:rail.id,score:parts[0].score,indices:parts.map(p=>p.i)}];
      }
      if(all.includes('hotel')&&!all.some(x=>['pickup','dropoff','car','didi','transfer','driver','package','back','tour','bus'].includes(x)))return [];
      // Keep the direction explicit. A ride to the bus, a missed bus and a
      // transfer from the bus to a car require different questions.
      if(car && !/\b(?:last|back|return|backup|miss(?:ed)?|shuttle|fares?|price|budget|cost|airport|hotel)\b/.test(query)){
        const taxi=/\b(?:taxi|cab|di ?di|ride hailing)\b/.test(query);
        const off=/\bdrop ?off\b/.test(query);
        const stop=/\bhuairou bei ?dajie\b/.test(query);
        const transfer=/\b(?:di ?di|taxi|cab) after (?:the )?(?:bus )?916\b|\b916(?: express)? (?:to|then) (?:a )?(?:taxi|cab|di ?di)\b/.test(query);
        const arrive=taxi && off && /mutianyu/.test(query);
        const toStop=/\bto huairou\b/.test(query);
        if(arrive || transfer || (stop && !off && !toStop && (taxi||/\bpick ?up\b/.test(query)))){
          const first=car.parts.findIndex(([en])=>en.includes(arrive?'For a ride from here to Mutianyu':'If I get off the bus at'));
          if(first>=0)return ordered(car,first);
        }
      }
      const localBus=/\b(?:h ?24|916)\b/.test(query);
      if(localBus && /\b(?:live|real time|tracker|tracking)\b/.test(query))return [];
      if(/\b(?:regular|local|ordinary) 916\b/.test(query)&&
         /\b(?:arrival|arrive|reach|next)\b/.test(query))return [];
      if(localBus && !/\b(?:fare|pay|alipay|last|cost|price|ticket|taxi)\b/.test(query)){
        const express=/\b916 (?:express|fast)\b/.test(query);
        const hub=/\bdong ?zhi ?men\b/.test(query);
        const next=/\b(?:next|later|miss|missed|missing)\b/.test(query);
        const arriving=/\b(?:reach|arriv(?:e|es|al)|traffic|get to)\b/.test(query);
        const wall=/\b(?:mutianyu|wall|yujiayuan)\b/.test(query);
        // Do not substitute the wrong end of a route for a requested arrival.
        const otherEnd=/\b(?:reach(?:es)?|get to|arriv(?:e|es|al)(?: at| in)?) (?:yujiayuan|huairou)\b/.test(query);
        const outward=/\b(?:from|leav(?:e|ing)|depart(?:s|ing)?(?: from)?) (?:dong ?zhi ?men|yujiayuan)\b|\bdong ?zhi ?men wai\b/.test(query);
        if((next||arriving||/\b(?:late|departure)\b/.test(query)) && (outward||otherEnd))return [];
        let pick=-1;
        if(express && hub && arriving && !/\bfrom dong/.test(query))pick=2;
        else if(express && next && !/\bfrom dong/.test(query))pick=1;
        else if(!express && /\bh ?24\b/.test(query) && wall &&
                (arriving || /\b(?:early|late|window|delayed)\b/.test(query)))pick=0;
        if(pick>=0){
          const group=sections.find(s=>s.id===(pick===1?'change':'return'));
          const first=group?.parts.findIndex(([en])=>en.includes(routeLines[pick]));
          if(first>=0)return ordered(group,first);
        }
      }
      if(termsOnlyTicket(all)){
        if(all.length>1)all.splice(0,all.length,'ticket','admission','price');
        else all.push('admission','advance');
      }
      if(all.includes('whole')&&all.includes('fish')&&all.length===2)all.push('total');
      if(all.includes('fish')&&all.some(x=>['price','cost','total'].includes(x))){
        if(!all.includes('total'))all.push('total');
        if(all.includes('whole'))all.splice(all.indexOf('whole'),1);
      }
      if(/\b(?:way|ways|route) to (?:get|travel|go) to\b/i.test(raw))all.push('transport','public');
      const matches=[];
      const terms=all.filter(t=>vocab.has(t));
      if(!terms.length)return [];
      for (const item of data) {
        const hits=terms.filter(x=>item.words.has(x));
        if(!hits.length)continue;
        const weight=x=>Math.log(1+data.length/(vocab.get(x)||1))*
          (terms.length>1&&['price','cost','fee'].includes(x)?0.45:1);
        const headings=hits.reduce((v,x)=>v+weight(x)*(item.title.has(x)?2:item.tags.has(x)?1.7:0),0);
        const ranks=item.parts.map((p,i)=>({i,score:hits.reduce((v,x)=>v+weight(x)*(p.text.has(x)?1:0),0)}));
        // An adjacent phrase beats the same words spread across a different question.
        const exact=raw.trim().toLowerCase();
        for(const rank of ranks){
          const p=item.parts[rank.i];
          if(rank.score&&exact.length>3&&exact.includes(' ')&&p.en.includes(exact))rank.score+=2;
        }
        ranks.sort((a,b)=>b.score-a.score);
        const best=ranks[0].score;
        if (!headings && !best) continue;
        matches.push({id:item.id,score:headings+best+hits.length*.4,indices:ranks.filter(row=>!best||row.score>=best*.5).map(row=>row.i)});
      }
      matches.sort((a,b)=>b.score-a.score);
      return matches.filter(r=>r.score>=matches[0].score*.3).slice(0,6);
    };
  }
  if(typeof module!=='undefined' && module.exports && typeof document==='undefined'){
    module.exports={compile,tokens};return;
  }
  const by=id=>document.getElementById(id);
  const container=by('question-groups'), term=by('term'), card=by('card');
  const sections=Array.from(container.querySelectorAll('details'),node=>{
    const rows=Array.from(node.querySelectorAll('li'));
    const parts=rows.map(row=>{
      const en=row.querySelector('.meaning').textContent;
      if(typeof card.showModal==='function'){
        const btn=document.createElement('button');
        btn.type='button';btn.className='enlarge';btn.textContent='Show large';
        btn.setAttribute('aria-label','Enlarge question. '+en);
        btn.addEventListener('click',()=>{
          by('display-en').textContent=en;card.showModal();
        });
        row.append(btn);
      }
      return [en];
    });
    return {node,rows,parts,id:node.id,tags:node.dataset.tags,title:node.querySelector('.topic').textContent};
  });
  const search=compile(sections);
  function display(){
    const q=term.value.trim();
    const results=q?search(q):sections.map(s=>({id:s.id,indices:s.rows.map((_,i)=>i)}));
    let count=0;
    for(const s of sections) s.node.hidden=true;
    for(const [rank,result] of results.entries()){
      const {node,rows}=sections.find(s=>s.id===result.id);
      node.hidden=false;
      node.open=!!q && rank===0;
      container.append(node);
      const list=node.querySelector('ul');
      for(const row of rows) row.hidden=true;
      for(const index of result.indices){rows[index].hidden=false;list.append(rows[index]);count++;}
      node.querySelector('.found').textContent=result.indices.length;
    }
    by('matches').textContent=!count?'No match in these day-trip questions. Try a short topic such as “shuttle” or clear the search to browse.':
      count+(count===1?' question in ':' questions in ')+results.length+(results.length===1?' topic':' topics');
    by('other-guides').hidden=!!count;
  }
  function openTopic(){
    const s=sections.find(x=>x.id===location.hash.slice(1));
    if(!s)return;
    term.value='';display();s.node.open=true;s.node.scrollIntoView({block:'start'});
  }
  by('close-card').addEventListener('click',()=>card.close());
  by('reset').addEventListener('click',()=>{term.value='';display();term.focus();});
  term.addEventListener('input',e=>{if(!e.isComposing)display();});
  term.addEventListener('compositionend',display);
  for(const btn of document.querySelectorAll('.examples button')){
    btn.addEventListener('click',()=>{term.value=btn.textContent;display();});
  }
  window.addEventListener('hashchange',openTopic);
  by('finder').hidden=false;
  display();openTopic();
})();
