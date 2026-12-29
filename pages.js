/* Navigation for the compact Beijing edition. Search history stays on this page. */
(function(){
  'use strict';
  // Match common trip questions before the full subject index. Everything runs offline.
// Interpret a short query in the current destination before suggesting a Wall trip.
  function palaceShortcut(q,onPalace,onMeal){
    const named=/\b(forbidden city|forbiden city|palace museum|meridian gate|wumen|tian ?an ?men|shenwumen|donghuamen|gugong)\b/.test(q);
    const park=/\b(jing ?shan|wanchun pavilion|coal hill)\b/.test(q);
    const wallPlace=/\b(mutianyu|great wall|badaling)\b/.test(q);
    const other=/\b((?:old )?summer palace|yi ?he ?yuan|yuan ?ming ?yuan|temple of heaven|lama temple|yonghegong|beihai(?: park)?|ming tombs|tian ?tan|national museum|universal studios|shanghai|terracotta (?:army|warriors)|simatai|jin ?shan ?ling|jian ?kou|huang ?hua ?cheng|gu ?bei ?kou|ju ?yong ?guan|gu ?bei water town)\b/.test(q);
    // Avoid turning other attractions into a Wall tour, Wall lunch or Wall day plan.
    // Keep the earlier transport prompts and explicit two-stop itinerary lookup.
    if(other){
      // A single-destination Summer Palace visit. Preserve transfers and other parks.
      const garden=q.trim();
      if(/\b(?:summer palace|yi ?he ?yuan)\b/.test(garden)&&
         !/\b(?:old|former|yuan ?ming ?yuan|forbidden|palace museum|gugong|mutianyu|wall|badaling|beihai|jing ?shan|tian ?an ?men|temple|airport|hotel|driver|reservation|pickup|pick up|station or|or bei ?gong ?men|book for|tour|guide fee|shanghai|jin ?shan ?ling|simatai|train station|transfer|universal|layover|food|restaurant|lunch)\b/.test(garden)){
        const dest=(key,label)=>['summer-palace.html#'+key,'Summer Palace · '+label];
        if(/\b(?:wechat|passport|senior|child|children|kids|cash|visa|mastercard|counter|window|online|buy|purchase|phone)\b/.test(garden))return dest('passport','buying tickets at a gate');
        if(/\b(?:opens?|opening|closing|closes?|last entry|monday|hours of operation)\b/.test(garden))return dest('hours','hours and last entry');
        if(/\b(?:ticket|tickets|combined|combo|pass|price|cost|costs|fee|fees|how much|through|admission)\b/.test(garden))return dest('tickets','compare ticket prices');
        if(/\b(?:gate|gateways|subway|metro|line 4|north|east|walk|route|beigongmen|xiyuan|boat|ferry|enter|exit)\b/.test(garden))return dest('walks','gates and subway stops');
        if(/^(?:(?:beijing|the|visit|half day at the|half day|how long (?:at|in) (?:the )?) )?(?:summer palace|yi ?he ?yuan)(?: (?:in )?beijing)?(?: (?:half day|itinerary|guide|3 hours|5 hours|how long|in (?:three|five|3|5) hours))?$/.test(garden)||/^how long (?:at|in) (?:the )?summer palace$/.test(garden))return dest('main','three or five hours');
      }
      const station=/^(?:do you mean )?(?:the )?north gate of (?:the )?summer palace or bei ?gong ?men (?:subway |metro )?station$/;
      const pickup=/^which summer palace gate is (?:closest|nearest) to (?:the place on )?(?:our|my|the) (?:reservation|booking)$/;
      const twoStops=/^(?:can (?:i|we) (?:visit|see) )?(?:(?:mutianyu|the great wall) (?:and|then|to) (?:the )?summer palace|(?:the )?summer palace (?:and|then|to) (?:mutianyu|the great wall))(?: in (?:one|a) day)?$/;
      if(station.test(q.trim())||pickup.test(q.trim())||twoStops.test(q.trim()))return null;
      return [null,'No matching guide for that destination. Try a different place.'];
    }
// Two full days need a different plan from a same-day transfer.
    const museum=/\b(forbidden city|forbiden city|palace museum|gugong)\b/;
    const query=q.trim().replace(/ in beijing$/,'');
// Family admissions only. A dining, tour, date or transport question needs its own answer.
    const familySubject=query.replace(/\b(?:the )?(?:forbidden city|forbiden city|palace museum|gugong)\b/g,'museumsite');
    const familyTopic=/^(?:museumsite (?:for foreigners )?)?(?:(?:foreign )?(?:kids?|child|children|childrens|family) (?:admission|tickets?|discounts?|ticket prices?|admission tickets?|ticket discounts?)|(?:tickets?|discounts?) for (?:foreign )?(?:kids?|children)|do (?:foreign )?(?:children|kids) (?:need (?:a )?(?:museumsite )?(?:tickets?|reservations?)|have to pay|get in free)|are (?:foreign )?(?:kids|children) free)(?: (?:at|for|to|in) museumsite)?$/;
    if((museum.test(query)||onPalace)&&familyTopic.test(familySubject))
      return ['forbidden-city.html#family-tickets','Children’s tickets · free entry, student ID and family costs'];
    if(wallPlace&&museum.test(query)&&/\b(two|2) (?:full )?days?\b/.test(query)){
      const pair=query.replace(/\b(?:the )?(?:forbidden city|forbiden city|palace museum|gugong)\b/g,'museumsite')
        .replace(/\b(?:the )?(?:mutianyu(?: great wall)?|great wall(?: at mutianyu)?)\b/g,'wallsite')
        .replace(/^(?:(?:can|should|could) (?:i|we|you) |how (?:can|do) (?:i|we) |how to )?(?:visit|see|do) /,'')
        .replace(/^(?:beijing )?(?:two|2) (?:full )?days?(?: in beijing)?(?: itinerary)?(?: for| to visit| to see)? /,'')
        .replace(/ (?:in |over |on )?(?:two|2) (?:full )?days?(?: itinerary)?$/,'');
      if(/^(?:museumsite (?:and |plus )?wallsite|wallsite (?:and |plus )?museumsite)$/.test(pair))
        return ['forbidden-city.html#two-days','Two days · Forbidden City and Mutianyu'];
      return [null,'Try “Forbidden City and Mutianyu in two days” for two separate visits.'];
    }
    if(wallPlace)return null;
    const foodGuide='forbidden-city-lunch.html';
    const context=onPalace&&!named&&!park;
    if(!park&&(museum.test(query)||context)){
      const words=query.replace(/\b(?:the )?(?:forbidden city|forbiden city|palace museum|gugong)\b/g,'museumsite');
      const task=words.replace(/^museumsite /,'').replace(/ (?:in|inside|at|within) museumsite$/,'');
      if(/^(?:(?:can|could) (?:i|we|you) (?:have|find|get|buy|eat) (?:lunch|food|a meal)|is (?:lunch|food) available)(?: inside)?$/.test(task))
        return [foodGuide,'Lunch inside the Forbidden City · food and exit rules'];
      if(/^(?:lunch|meal|food)(?: time)? (?:planner|calculator|tool)$/.test(task))
        return [foodGuide+'#meal-planner','Check lunch against your entry time'];
      if(/^(?:can|should) (?:i|we|you) (?:eat|have lunch) before (?:my|our|a|the) (?:morning|afternoon) (?:entry|ticket|slot)$/.test(task))
        return [foodGuide+'#limits','Eat first or scan first?'];
      if(onMeal&&/^(?:lunch|food|food map|where to eat)$/.test(query))
        return [foodGuide+'#food','Find food on the museum map'];
    }
    const wall=/\b(cable car|toboggan|chairlift|shuttle|coach|tower|bus|private car|driver|slide)\b/.test(q);
    const north=/\b(shenwumen|north(?:ern)? (?:gate|exit))\b/.test(q);
    const leaving=/\b(where (?:should i )?go|where to|what next|next|after|across|opposite|hill|view|sunset)\b/.test(q);
    const meal=/\b(dinners?|breakfast|lunch|food|restaurants?|eat|eating|dining|dine|meals?|supper|snacks?|cafes?|afternoon tea)\b/.test(q);
    const palace=named||(onPalace&&!wall);
    function go(section,label){return ['forbidden-city.html'+(section?'#'+section:''),label]}
// Route map and rule questions separately from a paid evening activity.
    const lunch=/\b(lunch(?:es)?|food|restaurants?|eat|eating|dining|dine|meals?|snacks?|water|drinks?|ice (?:house|cellar) menus?)\b/.test(q);
    const inside=/\b(forbidden city|forbiden city|palace museum|gugong)\b/.test(q);
    // Match whole questions only. A time, budget or other added qualifier needs separate evidence.
    const subject=q.trim().replace(/\b(?:the )?(?:forbidden city|forbiden city|palace museum|gugong)\b/g,'museumsite');
    const short=subject.replace(/^museumsite /,'').replace(/ (?:in|inside|at|into|to|within) museumsite$/,'');
    const location=/^(?:(?:(?:is there|are there|where (?:is|are)) (?:any |a |the )?|where (?:can|should|do) (?:i|we) (?:find|have|get) )?(?:food|eating places|lunch|restaurants?|snacks?|dining|food map|food and drink|places to eat)|where (?:to|(?:can|do|should) (?:i|we)) (?:eat|dine)(?: lunch)?|can (?:i|we) (?:eat|eat lunch|have lunch))(?: inside)?$/.test(short);
    const rules=/^(?:(?:can (?:i|we) (?:bring|take|carry|pack|store|check) (?:my |our |a )?|(?:is|are) )?(?:packed (?:food|lunch)|food|snacks?|water(?: bottles?)?|bottled water)(?: allowed| inside| in luggage storage)?|can (?:i|we) (?:eat|drink) in (?:the )?exhibition halls?)$/.test(short);
    const returnQuestion=/^(?:are there (?:any )?restaurants? (?:in|inside) museumsite or )?(?:can (?:i|we) )?(?:(?:re ?enter|return to|get back in|come back)(?: museumsite)? after (?:having |eating )?lunch(?: outside)?|leave(?: museumsite)? for lunch and (?:come back|re ?enter|get back in))$/.test(subject.replace(/^museumsite /,''));
    if(lunch&&!park&&!wall&&(inside||(onPalace&&!named))&&(location||rules||returnQuestion))
      return go('lunch','Lunch inside · food map and exit rules');
    // Only complete, positive questions about eating AFTER a visit can suggest this section.
    // Extra qualifiers, negations and questions about eating inside must not turn into offers.
    if((meal||lunch)&&(palace||park||/\b(hutongs?|palace|museum)\b/.test(q))){
      const explicit=/^(?:(?:where (?:can|should) (?:i|we) (?:have|eat|get)|where to (?:have|eat|get)) )?(?:dinner|supper|an evening meal) after (?:visiting )?(?:the )?(?:forbidden city|palace museum|gugong)$/.test(q.trim());
      const local=onPalace&&/^(?:dinner|supper) after (?:my|our|the) (?:visit|palace visit|museum visit)$/.test(q.trim());
      if(explicit||local)return go('evening','Dinner after the visit · separate, optional outing');
      return [null,'We have not verified a dining option for this request.'];
    }
    if(park||(palace&&north&&leaving&&!/\b(enter|entrance)\b/.test(q)))return go('after','North gate to Jingshan Park · tickets and hours');
    if(!palace)return null;
// Museum admission only. Keep operator refunds, rides and other gate rules separate.
    if(!wall && !park && !meal && (museum.test(query) || (onPalace && !named))){
      const ticketTask=subject.replace(/\bmuseumsite\b/g,'').replace(/\s+/g,' ').trim();
// Match the visitor's task, not every mention of a gate, payment or passport.
      const international=ticketTask.replace(/\bon site\b/g,'onsite').replace(/\bwe chat\b/g,'wechat')
        .replace(/\b(?:the )?foreign (?:visitors?|tourists?)\b/g,'foreigners')
        .replace(/\b(?:entry |admission )?tickets?\b/g,'ticket').trim();
      const explicit=museum.test(query);
      const core=international.replace(/\s+(?:at|for|to|in)$/,'').replace(/^(?:at|for|in) /,'');
      if(explicit||!onMeal){
        const payment=/^(?:can (?:i|we|you|foreigners) |how (?:can|do) (?:i|we) |how to )?(?:book|buy|pay(?: for)?|purchase)(?: (?:a |my |the )?ticket)? (?:without wechat|onsite|at the (?:gate|counter)|(?:using|by|with) (?:a |my |an )?(?:(?:foreign|international|overseas) )?(?:credit |bank )?card)$/.test(core);
        const method=/^(?:onsite payment|(?:foreign|international|overseas) (?:bank |credit )?cards?|(?:does (?:it |the museum )?|do (?:you|they) )?accept (?:foreign|international) (?:bank |credit )?cards?)$/.test(core);
        const payThere=/\b(?:onsite|at the (?:gate|counter))$/.test(core);
        if(method||(payment&&(!payThere||/\bpay\b/.test(core))))
          return go('payment','Paying without WeChat · cards and booking status');
        const entry=/^(?:(?:where|how) (?:can|do|should) (?:i|we) (?:show|scan|present) (?:my|our|a|the) (?:original )?(?:foreign )?passports?|(?:where is (?:the )?)?(?:manual|passport) (?:ticket )?check(?:ing)?(?: (?:channel|lane|line))?)$/.test(core);
        if(entry)return go('passport-check','Show your passport · manual check at the Meridian Gate');
        if(/^(?:(?:onsite|walk up|walk in|same day) ticket|ticket (?:onsite|at (?:the )?(?:gate|counter)))(?: for foreigners)?$/.test(core)
            || /^(?:can (?:i|we|foreigners)|how (?:can|do) (?:i|we)) (?:buy|get|purchase) (?:a )?(?:onsite ticket|ticket onsite)(?: (?:as a foreigner|for foreigners))?$/.test(core))
          return go('sold-out','On-site tickets? Same-day sales and refund rules');
      }
      const scarce=/\b(sold out|fully booked|no tickets(?: left| available)?|waiting list|wait ?list|cancell?ed tickets?|tickets? (?:are )?(?:unavailable|cancell?ed))\b/.test(ticketTask);
      const changes=/\b(wrong (?:date|day|time|session|slot|ticket)|change (?:the |my |our |a )?(?:morning ticket|afternoon ticket|tickets?|date|day|time slot|session)|refunds?|no shows?|cancel(?:l?ing)? (?:the |my |our |a )?(?:tickets?|booking|reservation))\b/.test(ticketTask);
      const walkUp=/\b(buy|get|purchase)\b.*\b(tickets?|admission)\b.*\b(at (?:the )?(?:gates?|entrance|door|counter)|in person|on site|on the day|today)\b|\b(same day|walk up|walk in) tickets?\b/.test(ticketTask);
      // Only accept museum-admission language, even when the museum is named.
      const familiar=/^(?:a|the|an|and|are|am|is|its|all|were|was|my|our|i|we|you|it|they|if|what|when|why|which|can|could|should|where|how|do|does|did|have|has|not|want|any|will|now|still|there|beijing|at|by|to|of|for|from|in|on|before|after|with|out|up|as|today|tomorrow|yesterday|midnight|late|last|minute|morning|afternoon|next|ticket|tickets|sold|fully|book|booked|booking|no|show|shows|left|available|unavailable|waiting|list|wait|waitlist|cancel|cancelled|canceled|cancelling|canceling|refund|refunds|request|wrong|change|day|date|session|time|slot|reservation|buy|get|purchase|admission|gate|gates|entrance|door|counter|person|site|same|walk|foreign|foreigner|foreigners|passport|passports)$/;
      const inScope=museum.test(query) ? ticketTask.split(' ').every(word=>familiar.test(word)) : /^(?:(?:can|could|how (?:can|do)) (?:i|we) |how to |i |we |what if )?(?:(?:get |request )?a )?(?:(?:my|our|the) )?(?:(?:tickets? (?:are )?)?(?:sold out|fully booked|unavailable)|no tickets(?: left| available)?|waiting list|wait ?list|cancell?ed tickets?|cancel (?:my |our |a )?(?:ticket|tickets|booking|reservation)|(?:booked (?:the )?)?wrong (?:day|date|session)|refunds?(?: after midnight| today)?|no shows?|(?:buy|get) tickets? (?:at (?:the )?gate|today))$/.test(ticketTask);
      if(inScope && (scarce || changes || walkUp)) return go('sold-out','Sold out or booked the wrong day? Ticket and refund rules');
    }
    if(/\b(audio ?guides?|audio|headsets?|earphones?|headphones?)\b/.test(q))
      return go('audio-guide','Where to ask for an audio guide');
    if(/\b(passports?|website|online|sold out|refunds?|waiting list)\b/.test(q))
      return go('steps','Passport booking and ticket checks');
    if(/\b(guide[ds]?|tours?|docents?)\b/.test(q)){
      if(/\b(english|costs?|prices?|fees?|how much|rates?|charges?|group)\b/.test(q)&&
         !/\b(self guided|without|mandarin|chinese|french|spanish|japanese|german|italian)\b/.test(q))
        return go('english-tour','English guide fees by group size and duration');
      return go('guide','Visiting with or without a guide');
    }
    if(/\b(opening hours|hours?|costs?|prices?|fees?|seniors?|children|how much|last entry|entry time|entry window|admission)\b/.test(q))
      return go('fees','Entry windows and ticket prices');
    if(/\b(gates?|entry|exit|enter|square|tian ?an ?men|wumen|shenwumen|donghuamen)\b/.test(q))
      return go('gate','Entrance, exit and the square');
    if(/\b(book|booking|tickets?|release|time)\b/.test(q))
      return go('planner','When to book Forbidden City tickets');
    return named?go('','Forbidden City tickets and gates'):null;
  }

// A single reviewed Beijing dinner. Never send a dietary question to a car quote.
  function dinnerQuestion(words){
    // Apostrophes have already been stripped, including the one in Lost Plate’s.
    words=words.replace(/\blost ?plates?\b/g,'lost plate');
    const branded=/\blost ?plate\b/.test(words);
    const meal=/\b(?:food|dinner|hutong|culinary) (?:walking )?(?:tours?|walks?)\b/.test(words);
    if(!branded&&!meal)return null;
    const diet=/\b(?:vegetarians?|vegans?|gluten ?free|gluten|coeliac|celiac|dietary|allerg(?:y|ies)|meatless|plant based|without meat|no meat)\b/.test(words);
    if(!diet)return null;
    if(/\b(?:mutianyu|great wall|badaling|tickets?|museum|forbidden city|gugong|inside|lunch|breakfast|morning|restaurants?)\b/.test(words))return null;
    const out=[null,'Check dietary requests with the operator of your specific tour before booking.'];
    // Keep other operators, locations and unsupported questions out of this one example.
    if(!/\bbeijing\b/.test(words)||(!meal&&!/\b(?:evening|dinner)\b/.test(words)))return out;
    const allowed=/^(?:a|an|and|or|the|one|some|of|us|on|at|in|are|there|is|do|does|doesnt|dont|have|has|any|i|you|can|could|we|my|our|join|take|go|attend|book|beijing|food|culinary|hutong|walks?|walking|tours?|lost|plate|lostplate|s|evening|dinner|suitable|for|friendly|options?|meals?|serve|offer|accommodate|accept|with|to|as|request|requests|special|restrictions?|needs?|vegetarians?|vegans?|gluten|free|glutenfree|dietary|diets?|meatless|plant|based|no|without|meat)$/;
    if(!words.split(/ +/).every(word=>allowed.test(word)))return out;
    if(!branded&&/\b(?:lost|plate)\b/.test(words))return out;
    return ['forbidden-city.html#dinner-diet','Lost Plate Beijing evening walk · dietary limits'];
  }

// Match named museums, never the visitor's nationality or place of departure.
  function differentMuseum(value) {
    const words=String(value).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    return /\b(?:(?:hong ?kong|hk|taipei|taiwan|shenyang)(?:s)? (?:national |imperial )?palace museum|national palace museum|palace museum (?:in |of |at )?(?:hong ?kong|hk|taipei|taiwan|shenyang)|mukden palace|national museum of china)\b/.test(words);
  }

// Keep a two-day package distinct from a single ride to the Wall.
  function beijingPairIntent(value) {
    const q=String(value).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const day=/\b(?:two|2)(?: full)? days?\b/;
    const deal=/\b(?:tours?|packages?|operators?|tour companies|tour company|excursions?)\b/;
    if (!q || q.length>190) return '';
    if (/^(?:how (?:can|do|should) (?:i|we) spend |how to spend |what to do (?:with |in )?)?(?:beijing (?:for )?(?:two|2)(?: full)? days?(?: itinerary)?|(?:two|2)(?: full)? days?(?: itinerary)? (?:in |for )?beijing(?: itinerary)?)$/.test(q)) return 'two-days';
    if (/^(?:(?:a |best |private |guided )?beijing (?:two|2) days? (?:private |guided )?(?:tours?|packages?|tour packages?)|(?:a |best |private |guided )?(?:two|2) days? (?:beijing (?:private |guided )?(?:tours?|packages?|tour packages?)|(?:tours?|packages?|tour packages?) (?:of |in |to )?beijing))$/.test(q)) return 'tour-check';
    if (!deal.test(q)) return '';
    const palace=/\b(?:forbidden city|forbiden city|palace museum|gugong)\b/.test(q);
    const wall=/\b(?:mutianyu|huanghuacheng|great wall)\b/.test(q);
    const bothSections=/\bmutianyu\b/.test(q) && /\bhuanghuacheng\b/.test(q);
    const gap=/\b(?:cant|cannot|can not|couldnt|unable|fails?|wont|doesnt|sold out|unavailable|no tickets?|refund|misses|missed|already (?:have|bought|booked|got)|own (?:(?:forbidden city|forbiden city|palace museum|gugong) )?(?:tickets?|reservation|admission)|self booked|bring my|bring our|double charged|twice|existing|included|guaranteed)\b/.test(q);
    const pair=day.test(q);
    if (!pair && /\b(?:audio|museum guide|guided walk|english guide|english tour|central axis)\b/.test(q)) return '';
    if (!(palace && (pair || gap) || pair && bothSections)) {
      return pair && /\bbeijing\b/.test(q)?'unsupported':'';
    }
    // Decline other requests rather than invent coverage, prices or booking support.
    if (/\b(?:price|prices|cost|how much|cheap|recommend|best rated|book for me|layover|stopover|famil(?:y|ies)|kids?|child(?:ren)?|bab(?:y|ies)|toddlers?|infants?|youth|teens?|minors?|parents?|seniors?|elderly|elders?|older|ageing|aging|retired|retirees?|pensioners?|grand(?:parents?|ma|pa|mother|father)|mums?|moms?|fathers?|mothers?|dads?|aged?|[1-9]\d(?:s| years? old| yr old| yo)|mobility|accessible|disabilit(?:y|ies)|disabled|strollers?|years? old|wheelchairs?|pickup time|gluten|lunch|dinner|food|diet|allergies|shanghai|xian|xi an|chengdu|guangzhou|hong kong|badaling|summer palace|temple of heaven|national museum|airport|train|bus|one day|same day|1 day)\b/.test(q)) return pair?'unsupported':'';
    if (palace && gap && /\b(?:tickets?|admission|entry|reservations?|pass(?:es)?|sold out|refund)\b/.test(q)) return 'tour-check';
    if (pair && (bothSections || (palace && wall))) return 'tour-check';
    return '';
  }

// Never navigate to a pasted address. Even the museum's URL opens our address check.
  function palacePortalIntent(value){
    const typed=String(value).trim().toLowerCase();
    if(/^(?:https:\/\/)?bookingticket\.dpm\.org\.cn\/?$/.test(typed))return 'steps';
    const address=typed.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\\/g,'/');
    // Treat an internationalized hostname as an unverified address, never as a shortcut.
    if(!/\s/.test(address)&&/[^\x00-\x7F]/.test(address)){
      try{if(new URL('https://'+address).hostname.includes('.'))return 'address';}catch{}
    }
    if(/\bbookingtickets?[.-]|\bdpm\s*\.|\/\s*\/|^www\.|^(?:https?|ftp):|^[^\s/]+\.[a-z]{2,}(?:[/?#:]|$)/.test(address))return 'address';
    const line=typed.replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\bwe chat\b/g,'wechat');
    const q=line.replace(/\b(?:the )?(?:forbidden city|palace museum|gugong)\b/g,' PALACE ').replace(/\s+/g,' ').trim();
    if(!q.includes('PALACE'))return '';
    if(/^(?:(?:no|without) wechat (?:for )?PALACE(?: tickets?)?|PALACE(?: tickets?)? (?:with no|without|no) wechat|(?:can (?:i|we) |how (?:can|do) (?:i|we) |how to )?(?:buy|book|get|reserve) (?:tickets? (?:to|for) )?PALACE(?: tickets?)? without wechat)$/.test(q))return 'payment';
    const site=q.replace(/^(?:(?:what|where) is (?:the )?|(?:whats|wheres) (?:the )?)/,'').replace(/\b(?:official|the)\b/g,' ').replace(/\s+/g,' ').trim();
    if(/^(?:PALACE(?: (?:booking|ticketing|tickets?))? (?:url|portal|website|site|link)|(?:booking |ticketing |tickets? )?(?:url|portal|website|site|link) (?:for|to) PALACE(?: tickets?)?)$/.test(site))return 'steps';
    return '';
  }

  function palaceMapRequest(value){
    const raw=String(value);
    if(raw.length>160||/[:\/@#=]|www\.|\.[a-z]/i.test(raw))return false;
    const query=raw.toLowerCase().replace(/[?,!.()–—-]/g,' ').replace(/\s+/g,' ').trim();
    const q=query.replace(/\b(?:the )?(?:forbidden city|palace museum|gugong)\b/,'palaceplace');
    if(q===query)return false;
    const task=q.replace(/^(?:please )?(?:show me |where (?:can i find|is) |can i see |is there )?/,'')
      .replace(/^(?:an? |the )?/,'').replace(/^(?:beijing )?/,'').replace(/(?: (?:in )?beijing)?(?: in english)?$/,'');
    const wanted=task.replace(/\b(?:(?:official|english|interactive|visitor|tourist|gate|entrance|exit|route|service|walking|tour) ){0,3}maps?\b/,'maprequest');
    return wanted!==task&&/^(?:(?:(?:english|official) )?palaceplace maprequest|maprequest (?:of |for |inside )?palaceplace)$/.test(wanted);
  }
  function palaceSeniorFare(value){
    const raw=String(value).toLowerCase();
    if(/[\/@#:]|[a-z0-9]\.[a-z]/.test(raw))return false;
    const q=raw.replace(/[’']/g,'').replace(/60\s*\+/g,'60 plus ').replace(/[^a-z0-9]+/g,' ').trim();
    if(!/\b(?:forbidden city|palace museum)\b/.test(q))return false;
    if(!/\b(?:seniors?|pensioners?|elderly|older (?:adults?|visitors?|people)|60|sixty)\b/.test(q))return false;
    if(!/\b(?:tickets?|discounts?|price[sd]?|fares?|fees?|costs?|admission|rate[s]?|pay|half price|free|concessions?|qualify|eligible)\b/.test(q))return false;
    if(/\bchinese\b/.test(q.replace(/\bnon chinese\b/g,'')))return false;
    const words=/^(?:the|a|an|in|of|to|for|at|with|is|are|there|from|on|before|after|by|if|and|plus|or|both|my|our|we|i|it|what|how|much|where|can|could|do|does|who|when|will|be|as|only|any|one|two|2|59|60|sixty|over|above|under|age|aged|turn|turning|birthday|years?|old|older|elderly|adults?|seniors?|pensioners?|citizens?|visitors?|people|parents?|foreigners?|foreign|international|non|chinese|beijing|forbidden|city|palace|museum|china|passport[s]?|ticket[s]?|discount[s]?|prices?|fares?|fees?|costs?|entry|admission|rate[s]?|pay|half|free|concessions?|qualify|eligible|get|have|available|apply|applicable|include[s]?|buy|book|booking|visit|visiting|gallery|galleries|treasure|clocks?|proof|need|id)$/;
    return q.split(' ').every(w=>words.test(w));
  }
  function familyFoodWalk(value){
    const raw=String(value).toLowerCase();
    if(/[\/@#:]|[a-z0-9]\.[a-z]/.test(raw))return false;
    const q=raw.replace(/[’']/g,'').replace(/\blost ?plates?\b/g,'operator').replace(/[^a-z0-9]+/g,' ').trim();
    if(!/\bbeijing\b/.test(q)||!/\b(?:age limits?|minimum age|maximum age|kids?|child|children|childrens|famil(?:y|ies)|bab(?:y|ies)|infants?|toddlers?|teen(?:s|agers?)?|strollers?|pushchairs?|[0-9]{1,2} years? olds?)\b/.test(q))return false;
    if(!/\b(?:food (?:walking )?(?:tours?|walks?)|(?:dinner|evening food|hutong food) (?:walking )?(?:tours?|walks?))\b/.test(q)&&!(/\boperator\b/.test(q)&&/\b(?:tours?|walks?|evening|food|dinner)\b/.test(q)))return false;
    if(raw.includes('operator'))return false;
    const words=/^(?:a|an|for|of|in|after|with|and|or|the|who|what|when|how|much|many|old|olds|long|late|will|my|our|their|i|we|they|do|does|is|are|can|could|should|be|allowed|welcome|suitable|friendly|join|attend|go|on|bring|take|use|come|need|have|pay|full|price|prices|rates?|costs?|fees?|pricing|discounts?|tickets?|free|book|add|age|ages|limits?|minimum|maximum|start|finish|end|time|to|years?|[0-9]{1,2}|two|adults?|beijing|operator|hutong|food|dinner|evening|walking|walks?|tours?|kids?|child|children|childrens|families|family|baby|babies|infants?|toddlers?|teen(?:s|agers?)?|strollers?|pushchairs?)$/;
    return q.split(' ').every(s=>words.test(s));
  }
  function palaceBags(value,local){
    const text=String(value).toLowerCase();
    if(/[\/@:#]|[a-z0-9]\.[a-z]/i.test(text))return false;
    const line=text.replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const site=/\b(?:forbidden city|forbiden city|palace museum|gugong)\b/;
    if(!site.test(line)&&!local)return false;
    const q=line.replace(site,' ').trim();
    if(!/\b(?:luggage|baggage|suitcases?|backpacks?|rucksacks?|bags?|daypacks?|lockers?|carry ons?)\b/.test(q))return false;
    return q.split(/\s+/).every(word=>/^(?:a|an|any|the|one|two|both|and|or|too|together|after|before|at|by|for|from|in|into|inside|outside|near|of|on|to|with|there|here|is|are|can|could|does|do|i|my|me|our|we|us|you|your|it|they|have|has|no|not|up|off|visit|visiting|during|while|bring|carry|take|go|allowed|enter|entrance|exit|gate|north|east|meridian|beijing|museum|left|place|where|what|when|how|much|long|late|early|latest|time|times|hours?|open|close|free|pay|price|cost|transfer|store|storage|deposit|drop|check|claim|collect|collection|get|back|leave|pick|pickup|dropoff|large|small|big|oversized|size|inch|inches|[0-9]{1,2}|luggage|baggage|suitcases?|backpacks?|rucksacks?|bags?|daypacks?|lockers?|ons?)$/.test(word));
  }
  function shortcut(value,onPalace=false,onMeal=false){
    if(differentMuseum(value))return [null,'This guide covers the Forbidden City in Beijing. Check the museum named on your visit plan.'];
    const q=String(value).trim().toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ');
    if(!q.trim())return null;
    const portal=palacePortalIntent(value);
    if(portal==='address')return [null,'We cannot verify pasted links. For Palace Museum tickets, start at intl.dpm.org.cn and choose Book Tickets.'];
    if(portal==='payment')return ['forbidden-city.html#payment','Book without WeChat · check the website and payment options'];
    if(portal==='steps')return ['forbidden-city.html#steps','Forbidden City tickets · check the official website'];
    if(palaceBags(value,onPalace||onMeal))return ['forbidden-city.html#luggage','Forbidden City luggage · where to check bags and when to collect them'];
    if(palaceMapRequest(value))return ['forbidden-city.html#palace-map','Forbidden City map · routes, entrance and exits'];
    if(palaceSeniorFare(value))return ['forbidden-city.html#senior-tickets','Foreign visitors aged 60+ · senior prices and ID'];
    if(familyFoodWalk(value))return ['forbidden-city.html#dinner-family','Lost Plate Beijing evening walk · ages, prices and finish time'];
    const dinner=dinnerQuestion(q.trim());
    if(dinner)return dinner;
    const route=beijingPairIntent(value);
    if(route==='two-days')return ['forbidden-city.html#two-days','Beijing in two days · Palace and Wall'];
    if(route==='tour-check')return ['forbidden-city.html#tour-check','Two-day tours · Check before paying'];
    if(route==='unsupported')return [null,'Check the exact dates, stops and terms with your operator.'];
    const ticketQuery=String(value).trim().toLowerCase().replace(/\s+/g,' ').replace(/ *\?$/,'');
    if(ticketQuery==='entrance to forbidden city')
      return ['forbidden-city.html#gate','Meridian Gate entrance and passport checks'];
    if(ticketQuery==='tickets to forbidden city')
      return ['forbidden-city.html#main','Official ticket link, prices and booking time'];
    const palace=palaceShortcut(q,onPalace||onMeal,onMeal);
    if(palace)return palace;
    if(/\b(new years? day|jan(?:uary)? (?:0?1|1st)|(?:0?1|1st) jan(?:uary)?|2027 0?1 0?1|sunrise (tickets?|package|event))\b/.test(q)&&!/\b(202[0-689]|203\d)\b/.test(q))return ['admission.html#sunrise','Sunrise tickets on 1 Jan 2027'];
    if(q.trim()==='last bus')return ['back-to-beijing.html','Return coach hours and backup options'];
    if(/\b(missed|stranded|no (return )?(seat|coach|bus)|stuck|last bus)\b/.test(q))return ['back-to-beijing.html#missed','No return seat or missed coach'];
    if(/\b(ride home|get home|get back from|return from|back to (the city|beijing|my hotel)|return (bus|coach|ride)|p4|huairou beidajie)\b/.test(q))return ['back-to-beijing.html','Back to Beijing'];
    if(/\b(on (the )?(great )?wall|on top|on (the )?ramparts)\b/.test(q)&&/\b(how long|time|minutes|hours|duration)\b/.test(q))return ['day-plan.html#on-wall','Time on the wall'];
    if(/\b(layover|stopover|connecting flight|between flights)\b/.test(q))return ['day-plan.html#layover','Plan around a flight'];
    if(/\bbadaling\b/.test(q))return /\bbetter\b/.test(q)?null:['day-plan.html#which-site','Badaling or Mutianyu'];
    const family=/\b(famil(?:y|ies)|kids?|child(?:ren)?|toddlers?|infants?|baby|babies|youngsters?|5 year old)\b/.test(q);
    const tour=/\b(drivers?|tours?|private cars?|quotes?|viator|guided|chauffeur)\b/.test(q);
    const rides=/\b(toboggan|slide|chairlift|cable car|height|tall|ride restrictions?)\b/.test(q);
    if(/\b(refunds?|refundable|cancel|cancellation|cancelled|cancelling)\b/.test(q)){
      if(!tour&&/\b(entry|admission|park ticket|gate ticket|entrance ticket)\b/.test(q))return ['compare.html#refund','Separate admission and tour refunds'];
      if(!/\b(bus|coach|train|weather|flight|slide|closed|shutdown)\b/.test(q))return ['compare.html#refund','How to check a refund'];
    }
    if(family&&rides)return ['family.html#height','Children on the slide and chairlift'];
    if(family&&!tour&&/\b(entry|tickets?|admission|passport|entrance|discount|concession)\b/.test(q)&&!/\b(bus|coach|family of four)\b/.test(q))return ['family.html#child-entry','Children’s park tickets and proof'];
    if(family&&(tour||/\b(price|cost|prices|fares?|bus|coach|four|age|how much|two adults|budget|seat|tickets?)\b/.test(q)||q.trim()==='family'))return ['family.html','Family prices by age'];
    if(tour&&/\b(coach|bus|mubus)\b/.test(q)&&/\b(vs|versus|compare|cheaper|cheap|or)\b/.test(q))return ['family.html#coach-cost','Coach and private car budgets'];
    if(family&&/\b(walk|route|hike|visit|visiting|traveling|travelling)\b/.test(q))return ['family.html#height','Walk with children'];
    if(tour&&!/\b(how long|duration|travel time|how many hours|from the airport|layover|qianmen|zhushikou|subway)\b/.test(q))return ['compare.html','Tour or private car'];
    if(/\b(full day|round trip|including|there and back)\b/.test(q)&&/\b(how long|duration|time|hours)\b/.test(q))return ['day-plan.html','Plan the full day'];
    if(/\b(zhushikou|qianmen|beijing|drive|driving)\b/.test(q)&&/\b(how long|duration|drive time|travel time|how many hours)\b/.test(q)&&!/\b(full day|round trip|including|there and back)\b/.test(q))return ['getting-there.html#journey','Coach and car journey times'];
    if(/\b(slide|toboggan)\b/.test(q)&&/\b(winter|open|hours)\b/.test(q))return ['tower-walk.html#slide','Winter slide hours and conditions'];
    if(/\b(near|nearby|outside|village|beigou)\b/.test(q)&&/\b(food|eat|restaurant|lunch|hot pot)\b/.test(q))return ['lunch.html#village','Eating near Mutianyu'];
    if(/\bwhere to go\b/.test(q))return ['tower-walk.html','Start at Tower 14'];
    if(/\b(food|lunch|restaurant|eat|fish|dinner|meal|buffet|dumplings?|trout)\b/.test(q))return ['lunch.html','Where to eat'];
    if(/\b(passports?|entry|admission|ferry|ticket (price|cost|office)|entrance (fee|ticket)|how much .*tickets?)\b/.test(q) || /^tickets?$/.test(q))return ['admission.html','Tickets, prices and passports'];
    if(/\b(zhushikou|qianmen|from beijing|coach|bus from|subway|how to (go|get|reach))\b/.test(q))return ['getting-there.html','Coach and subway from Beijing'];
    if(/\b(driver|tour|private car|quotes?)\b/.test(q))return ['compare.html','Tour or private car'];
    if(/\b(towers?|cable car|slide|toboggan|chairlift|hike|walk)\b/.test(q))return ['tower-walk.html','Tower route and lifts'];
    if(/\b(hours?|how long|how much time|open|opening|close|closed|duration)\b/.test(q))return ['day-plan.html','Hours and time needed'];
    return null;
  }
  function example(age,values){
    if(!/^[456]$/.test(String(age))||!/^\d+,\d+,\d+,\d+$/.test(String(values)))return null;
    const [coach,car,basic,guided]=values.split(',').map(Number);
    if([coach,car,basic,guided].some(n=>!Number.isSafeInteger(n)||n<1))return null;
    const difference=basic-car;
    const message=Number(age)===5?
      'Ask for a written quote for age five. The car form showed zero, but the listing only promises free travel under five. Confirm the total for all four and a child seat before paying.':
      'At age '+age+', '+(difference>0?'the English-speaking driver':'the tour without a guide')+' was $'+Math.abs(difference)+' less by fare band. '+(difference>0?'Check the car’s shuttle cost.':'The driver uses a translation app.');
    return {coach,car,basic,guided,message};
  }
  function expiredExample(kind,ms){
    const cutoff=kind==='wall'?'2027-01-10T07:00:00+08:00':kind==='dinner'?'2027-01-11T18:30:00+08:00':'';
    return !!cutoff && ms>=Date.parse(cutoff);
  }
  function eventVisible(ms){
    return ms<Date.parse('2027-01-02T00:00:00+08:00');
  }
  function totals(n,covered=[]){
    if(!/^[1-9]$/.test(String(n)))return null;
    const prices=[['entry',40],['shuttle',15],['cable',140]];
    let running=0;
    return prices.map(([item,price])=>{
      if(!covered.includes(item))running+=price;
      return 'CNY '+running*Number(n);
    });
  }
  function leaveTime(at,minutes){
    if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(at)||!/^\d{1,4}$/.test(String(minutes))||Number(minutes)<1)return null;
    const [h,m]=at.split(':').map(Number);
    const result=h*60+m-Number(minutes);
    if(result<0)return null;
    return [Math.floor(result/60),result%60].map(x=>String(x).padStart(2,'0')).join(':');
  }
  function wallBudget(total,away){
    if(!/^[1-9]\d{0,2}$/.test(String(total)) || !/^(0|[1-9]\d{0,2})$/.test(String(away)))return null;
    return Math.max(0,Number(total)-Number(away));
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={shortcut,totals,leaveTime,wallBudget,example,eventVisible,expiredExample};return}

  // Hold the default adult fare and both booking links until the selected group is ready.
  const selected=new URLSearchParams(location.search).get('example');
  const pending=document.currentScript?.hasAttribute('data-fares') && /^[456]$/.test(selected);
  if(pending)document.documentElement.classList.add('ct-fares-pending');
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',mount,{once:true});
  }else mount();
  function mount(){
    const all=(sel,scope=document)=>Array.from(scope.querySelectorAll(sel));
    const by=id=>document.getElementById(id);
    function refreshEvent(){
      const now=Date.now(),past=!eventVisible(now);
      for(const n of all('[data-expired]'))n.hidden=!expiredExample(n.dataset.expired,now);
      for(const note of all('.ct-holiday'))note.hidden=past;
      if(by('sunrise'))by('sunrise').classList.toggle('ct-past',past);
    }
    window.addEventListener('pageshow',refreshEvent);
    if(document.querySelector('[data-expired], .ct-holiday, #sunrise')){
      document.addEventListener('visibilitychange',refreshEvent);
      window.setInterval(refreshEvent,60000);
    }
    refreshEvent();
    // Only the three documented examples can cross pages. No personal data or storage.
    const party=by('ct-family-party'),booking=document.querySelector('#booking.ct-pair');
    if(party||booking){
      const getCase=(node,age)=>example(age,node.getAttribute('data-case-'+age));
      if(party){
        const buttons=all('#ct-ages button');
        function showParty(age){
          const c=getCase(party,age);
          if(!c)return;
          buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.age===age)));
          [c.coach,c.car,c.basic,c.guided].forEach((n,i)=>{by('ct-f'+i).textContent='$'+n});
          by('ct-hotel').href='compare.html?example='+age+'#booking';
          const price=by('ct-f1');
          price.toggleAttribute('data-check',String(age)==='5');
          if(String(age)==='5')price.textContent='Get quote';
          by('ct-verdict').textContent=c.message;
        }
        buttons.forEach(b=>b.addEventListener('click',()=>showParty(b.dataset.age)));
        showParty(getCase(party,selected)?selected:'5');
        by('ct-static').hidden=true;
        by('ct-ages').hidden=false;
      }
      if(booking){
        const c=getCase(booking,selected);
        const [adults,family]=all('.ct-cases a');
        (c?family:adults).setAttribute('aria-current','page');
        if(c){
          family.href='family.html?example='+selected;
          family.textContent='Change age';
          document.querySelector('.ct-answer').textContent=c.message;
          booking.querySelector('.ct-stamp strong').textContent='11 Jan 2027 · 2 adults + ages '+selected+' & 10';
          booking.querySelector('.ct-stamp small').textContent='07:00 Beijing · USD · Viator · Checked 28 Dec 2026';
          all('.ct-prices b').forEach((b,i)=>{b.textContent='$'+[c.car,c.guided][i]});
          if(by('family-extras')){
            by('extras').hidden=true;
            by('adult-refund').hidden=true;
            by('family-extras').hidden=false;
          }
          if(selected==='5'){
            const price=booking.querySelector('.ct-prices b');
            price.setAttribute('data-check','');
            price.textContent='Get quote';
          }
          booking.querySelector('.ct-low b').textContent='$'+c.basic+' without a guide';
          booking.querySelector('.ct-warning').textContent=(selected==='5'?'Age five? Ask for a written car quote. ':'')+'Re-enter all four travellers, even those riding free. Check seats and time. The car reset to 06:00 when we changed numbers. Check the cancellation terms for your time slot.';
          by('refund').querySelector('.ct-rules').textContent='The 07:00 family examples showed free cancellation before 07:00 on 10 Jan 2027 in Beijing. Confirm the terms of your own rate. Ask for a written car quote at age five.';
          by('wall-time').querySelector('.ct-cite a').href='about.html#age-source';
        }
      }
    }
    if(pending){
      const row=getAmountsForRender();
      if(row)document.documentElement.classList.remove('ct-fares-pending');
    }
    function getAmountsForRender(){
      if(party)return party.querySelector('[aria-pressed="true"]')?.dataset.age===selected;
      return booking?.querySelector('.ct-stamp strong')?.textContent.includes('ages '+selected+' & 10');
    }
    if(by('ct-stop')){
      const field=by('ct-away'),net=by('ct-net'),box=by('ct-stop');
      function estimate(){
        const v=field.value,bad=field.validity.badInput;
        const n=wallBudget(box.dataset.minutes,v);
        by('ct-net-example').hidden=!!v||bad;
        net.textContent=!v&&!bad ? 'Enter your estimate for the 3-hour stop.' :
          n===null||bad ? 'Enter whole minutes from 0 to 999.' :
          n===0 ? 'No time left on the wall. Change the plan or ask for a longer stop.' :
          'Up to '+n+(n===1?' minute':' minutes')+' on the wall, if the full stop is available.';
      }
      field.addEventListener('input',estimate);
      window.addEventListener('pageshow',estimate);
      box.hidden=false;
      estimate();
    }
    const menus=all('.ct-pop');
    function dismiss(except){
      for(const m of menus) if(m!==except)m.open=false;
    }
    for(const m of menus) m.addEventListener('toggle',()=>{
      if(!m.open)return;
      dismiss(m);
      if(m.classList.contains('ct-search') && by('issue-query'))by('issue-query').focus();
    });
    document.addEventListener('keydown',ev=>{
      if(ev.key!=='Escape'||ev.defaultPrevented)return;
      const m=menus.find(el=>el.open);
      if(m){m.open=false;m.querySelector('summary').focus()}
    });
    document.addEventListener('click',ev=>{
      const link=ev.target.closest('a[href]');
      if(link||!ev.target.closest('.ct-pop'))dismiss();
      if(!link || !link.hash || link.pathname!==location.pathname)return;
      if(link.hash===location.hash)requestAnimationFrame(jump);
    });
    document.addEventListener('focusin',ev=>{
      const active=ev.target.closest('.ct-pop');
      if(!active)dismiss();
    });

    const direct=by('ct-direct'),field=by('issue-query');
    if(direct&&field){
      function offer(){
        const match=shortcut(field.value,!!by('palace-form'),!!by('meal-planner'));
        const list=by('issue-results');
        const search=by('issue-search');
        search.classList.toggle('ct-entered',!!field.value.trim());
        if(match&&!match[0]){
          by('issue-choices').hidden=true;
          list.replaceChildren();
          list.hidden=true;
          direct.hidden=true;
          direct.removeAttribute('href');
          direct.textContent='';
          search.querySelector('[role=status]').textContent=match[1];
          return;
        }
        if(match&&/^forbidden-city(?:-lunch)?\.html(?:#|$)/.test(match[0])){
          by('issue-choices').hidden=true;
          list.replaceChildren();
          const palaceTopics=[
            ['planner','When can I book?','Convert the release time and save a reminder.'],
            ['steps','Book with a passport','Check the official site and the email step.'],
            ['fees','What will I pay?','See entry windows and seasonal prices.'],
            ['palace-map','Forbidden City map','Open the museum’s English route and service maps.'],
            ['gate','Find the Meridian Gate','Choose a route with or without the square.'],
            ['lunch','Lunch inside','Find the food map and check the exit rules.'],
            ['guide','Do I need a guide?','Decide whether to explore on your own.'],
            ['after','From the north gate to Jingshan','Check the separate ticket and last entry.'],
            ['audio-guide','Renting an audio guide','Where to ask before and after entry.'],
            ['english-tour','English tours','Compare group fees and tour lengths.']
          ];
          for(const [id,label,description] of palaceTopics){
            const href='forbidden-city.html#'+id;
            if(match[0]===href)continue;
            const a=document.createElement('a'),li=document.createElement('li');
            const title=document.createElement('strong'),note=document.createElement('span');
            title.textContent=label;note.textContent=description;
            a.href=href;a.append(title,note);li.append(a);list.append(li);
          }
          list.hidden=false;
          by('issue-search').querySelector('[role=status]').textContent='More in the Forbidden City guide';
        }
        if(match && match[0].startsWith('summer-palace.html#')){
          by('issue-choices').hidden=true;
          list.replaceChildren();
          list.hidden=true;
          search.querySelector('[role=status]').textContent='Summer Palace guide';
        }
        direct.hidden=!match;
        if(!match){direct.removeAttribute('href');direct.textContent='';return}
        direct.href=match[0];
        direct.textContent='Short guide · '+match[1]+' →';
      }
      field.addEventListener('input',offer);
      field.addEventListener('keydown',ev=>{
        if(ev.isComposing)return;
        if(ev.key==='Enter'&&!direct.hidden){ev.preventDefault();ev.stopImmediatePropagation();direct.focus()}
        if(ev.key==='Escape')requestAnimationFrame(offer);
      },true);
      by('issue-search').addEventListener('click',offer);
      window.addEventListener('pageshow',offer);
      offer();
    }
    if(by('ct-adults')){
      const display=()=>{
        const items=all('#covered-rides input:checked').map(input=>input.value);
        const values=totals(by('ct-adults').value,items);
        if(!values)return;
        ['ct-entry','ct-shuttle','ct-cable'].forEach((id,i)=>{by(id).textContent=values[i]});
      };
      by('ct-people').hidden=false;
      if(by('covered-rides')){
        by('covered-rides').hidden=false;
        by('ct-balance').hidden=false;
        by('covered-rides').addEventListener('change',display);
      }
      by('ct-adults').addEventListener('change',display);
      window.addEventListener('pageshow',display);
      display();
    }
    if(by('ct-clock')){
      const meal=!!by('meal-time');
      const update=()=>{
        const at=by('ct-meet').value,mins=by('ct-min').value;
        const time=leaveTime(at,mins);
        by('ct-clock-example').hidden=!!(at||mins);
        by('ct-leave').textContent= !at||!mins ? 'Enter both values to see your deadline.' :
          meal&&time ? 'Start lunch by '+time+' Beijing time. If it’s later, skip the sit-down meal.' :
          time ? 'Leave by '+time+' Beijing time, or earlier if services stop sooner.' :
            'Check the time and use whole minutes within the same day.';
      };
      by('ct-clock').hidden=false;
      for(const id of ['ct-meet','ct-min'])by(id).addEventListener('input',update);
      window.addEventListener('pageshow',update);
      update();
    }

    const filter=by('ct-filter');
    function filterNotes(){
      const words=filter.value.toLowerCase().trim().split(/\s+/);
      let n=0;
      for(const entry of all('.ct-log .ct-piece')){
        const t=entry.textContent.toLowerCase();
        entry.hidden=!words.every(w=>t.includes(w));
        if(!entry.hidden)n++;
      }
      by('ct-matches').textContent=n?n+(n===1?' note':' notes'):'No matching notes. Try a shorter search.';
    }
    if(filter){filter.addEventListener('input',filterNotes);filterNotes()}

    const questions=by('question-groups'),more=by('ct-show');
    let expanded=false;
    function trim(){
      if(!questions||!more)return;
      const searching=!!by('term').value.trim();
      const featured=['city','gate','walk','lunch','fish','return'];
      for(const el of all('details.phrases',questions)){
        el.classList.toggle('ct-cut',!searching&&!expanded&&!featured.includes(el.id)&&!el.open);
      }
      more.hidden=searching;
      more.textContent=expanded?'Show fewer topics':'Show all '+questions.children.length+' topics';
    }
    if(questions&&more){
      more.addEventListener('click',()=>{expanded=!expanded;trim();questions.scrollIntoView({block:'start'})});
      by('term').addEventListener('input',trim);
      by('term').addEventListener('compositionend',trim);
      by('finder').addEventListener('click',()=>requestAnimationFrame(trim));
      trim();
    }

    function reveal(el){
      if(filter&&el.closest('.ct-log')){filter.value='';filterNotes()}
      if(questions&&questions.contains(el)){
        const node=el.closest('details.phrases');
        if(node)node.classList.remove('ct-cut');
      }
      for(let p=el;p;p=p.parentElement){
        if(p.tagName==='DETAILS')p.open=true;
      }
    }
    for(const box of all('details.ct-fold,details.ct-piece')){
      box.addEventListener('toggle',()=>{
        if(!box.open)return;
        for(const el of box.parentElement.children){
          if(el!==box && el.matches('details.ct-piece,details.ct-fold'))el.open=false;
        }
        if(box.firstElementChild===document.activeElement && box.getBoundingClientRect().top<0)
          box.scrollIntoView({block:'start'});
      });
    }
    function jump(){
      if(!location.hash)return;
      let el;
      try{el=by(decodeURIComponent(location.hash.slice(1)))}catch{return}
      if(!el)return;
      if(el===by('main')){window.scrollTo(0,0);return}
      reveal(el);
      if(el.closest('.ct-pop'))return;
      const aim=el.getClientRects().length?el:el.closest('details.ct-piece,details.ct-fold');
      if(aim)aim.scrollIntoView({block:'start'});
    }
    window.addEventListener('hashchange',jump);
    if(location.hash)requestAnimationFrame(jump);
  }
})();

// Count page loads and sponsored link activations without identifying a visitor.
(function(){
  'use strict';
  if(typeof window==='undefined'||typeof document==='undefined'||typeof location==='undefined'||
     location.origin!=='https://chinatrippages.com'||window.top!==window||typeof fetch!=='function')return;
  function skip(){
    return navigator.globalPrivacyControl===true||[navigator.doNotTrack,window.doNotTrack,navigator.msDoNotTrack].some(v=>v==='1'||v==='yes')||
      navigator.webdriver||/bot\b|crawler|spider|headless|lighthouse|inspectiontool|preview/i.test(navigator.userAgent||'');
  }
  if(skip())return;
  const page=location.pathname==='/'?'index':(/^\/([a-z0-9-]+)\.html$/.exec(location.pathname)||[])[1];
  if(!'about admission back-to-beijing bus-map compare day-plan family forbidden-city-lunch forbidden-city getting-there grandparents-at-mutianyu index kids-at-mutianyu lunch mutianyu-food mutianyu-tickets mutianyu-tour-or-driver mutianyu-transport mutianyu-walk north-gate-hike phrases summer-at-mutianyu summer-palace sunset-toboggan tower-map tower-walk wall-with-parents'.split(' ').includes(page))return;
  const slots=[["compare","booking","viator-driver","74275P2","bj-mty-driver"],["compare","booking","viator-guide","74850P2","bj-mty-guide"],["forbidden-city","evening","viator-evening","7494P5","bj-fc-evening"],["forbidden-city","wall-pickup","pair-car","74275P2","fc2-car"],["forbidden-city","wall-pickup","pair-tour","74850P2","fc2-tour"]];
  const test=new URLSearchParams(location.search).has('ctp-check');
  function source(){
    try{
      const host=new URL(document.referrer).hostname;
      if(host==='chinatrippages.com'||host==='www.chinatrippages.com')return 'internal';
      if(/^(?:www\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/.test(host))return 'google';
      if(/^(?:www\.)?bing\.com$/.test(host))return 'bing';
      if(/^(?:(?:www|m)\.)?youtube\.com$|^youtu\.be$/.test(host))return 'youtube';
      if(/^(?:chatgpt\.com|chat\.openai\.com|claude\.ai|(?:www\.)?perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com)$/.test(host))return 'ai';
      return 'other';
    }catch{return 'unknown'}
  }
  const from=test?'unknown':source();
  function count(action){
    if(skip()||test!==(action==='check'))return;
    try{
      const sent=fetch('https://count.chinatrippages.com/v1',{
        method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
        redirect:'error',cache:'no-store',keepalive:true,body:page+'|'+from+'|'+action
      });
      if(action==='check'){
        sent.then(r=>r.status===204,()=>false).then(ok=>{
          const node=document.createElement('p');
          node.setAttribute('role','status');
          node.textContent=ok?'Test count received. Excluded from readership.':'Test count not confirmed.';
          const panel=document.querySelector('#privacy .copy');
          if(panel)panel.prepend(node);
        }).catch(()=>{});
      }else sent.catch(()=>{});
    }catch{}
  }
  let started=false;
  function start(){
    if(started||document.prerendering||document.visibilityState!=='visible')return;
    started=true;
    if(test){
      if(page==='about'&&location.search==='?ctp-check=1')count('check');
      return;
    }
    count('view');
    function follow(e){
      if(!e.isTrusted||e.defaultPrevented||e.button!==(e.type==='auxclick'?1:0))return;
      const link=e.target.closest?.('a[rel~="sponsored"]');
      if(!link)return;
      const slot=slots.find(s=>s[0]===page&&link.id===s[2]&&link.closest('#'+s[1]));
      if(!slot)return;
      try{
        const u=new URL(link.href);
        if(u.origin==='https://www.viator.com'&&u.pathname.endsWith('/d321-'+slot[3])&&
          u.searchParams.getAll('campaign').length===1&&u.searchParams.get('campaign')===slot[4])count(slot[4]);
      }catch{}
    }
    document.addEventListener('click',follow);
    document.addEventListener('auxclick',follow);
  }
  document.addEventListener('visibilitychange',start);
  document.addEventListener('prerenderingchange',start);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
