/* Local subject index. Each suggestion links to an edited passage in this issue. */
(function () {
  'use strict';
  const sections = {
    walk: 'On the wall', transport: 'From Beijing', tickets: 'Tickets & rides',
    food: 'At the table', 'tour-or-driver': 'Planning the day'
  };

  // Put specific combinations before their broader subjects.
  const masonryTerms = /\b(bricks?|brickwork|crenels?|battlements?|masonry|granite|ming|restoration|restored|rebuilt|reconstructed|reconstruction|renovated|repairs?|repaired|history|built|constructed|how old|made of|made from|original|authentic|real|fake)\b/;
  const entries = [
    ['tickets#admission-budget', null, 'What does it cost to reach Tower 14?', 'Compare adult admission alone with a shuttle and one or two cable car rides. Check the date on the example.'],
    ['transport#subway-to-d', null, 'Take the subway to your coach', 'Follow Line 8 from Wangfujing to Zhushikou. Use Exit D only if your coach booking names it.'],
    ['transport#name-practice', null, 'Hear Mutianyu at two speeds', 'Open the dictionary online and try the red speaker. Offline, use the tone guide and show the name on a saved map.'],
    ['tickets#admission-rule', null, 'Does a child need a gate ticket?', 'Check free reservations, age and height limits, and what to bring to the gate.'],
    ['tour-or-driver#family-prices', null, 'Two adults and two children', 'Compare dated group totals for two coach tours. Check meals, rides, age rules and where the bus leaves you.'],
    ['tour-or-driver#with-children', null, 'Taking children to the wall', 'Check who can use the slide, plan a short walk and compare travel costs for four.'],
    ['tour-or-driver#private-ages', null, 'A car seat and a fare for each child', 'Check the age bands on two private trips, request a seat and see when the lower price switches.'],
    ['transport#return-choice', null, 'How to get back to Beijing', 'Match P1 or P4 to your ticket. If you missed your coach or need a ride back, start here.'],
    ['tickets#gate-window', null, 'Can I still get in after ticket sales end?', 'Check the sales, entry and closing times separately.'],
    ['food#beigou-breakfast', null, 'What will extra breakfasts cost?', 'Check the age bands and subtract meals covered by the room rate.'],
    ['food#ridge-stall', null, 'A chocolate bar and an ice cream', 'What one visitor bought and what to pack for the climb.'],
    ['transport#april-drive', null, 'How much time went on traffic and queues?', 'Follow one group from a hotel near Capital Airport to the cable car.'],
    ['tour-or-driver#april-car', null, 'One car for four from an airport hotel', 'Compare a one-way offer with the price of a full day out.'],
    ['tickets#april-descent', null, 'What if I miss the slide?', 'Check your ticket before counting on a ride back down.'],
    ['tickets#january-chair', null, 'If snow closes the slide', 'See the alternative for one chairlift package and the terms for two adults.'],
    ['tickets#same-code', null, 'Passport or QR code?', 'Keep both ready for the park and the ride.'],
    ['transport#dongsi-return', null, 'Can I buy just the ride back?', 'Check where this round trip starts and ends.'],
    ['tour-or-driver#dongsi-fares', null, 'Two adults or an adult and a child?', 'Compare two December dates and check the refund deadline.'],
    ['tour-or-driver#five-hour-margin', null, 'How long can I queue?', 'Keep your meal and the trip down in the plan.'],
    ['tickets#late-sale', null, 'An afternoon ticket at 16:11', 'Check the visit date and the contact step after choosing Passport.'],
    ['walk#may-crossing', null, 'Turning back at Tower 19', 'One visitor’s route and the line for the toboggan.'],
    ['tour-or-driver#beijing-express', null, 'Free morning tour from PEK', 'Check the T3 sign-up queue and the return before an international flight.'],
    ['tour-or-driver#charter-clock', null, 'Airport pickup for two', 'Check the direction, ride tickets and actual time allowed for lunch.'],
    ['tour-or-driver#terminal-clock', null, 'From car park to departure gate', 'Follow a visitor through the airport after a private drop-off.'],
    ['transport#hotel-clock', null, 'From a hotel to the chairlift', 'Separate meeting the driver, reaching the car park and stepping onto the wall.'],
    ['transport#unequal-rides', null, 'DiDi out, taxi back', 'Compare one party’s two journeys during holiday traffic.'],
    ['transport#two-exits', null, 'Line 5, Exit C', 'Check which station and what happens at half past two.'],
    ['food#lines-hours', null, 'Breakfast on Commercial Street', 'Check the Saturday start at LINES and allow time to reach your ride.'],
    ['tickets#postcard-window', null, 'Klook morning entry', 'Compare two fares and check the passport exchange instructions.'],
    ['tour-or-driver#dragon-lunch', null, 'Happy Dragon lunch', 'Compare three options for the same departure and ask where to eat.'],
    // Specific service questions are routed in lookup before the broad topic matches.
    ['tour-or-driver#pickup-prices', null,
      'Hotel pickup for one or two', 'Compare a car charter, an English driver and a driver-guide. Check admission, parking and cancellation.'],
    ['tour-or-driver#noon-prices', null,
      'Which transfer includes the cable car?', 'See three group totals for the same noon start, with admission, shuttle and rides listed separately.'],
    ['transport#p4-day', null,
      'A day from Qianmen to P4', 'Follow a visitor who bought the coach, admission and a return cable car ticket together.'],
    ['walk#device-return', null,
      'Rent an English audio guide', 'Check the separate CNY 200 deposit, collection desk and refund request before paying for a device.'],
    ['tour-or-driver#guide-choice', null,
      'A private guide on the wall', 'Check the price for your group, meeting point and time together. Admission and rides cost extra.'],
    ['tickets#ticket-error', null,
      'When the gate rejects a code', 'Find the original order and ask staff to check it before you buy a second ticket.'],
    ['walk#january-access', null,
      'New Year entry on 1 January 2027', 'Check your ticket type. The sunrise notice leaves half an hour unclear.'],
    ['walk#slide-waits', null,
      'A few minutes or two hours in line', 'Two visitors describe their waits on different days. Leave room to change your way down.'],
    ['tickets#coach-extra', null,
      'Another ride sold on the coach', 'Check what your existing ticket covers and where to collect the extra ride tickets.'],
    ['walk#bricks', masonryTerms,
      'Are the bricks original?', 'Look for gaps on both sides of the stairs in a 2004 photograph. Two studies tell us what builders used and how much of Mutianyu has been repaired.'],
    ['transport#costs', /\b(driver|taxi|car|ride)\b.*\b(costs?|split|how much|prices?)\b|\b(costs?|split|how much|prices?)\b.*\b(driver|taxi|ride)\b/,
      'Split the cost of a ride', 'Compare full quotes with extras and divide them among your party. You’ll need prices from the drivers.'],
    ['transport#show-stop', /^show (?:my |the )?stop$/,
      'Show the stop where you want to get off', 'Choose one of four rides on the 916 Express and H24. Show the stop name and ask someone to point to it on a map.'],
    ['transport#coach-photo', /\b(coach|bus|qian ?men|windscreen|windshield|green sign)\b/,
      'Read the green sign in the coach photo', 'Qianmen is on the left and Mutianyu on the right. Check where to board on your own booking.'],
    ['tickets#cabin-photo', /\b(cable ?cars?|cabins?|gondolas?)\b/,
      'The numbers on the red cabins', 'In the photo, 14 and 22 are cabin numbers. Use the wall map to identify the towers.'],
    ['walk#evening', /^mutianyu (?:great wall )?(?:at night|night|evening|lighting|lights)$/,
      'Will the lights come on before you leave?', 'Compare the time at your spot with the lighting period, the last downhill queue and your ride home.'],
    ['walk#sunset', /\bsunset\b/,
      'Can you stay for sunset?', 'Compare your last photo stop with the slide queue, the time you must leave the wall and your pickup.'],
    ['walk#light', /\b(sunrise|sunset|daylight|sunlight|golden hour|photo spots?|photography)\b/,
      'Two photographs from Tower 14', 'Choose a date, a direction and two times. Compare the position of the sun and check the two horizon crossings.'],
    ['walk#ridge-view', /\b(photos?|pictures?|images?)\b/,
      'The view up the steps at Mutianyu', 'Open the full photograph of a watchtower and the wooded slope, taken in September 2004.'],
    ['walk#listen', /\b(audio|listen|recordings?|mp3|photos?|photographs?|photography|viewpoints?|pictures?)\b/,
      'Listen to the walk', 'Three short recordings follow the path from Tower 14. Look for a ridge framed by a stone window.'],
    ['walk#stamps', /\b(postmarks?|stamps?|post office|postcards?)\b/,
      'A stamp for your notebook', 'Ask whether the stamp is a souvenir or a postal cancellation before handing over your notebook.'],
    ['food#duck', /\b(duck|roast duck)\b/,
      'Peking duck on a layover', 'Allow time to get back to the airport before you settle on a restaurant.'],
    ['food#buffet', /\b(buffets?|all you can eat)\b/,
      'Will a buffet fit?', 'Check whether you can buy lunch separately. Compare the last seating and the time the counter closes. We have no confirmed daily menu.'],
    ['food#menu', /\b(whole fish|price of (?:the |this |a )?fish|fish in total|how much (?:is |for )?(?:the |a |this )?fish)\b/,
      'Ask for the total price', 'Use the third question on the menu card before you order. Check how much the fish weighs and whether cooking costs extra.'],
    ['food#portions', /\b(fish|trout|portion\w*|weigh\w*|jin|kilo\w*)\b/,
      'The price of a whole fish', 'Ask for the weight, the price per unit and the total, including preparation, before the fish goes into the steamer.'],
    ['food#north-coffee', null,
      'Coffee and cake at the north checkpoint', 'Compare two voucher prices, see which cup comes with each drink and check where to redeem the set.'],
    ['food#last-order', /\b(last orders?|kitchen wait|kitchen time)\b/,
      'When should you order?', 'Compare two kitchen estimates with last orders and the time you need to meet your ride.'],
    ['food#lunch-stop', /\b(lunch|restaurants?|yisonglou|yi song lou|dining|where (?:can (?:i|we)|to) eat|eat near)\b/,
      'Where to eat at Mutianyu', 'Find the buffet by the lifts, dumplings near the visitor centre and a village option.'],
    ['food#menu', /\b(food|eat|dish\w*|menu|meals?|chestnuts?|pork|ordering food)\b/,
      'Five questions for your server', 'Ask what’s cooking, how much to order and what the meal will cost.'],
    ['transport#bags', /\b(baggage|luggage|suitcases?|backpacks?|lockers?|storage|bags?)\b/,
      'Will your bag fit?', 'Check the door as well as the inside of the locker, then work back from your ride to find a collection time.'],
    ['tour-or-driver#two-stops', /\b(two sights in one day|palace gates?|beigongmen|meridian gate|gate of divine might)\b/,
      'The wall or the palace first?', 'Compare the two entry windows, walks to the car and the time you need to be back. Check which gate you mean.'],
    ['tour-or-driver#onward', /\b(summer palace|forbidden city|temple of heaven|second stop|next stop|next appointment)\b/,
      'A train or another stop later?', 'Start with your gate deadline. Check when to request a car and when to leave for a backup ride.'],
    ['tour-or-driver#fixed-tour', /\b(?:tour check in|scheduled tour|fixed tour|tour departure)\b.*\b(?:lay ?over|stop ?over|air ?port|flight)\b/,
      'A tour with a fixed departure', 'Check the meeting deadline and the time you need to be back at the terminal separately.'],
    ['tour-or-driver#layover', /\b(lay ?overs?|stop ?overs?|connecting flight)\b/,
      'A walk between flights', 'Compare two 12-hour layovers. Use your own times to find the latest airport pickup that still leaves room for your walk.'],
    ['tour-or-driver#half-day', /\b(lay ?over|stopover|pek|pkx|airport|flight\w*|half day|day trip|one day|(?:[4-9]|four|five|six|seven|eight|nine) ?(?:hour|hr)s?|capital airport)\b/,
      'How much of the day is yours?', 'Use the time you can leave and the time you must be back. Include both journeys, the climb and the descent.'],
    ['tour-or-driver#guided', /\b(free time|on my own|wander|independently|on our own|leave the group)\b/,
      'Time away from the group', 'Check permission to walk independently, the last meeting point and the descent.'],
    ['tour-or-driver#tour-clock', /\b(five|5) hours?\b/,
      'When do the five hours start?', 'Count from the agreed start point. Subtract the parts of the visit that come out of your walking time.'],
    ['tour-or-driver#audit', /\b(combined tour|combination tour|two sights|two attractions)\b/,
      'Will the tour work for you?', 'Choose the one stop you would hate to miss. Check both meeting points and how long you’ll have at each sight.'],
    ['tour-or-driver#tool', /\b(group tour|tour vs|or driver|driver or|compare cost|worth it|per person|cost per|split the cost)\b/,
      'Tour or driver?', 'Compare complete quotes for the same party and the time each option gives you at the wall.'],
    ['tour-or-driver#ask', /\b(private tours?|private guides?)\b/,
      'A driver or a guide?', 'Ask who stays with you, who explains the sights and when extra waiting charges begin.'],
    ['tour-or-driver#tour-scope', /\b(tours?|guides?|guided|tourist (?:bus|coach)|english speaking|commentary)\b/,
      'What does the tour include?', 'Check whether the guide walks the wall with you. Compare admission, transport and both rides for two options.'],
    ['tour-or-driver#return-plan', /\b(morning or afternoon|afternoon or morning|late start|turn back|time left|leave the wall|meeting time|meet back|back by|(?:arrive|arrival|mutianyu) at \d{1,2} (?:\d{2}|pm|am))\b/,
      'When to start down', 'Set the time you need to be back with the group, then allow for walking, queues and the ride down.'],
    ['tickets#seller', /\b(ticket seller|booking site|third party|reseller|travel agent)\b/,
      'Who issued the ticket?', 'Check the seller, the operator, what you must show and where to collect any paper ticket.'],
    ['tickets#official', /\b(official|website|web site|homepage|home page)\b/,
      'The park’s English website', 'Find the park homepage and its ticket page. Check when sales and admission end for your date.'],
    ['tickets#coach-or-bundle', /\b(bus|coach)\b.*\b(ticket prices?|costs?|how much|fares?)\b|\b(prices?|costs?|how much|fares?)\b.*\b(bus|coach)\b/,
      'Which fare covers the journey?', 'Check whether your quote includes a seat each way, the shuttle and admission. Ask for a total for your date.'],
    ['tickets#booking-help', /\b(advance tickets?|book (?:a |my |the |our )?tickets?|book in advance|book ahead|booking\w*|reserv\w*|online|payment failed|no confirmation|payment error)\b/,
      'Trouble booking online?', 'Check which calendar you’re looking at and what to do if you’ve paid but have no ticket.'],
    ['tickets#window-sale', /\b(window|ticket office|counter|on site|onsite|in person|at the gate)\b.*\b(open\w*|clos\w*|hour\w*|times?|sale\w*|when)\b|\b(when|hours?|open\w*|clos\w*|buy)\b.*\b(ticket office|on site|onsite|at the gate|in person|window|counter)\b/,
      'Can you reach the gate in time?', 'Check whether you need the counter. Work back from last entry with your travel, queue and ticket times.'],
    ['tickets#entry-point', /^where to take a voucher$/,
      'Where do I go with my ticket?', 'Look for “collect”, “exchange” or “scan”. Ask for the right counter or gate before choosing a bus stop.'],
    ['tickets#lower-office', /\b(ticket office|ticket counter|box office|ticket window)\b/,
      'The lower ticket office', 'On the map the building is closer to the roundabout than to the stop named after the Great Wall. Check the walking route locally.'],
    ['tickets#first-cabin', /\b(first|early|earliest|7 30|open\w*)\b.*\b(cable cars?|gondolas?|cabins?|lifts?)\b|\b(cable cars?|gondolas?|cabins?|lifts?)\b.*\b(open\w*|7 30|first|early|earliest)\b/,
      'Catching the first cabin', 'Check the first boarding time separately from the park opening time.'],
    ['tickets#riders', /^who can ride together$/,
      'Can everyone take the same ride down?', 'Ask about rider limits, the rules for children and a way down that works for the whole group.'],
    ['tickets#rejoin', /^two ways down one meeting time$/,
      'Two ways down, one meeting time', 'Compare the last time to join each line and the wait at the sign where you’ll meet again.'],
    ['tickets#switch', /\b(refund\w*|switch\w*|closed slide|ride down changes|toboggan closed|(?:the )?slide (?:is )?(?:closed|closes|shut)|ride cancel\w*)\b/,
      'If your ride down changes', 'Compare the extra fare and any confirmed refund. Check which ticket is still valid.'],
    ['tickets#slide-time', /^time on the slide$/,
      'How much time is left for the slide?', 'Count from the back of the line to your next meeting point. Try a longer wait and see how many minutes you’d have for the ride itself.'],
    ['tickets#queue', /\b(toboggan\w*|slide|sled)\b.*\b(queue\w*|line|wait\w*|last|time)\b|\b(queue\w*|line|wait\w*)\b.*\b(toboggan\w*|slide|sled)\b/,
      'The winter slide, the queue and another way down', 'Check whether the toboggan is running, when the line closes and which ticket you need.'],
    ['tickets#meet-below', /\b(reunite|regroup|meet(?:ing)?|rejoin|bottom|lower (?:end|station|terminal)|base|landing|exits?|ends?|finish(?:es)?|same place)\b/,
      'Where to meet after the ride', 'See the lower ends of the rides on one map. Choose a sign you can both reach. Straight lines won’t tell you how long the walk takes.'],
    ['tickets#window-pins', /\b(slide|toboggan\w*|chair ?lift)\b.*\b(tickets?|fares?)\b|\btickets?\b.*\b(slide|toboggan\w*|chair ?lift)\b/,
      'Which window sells your ride?', 'Distinguish the chairlift and slide windows on the map. Confirm where each ticket is sold today.'],
    ['tickets#ride-pair', /\bchair ?lift\b.*\b(toboggan\w*|slide)\b|\b(toboggan\w*|slide)\b.*\bchair ?lift\b/,
      'Chairlift up and slide down', 'Locate the wall end of each ride. Confirm the entrance, the walking connection and whether both rides are running.'],
    ['tickets#walk-down', /^check the descent past the gate$/,
      'What if I get to the slide and change my mind?', 'See where the map marks a gate on a stairway down to the road. Ask staff which way you can go today.'],
    ['tickets#slide-distance', /\b(slide|slideway|toboggan\w*|sled)\b/,
      'Tower 14 to the slide', 'The mapped route is about 1.3 km and includes steps. It doesn’t tell you how long the queue is.'],
    ['tickets#bundles', /\b(bundles?|packages?|included|combo|round trip|return ticket|combined tickets?|passes)\b/,
      'Compare ticket bundles', 'Price the same trip for the whole party, including any rides you would have to buy separately.'],
    ['tickets#student-fares', /^student fares$/,
      'Will a student card save you CNY 20?', 'Check the age rules, passport and rides on the park’s form and a separate student ticket.'],
    ['tickets#passport-ride', /^passport at the rides$/,
      'Keep the separate ride ticket', 'See where a visitor used a passport and where a guide handed over another ticket.'],
    ['tour-or-driver#one-friday', /^one friday on the wall$/,
      'The ticket to keep after the cable car', 'Trace one visitor’s 14:30 deadline from Tower 20 through the slide queue to the return shuttle.'],
    ['tickets#senior-tickets', /^senior tickets$/,
      'Is there a senior rate for the whole trip?', 'Check eligibility, proof of age and the price of the whole trip for two.'],
    ['tickets#advance', /\b(tickets?|cable ?car|lift|admission)\b.*\b(price\w*|cost\w*|how much|advance|prebook\w*)\b|\b(price\w*|cost\w*|how much|advance|prebook\w*)\b.*\b(tickets?|cable ?car|admission)\b|\b(current fees?|admission fees?|how much is admission)\b/,
      'What to ask before paying', 'Check the fare for the right direction and the people travelling. This issue has no live price list.'],
    ['tickets#window', /\b(cable ?cars?|gondola)\b.*\btickets?\b|\btickets?\b.*\b(cable ?cars?|gondola)\b/,
      'One ride or both?', 'Check whether the cable car and park shuttle are each covered on the way up and back.'],
    ['tickets#list', /\b(admission|entrance|entry|need (?:a |the )?(?:cable ?car|tickets?)|compulsory|required tickets?|mandatory)\b/,
      'Three parts of a ticket', 'Read the terms for admission, the shuttle and the mountain rides separately.'],
    ['tickets#ride-pair', /\b(cable ?cars?|chair ?lifts?|gondola|ski lift)\b/,
      'Cable car or chairlift?', 'See where each ride reaches the wall and how it fits with the way you plan to come down.'],
    ['transport#local-fares', /^four bus rides$/,
      'What will four bus rides cost?', 'Count the 916 Express and the H24 each way. Check which changes are included and add up the fares for your party.'],
    ['transport#pay-bus', /\b(alipay|we chat pay|wechat pay|pay on the bus|pay the driver)\b/,
      'Paying for a bus seat', 'Check payment with the operator of your departure. Ask what else you can use if your first choice fails.'],
    ['transport#confirm', /\b(there and back|miss the bus|miss my bus|miss the coach|miss a departure)\b/,
      'Is the return seat guaranteed?', 'Ask whether you have a place on a particular departure and what happens if you miss it.'],
    ['transport#square', /^tian ?an ?men(?: (?:square|east|west))?$/,
      'From Tian’anmen Square to the bus', 'Choose the station you can see. For the 916 Express, head for Dongzhimen. For a booked coach, check the meeting point first.'],
    ['transport#qianmen-exits', /^qian ?men exits?$/,
      'Which exit at Qianmen?', 'Find E1, E2 and E3 on a diagram of nine exits. Check the full code and landmark with your coach operator.'],
    ['transport#wangfujing', /^(?:wang ?fu ?jing|jian ?guo ?men|check the next subway stop)$/,
      'From Wangfujing to the bus', 'Start at Wangfujing station. Check the next stop towards Dongzhimen or Qianmen and reverse the route for the trip back.'],
    ['walk#wall-height', /^(?:wall height|height of the wall|wall width)$/,
      'How high is the wall?', 'Compare the stonework, the cable car station and the climbing on one recorded walk.'],
    ['walk#ridge-length', /^(?:ridge length|distance map|tower 20|great corner tower|dajiaolou)$/,
      'How much wall will you walk?', 'Compare the distance between Tower 20 and the Great Corner Tower with a return walk from Tower 14.'],
    ['transport#transfer', /\b(bus map|map of the bus|bus route map|map of bus|bus and shuttle map)\b/,
      'Save the bus map', 'The first page shows the change at Huairou. Keep the second page handy for the shuttle stops.'],
    ['transport#future-city', /\bfuture science city\b/,
      'Which Future Science City station?', 'If your plan mentions Future Science City, check the full station name before arranging a pickup.'],
    ['transport#badaling-rides', /^badaling north or south$/,
      'North or south at Badaling?', 'Find the two lower stations, check published winter hours and confirm a ride back.'],
    ['transport#wall-views', /^badaling vs mutianyu views$/,
      'Which view would you like?', 'Choose a Badaling high point or turn back between Towers 14 and 15 at Mutianyu.'],
    ['transport#which-wall', /^two stations at badaling$/,
      'Badaling or Mutianyu for a first visit?', 'Compare a direct coach with a train, a short walk with a slide, and the last entry times.'],
    ['transport#rail', /\b(train\w*|rail\w*|yanqi\w*|h80)\b/,
      'The train and two bus connections', 'On 20 December the afternoon H24 misses the bus for the last train to Beijing North. Check your date.'],
    ['transport#huairou-car', /\b(huairou|916|bus)\b.*\b(taxi|didi|cab)\b|\b(taxi|didi|cab)\b.*\b(huairou|916)\b/,
      'Bus to Huairou, then a car', 'Compare the transfer with a direct ride, including the time it takes to find a car.'],
    ['transport#backup', /\b(backup|back up|plan b|stranded|ride back|taxi back|didi back|(?:didi|taxi|car) from (?:the wall|mutianyu)|return taxi|return didi)\b/,
      'A second way home', 'Find the latest time to stop waiting for a car and try a bus or train connection.'],
    ['transport#group', /\b(large car|large group|four people|(?:[4-9]|\d{2}) (?:people|adults)|minivan|two cars|six people|van)\b/,
      'A car for everyone?', 'Check seats and luggage space. Agree on a meeting point in case you have to split up.'],
    ['transport#driver', /\b(driver arrangements?|arrang\w* (?:a |my |our |the )?(?:private )?driver|driver wait\w*|hiring a driver)\b/,
      'What to put in a request for a quote', 'Agree on the last stop, the hours included and what you pay if you wait or cancel.'],
    ['transport#budget', /\b(private transfer|round trip fare|drivers?|hire|rent a car|car service|chauffeur|two rides)\b/,
      'One driver or two rides?', 'Find the return fare that makes both options cost the same. Use your own quotes and check what waiting costs.'],
    ['transport#early-car', /\b(didi|di di|taxi\w*|cab|rideshare|ride hail\w*)\b/,
      'Getting a car early', 'Separate requesting a ride from being picked up. Decide what to do if no driver accepts.'],
    ['transport#shuttle-time', /\bshuttles?\b.*\b(timetables?|schedule\w*|hour\w*|first|last|frequency|times?|depart\w*)\b|\b(when|how often|timetables?|schedule\w*|last|first|times?)\b.*\bshuttles?\b/,
      'Timing the park shuttle', 'Check the direction and the departure rule. We don’t have a verified timetable. Use a confirmed departure to plan your return.'],
    ['transport#shuttle-ticket', /\b(qianmen|shuttle bus to|shuttle to)\b|\bshuttle\b.*\b(ticket\w*|price|included)\b/,
      'A coach seat or a park shuttle?', 'Check the places printed on the ticket. The ride from Beijing and the shuttle inside the park are separate legs.'],
    ['transport#shuttle-pins', /\b(shuttles?|visitor cent\w*)\b/,
      'Two shuttle stops with the same name', 'Use the map to tell the two ends apart. Ask which stop you need for the return trip.'],
    ['tickets#coach-or-bundle', /\b(bus|coach)\b.*\b(tickets?|fare)\b|\btickets?\b.*\b(bus|coach)\b/,
      'A bus seat without admission?', 'Compare transport on its own with a package that includes entry. Check what you’ll need to buy at the wall.'],
    ['transport#missed-change', /\byu ?jia ?yuan (?:area 1|1st community)\b/,
      'Past the Express stop?', 'Read the next two names on the sign. Compare the regular 916 with the H24 before changing buses.'],
    ['transport#outward-change', /^catching the h24$/,
      'Will you catch the H24 on the way out?', 'Allow for the crossing at Huairou Beidajie. Test an early bus and a late one against the time you need back at the wall stop.'],
    ['transport#return-window', /\b(last bus|last connection|miss\w* the bus|h24 is late|late bus|bus back|bus home|return bus|back to beijing)\b/,
      'Will you make the bus home?', 'Work back from the connection at Huairou. Use times for your own stops in the right direction.'],
    ['transport#bus-867', /\b867\b/,
      'Old directions for the 867', 'Check the date on the directions and compare the transfer points with the route you plan to take.'],
    ['transport#stop-order', /\bh ?24\b/,
      'Read the H24 destination sign', 'Check the direction and surrounding stops before boarding at the wall.'],
    ['transport#roundabout', /\b(roundabout|bus sto\w*|bus station|h ?(?:7|23|35|36|50|71))\b/,
      'Which stop do you need?', 'Check the line, the direction and whether it serves the roundabout or the Great Wall stop.'],
    ['transport#transfer', /\b(916|dong ?zhi ?men|huairou|interchange|public transport\w*|public transit)\b/,
      'Dongzhimen and the change at Huairou', 'Compare the Hub and Wai on the map. Check for the 916 Express and the stop at Huairou Beidajie.'],
    ['transport#bus-legs', /\b(schedule\w*|timetables?|connections?|bus times?|bus hours?)\b/,
      'Check both bus connections', 'Look up each boarding point on your way out and back. The first departure from a terminus gives no time for your stop.'],
    ['transport#city-distance', /\b(distance|how far|kilomet\w*|miles)\b.*\b(beijing|city|downtown)\b|\b(beijing|city|downtown)\b.*\b(distance|how far|kilomet\w*|miles)\b/,
      'How far from Beijing?', 'Compare the mapped bus routes from Dongzhimen and back. A hotel pickup would have a different starting point.'],
    ['transport#city-return', /^back in beijing$/,
      'When will you be back in Beijing?', 'Test both ends of a return window. Check where you get out and how long you need to reach your next stop.'],
    ['transport#one-way', /\b(travel time|journey time|drive time|driving time|how long (?:does it take )?from beijing|how long (?:is it )?from (?:my |the )?hotel|how long (?:is the |to |does it take to )?(?:get|drive|trip|ride|bus))\b/,
      'How long by coach or car?', 'Compare the ride to the car park with the extra time to reach the wall.'],
    ['transport#address', /\b(address|location|where is|drop off|pin|pickup point)\b/,
      'Say Mutianyu and show the address', 'Try the three syllables, check the tones and show your driver where to stop.'],
    ['transport#choose', /\b(direct bus|direct coach|way to get|ways to get|way to go|should i take|how to travel|best way|fastest way|easiest way|economical way|cheapest way|to get from|to get to|how can we get|transport\w*|transporation|how to do mutianyu|getting there|how (?:do i |can i |to )?(?:get|reach|go|travel))\b/,
      'From Beijing to Mutianyu and back', 'Find a coach meeting point, check a hotel pickup or follow the signs from the car park.'],
    ['transport#bus', /\b(bus|busses|buses|coach\w*|from beijing|beijing to mutianyu)\b/,
      'Leaving Beijing by bus', 'Check the meeting point for your coach or the change at Huairou for the public bus.'],
    ['walk#numbers', /\b(map|tower|number\w*)\b.*\b(accurate|correct|wrong|conflict\w*|two labels)\b|\b(two|both) (?:pins|towers) (?:for |marked )?(?:tower )?15\b/,
      'Two map pins for Tower 15', 'Compare the order of the pins and the lift station. Match the route to signs at the wall before setting out.'],
    ['walk#mondays', /^(?:which monday do you mean|2027 china calendar|china holiday calendar|qingming|tomb sweeping day)$/,
      'Which Monday do you mean?', 'Find your week, check where a break begins and ends, and save the 2027 calendar.'],
    ['walk#dates', /\b(holiday\w*|golden week|national day|festival|working day|weekends?|best day)\b/,
      'Check the calendar', 'Look for public holidays and weekends when people are due at work. Check park announcements for your chosen day.'],
    ['walk#crowds', /\b(crowd\w*|busy|queues?|busiest|quieter|quiet|packed)\b/,
      'Is Mutianyu crowded?', 'Follow one visitor from a quiet stretch to a long slide queue. Check when you would reach the line.'],
    ['walk#toilets', /^find a toilet marker$/,
      'Where can I find a toilet at Mutianyu?', 'Save both maps. Check wheelchair access and ask how to get back on the wall.'],
    ['walk#step-free', /^check the step free journey$/,
      'Can I reach the view without using stairs?', 'Check eight parts of the trip to the platform. Add two checks for the climb onto Tower 14 and back.'],
    ['walk#on-foot', /^walk up without a lift$/,
      'Can I walk up without the cable car?', 'From the same junction, two paths cover much the same distance. Compare the height of each finish and check which paths are open.'],
    ['walk#open', /\b(open\w*|clos\w*|hours|last entry|operating|reopen\w*)\b/,
      'Opening days and first admission', 'Check the season, the first park shuttle and the latest notice for your date.'],
    ['walk#shade', /\b(?:shade|shaded|shady|bench|benches|rest stops?)\b/,
      'Will the trees shade the walk?', 'See what the photographs show and compare distances if a planned break falls through. Check shade and seating on the day.'],
    ['walk#first-lift', /\b(?:first lift|first ride up|arrive earlier|earlier arrival|early at the gate)\b/,
      'Is an earlier start worth it?', 'Compare two arrival times at the gate. Allow for the first admission and the first ride up.'],
    ['walk#city-air', /\b(?:colder|cooler|warmer|hotter) than (?:central )?beijing\b/,
      'The wall and the city at the same hour', 'Compare air temperatures on matching days. Sunny steps and shaded seats need a separate check.'],
    ['tickets#lift-time', /^(?:cable car|chairlift) ride time$/,
      'Time on the cable car or chairlift', 'Check whether the estimate ends when you board or when you get off. Allow for the walk to your meeting point.'],
    ['tickets#ride-length', /\b(?:length of (?:the )?(?:slide|toboggan)|(?:slide|toboggan) length)\b/,
      'Follow the bends', 'Compare the bends in the slide with the straight line between the two ends.'],
    ['walk#precipitation', /\b(precipitation|rainfall|wettest|driest|rainy season|wet season)\b/,
      'Would an earlier start keep you dry?', 'Compare mornings and afternoons in two weather records. See when they disagree, month by month.'],
    ['walk#snow', /^past snowfall at mutianyu$/,
      'Snow falling or snow on the ground?', 'Look up a date in ten years of regional estimates. Separate fresh snowfall from what may have been left on the hills.'],
    ['walk#today-weather', /\b(rain\w*|snow\w*|forecast\w*|weather (?:today|tomorrow)|today (?:s )?weather|ice|icy)\b/,
      'Weather for your walk', 'Check the time stamp on the forecast. Confirm ride closures separately with the park.'],
    ['walk#weather', /\b(weather|temperature\w*|heat|cold|hot|climate|winter|summer heat|wear|clothing|jackets?|outfits?)\b/,
      'A morning or afternoon walk?', 'Compare past temperatures by time of day. Use a recent forecast for your visit.'],
    ['walk#turn', /\b(elderly|older|senior\w*|kids?|children|child|parents?|grandparent\w*|wheelchair\w*|accessib\w*|mobility|step free|knees?)\b/,
      'When the steps add up', 'Check the counts for Towers 4 to 1 and 19 to 20. Pick a turning point that works for everyone.'],
    ['walk#six-return', /^(?:mutianyu )?(?:tower )?6 (?:to )?(?:tower )?20 (?:to )?(?:tower )?6$/,
      'From Tower 6 to 20 and back', 'See how much walking the section past 14 adds. Use your own pace to decide when to turn.'],
    ['walk#stop-time', /\b(walk\w*|hik\w*)\b.*\b(time|minutes?|duration|long)\b|\b(how long|time to)\b.*\b(walk\w*|hik\w*)\b/,
      'Walking time from Tower 14', 'Compare the one-way walk to Tower 6 with a short walk back to the same lift.'],
    ['walk#tower-plan', /\b(distance|between towers|difficulty|difficult|climb\w*|steep\w*|slope\w*|which is better|elevation|how far|how hard)\b/,
      'Compare walks between 22 stops', 'Choose a start, up to two stops and a finish. Look for a climb even on a walk that ends lower.'],
    ['walk#sides', /\b(east|west|eastern|western)\b/,
      'East or west from Tower 14?', 'Find the direction of the slide and the two map pins labelled Tower 15.'],
    ['walk#pocket-map', /\b(maps?|pdf|towers?|watchtowers?)\b/,
      'A map for your phone', 'Save the two-page tower map. It marks the lifts, the slide and two conflicting tower labels.'],
    ['walk#route', /\b(hik\w*|walk\w*|trail\w*|trek\w*|routes?)\b/,
      'A short walk from Tower 14', 'Walk towards Tower 15, then retrace your steps for a different view. Check the open paths when you arrive.'],
    ['tickets#list', /\b(tickets?|admission|entrance|entry|fees?|vouchers?)\b/,
      'Read the ticket in three parts', 'Look for park admission, the shuttle and each ride up or down. Ask what you’ll pay for separately.']
  ];

  function suggestion([key, , title, note]) {
    const [page, fragment] = key.split('#');
    return { key, section: key === 'transport#return-choice' ? 'Back to Beijing' : sections[page], title, note, href: 'mutianyu-' + page + '.html#' + fragment };
  }

  const transferName = /\b(yu ?jia ?yuan|yang ?jia ?yuan|huai ?rou bei ?da ?jie)\b/;
  function missedChange(q) {
    if (/\b(?:hotels?|taxi|di ?di|airport|flight|restaurant|fare|price|tour|pickup|shop|underwear)\b/.test(q)) return false;
    const district = /\b(?:huai ?rou|yu ?jia ?yuan|yang ?jia ?yuan|h ?24)\b/.test(q);
    const subway = /\b(?:hou ?sha ?yu|hua ?li ?kan|guo ?zhan|line 15)\b/.test(q);
    const local = /\b916\b/.test(q);
    return (district && /\b(?:miss(?:ed|ing)? (?:my |the |our |a )?(?:(?:h ?24 )?stop|change|transfer|huai ?rou|yu ?jia ?yuan)|went past|already passed|wrong (?:stop|way|direction)|overshot)\b/.test(q))
      || (subway && (local || district))
      || (/\byu ?jia ?yuan\b/.test(q) && (local || /\b(?:regular|area 1|1st community)\b/.test(q)))
      || (local && /\b(?:zuo ?jia ?zhuang|xue ?guan zhong ?xin)\b/.test(q));
  }
  function normalise(text) {
    return String(text).slice(0, 400).toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  // Only offer a choice when the query leaves the unit or location open.
  function followUp(text) {
    const q = normalise(text);
    if (/^(?:mutianyu(?: great wall)? how long|how long is (?:the )?mutianyu(?: great wall)?)$/.test(q))
      return 'duration';
    if (/^mutianyu(?: great wall)? where to go$/.test(q)) return 'destination';
    if (/^(?:how to (?:get(?: to)?|go(?: to)?|reach) (?:mutianyu(?: great wall)?|great wall of china mutianyu)|mutianyu(?: great wall)? how to (?:go|get there))$/.test(q))
      return 'origin';
    return '';
  }

  // Avoid unrelated Wall suggestions while the Beijing guide loads.
  function tourDiet(value) {
    let words=String(value).trim().toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    words=words.replace(/\blost ?plates?\b/g,'lost plate');
    const branded=/\blost ?plate\b/.test(words);
    const meal=/\b(?:food|dinner|hutong|culinary) (?:walking )?(?:tours?|walks?)\b/.test(words);
    if(!branded&&!meal)return false;
    const diet=/\b(?:vegetarians?|vegans?|gluten ?free|gluten|coeliac|celiac|dietary|allerg(?:y|ies)|meatless|plant based|without meat|no meat)\b/.test(words);
    if(!diet)return false;
    if(/\b(?:mutianyu|great wall|badaling|tickets?|museum|forbidden city|gugong|inside|lunch|breakfast|morning|restaurants?)\b/.test(words))return false;
    return true;
  }

// Match named museums, never the visitor's nationality or place of departure.
  function differentMuseum(value) {
    const words=String(value).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    return /\b(?:(?:hong ?kong|hk|taipei|taiwan|shenyang)(?:s)? (?:national |imperial )?palace museum|national palace museum|palace museum (?:in |of |at )?(?:hong ?kong|hk|taipei|taiwan|shenyang)|mukden palace|national museum of china)\b/.test(words);
  }

// Limit the early Wall index only for self-contained admission tasks.
  function museumAdmission(text) {
    const q=String(text).trim().toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const manual=/^(?:where is (?:the )?)?(?:manual|passport) (?:ticket )?check(?:ing)?(?: (?:line|lane|channel))?$/;
    if (manual.test(q)) return true;
    const place=/\b(?:the )?(?:forbidden city|forbiden city|gugong|palace museum)\b/g;
    const sites=q.match(place);
    if (!sites || sites.length!==1) return false;
    const task=q.replace(place,'').replace(/\s+/g,' ').trim().replace(/\s+(?:at|for|to|in)$/,'').replace(/^(?:at|for|in) /,'');
    if (manual.test(task)) return true;
    const word=/^(?:can|could|i|we|you|they|is|are|do|does|the|a|an|my|our|by|to|for|with|without|at|in|of|how|where|should|foreign|foreigner|foreigners|international|overseas|visitors?|tourists?|show|scan|present|original|passports?|wechat|chat|on|site|onsite|buy|get|purchase|tickets?|entry|admission|gate|counter|person|today|pay|payment|using|accept|bank|credit|cards?|book)$/;
    if (!task.split(' ').every(s=>word.test(s))) return false;
    return /\b(?:pay|payment|wechat|we chat|credit cards?|bank cards?|on ?site)\b/.test(task) ||
      /\b(?:show|present|scan)\b.*\bpassports?\b/.test(task) ||
      /\b(?:buy|get|purchase)\b.*\b(?:tickets?|admission)\b.*\b(?:at (?:the )?(?:gate|counter)|in person|today)$/.test(task);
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

function familyAdmission(text){
    const query=String(text).trim().toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/ in beijing$/,'');
    const museum=/\b(forbidden city|forbiden city|palace museum|gugong)\b/;
    const onPalace=typeof document!=='undefined'&&typeof document.getElementById==='function'&&
        !!(document.getElementById('palace-form')||document.getElementById('meal-planner'));
    const familySubject=query.replace(/\b(?:the )?(?:forbidden city|forbiden city|palace museum|gugong)\b/g,'museumsite');
    const familyTopic=/^(?:museumsite (?:for foreigners )?)?(?:(?:foreign )?(?:kids?|child|children|childrens|family) (?:admission|tickets?|discounts?|ticket prices?|admission tickets?|ticket discounts?)|(?:tickets?|discounts?) for (?:foreign )?(?:kids?|children)|do (?:foreign )?(?:children|kids) (?:need (?:a )?(?:museumsite )?(?:tickets?|reservations?)|have to pay|get in free)|are (?:foreign )?(?:kids|children) free)(?: (?:at|for|to|in) museumsite)?$/;
    return (museum.test(query)||onPalace)&&familyTopic.test(familySubject);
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
  // A result belongs to one place. Both the short answer and the subject
  // index use this decision, including when only the index has loaded.
  // Undefined delegates to the existing guides. An empty target stops both.
  function destination(value,atLake=false) {
    const q=normalise(String(value).replace(/[’']/g,''));
    if(!q)return;
    const decline=()=>[null,'No guide for that trip yet. Try the Summer Palace, Forbidden City or Mutianyu.'];
    // Paid sights, walks and landmarks named in the Summer Palace guide.
    const paid=/\b(?:tower of buddhist incense|buddhist incense tower|garden of virtue and harmony|su ?zhou street|summer ?palace museum|foxiangge)\b/.test(q);
    const trail=/\b(?:(?:east|north) palace gate|marble boat|kunming lake|long corridor|yiyun hall|hall of (?:benevolence and longevity|jade ripples|happiness and longevity)|gate that dispels the clouds|gate tower of cloud retaining eaves|main road for emperor)\b/.test(q);
    const lake=paid||trail||/\b(?:summer ?palace|yi ?he ?yuan)\b/.test(q);
    const museum=/\b(?:forbi(?:d|dd)en city|palace museum|meridian gate|gugong|wu ?men|tian ?an ?men|jing ?shan|shen ?wu ?men|dong ?hua ?men|coal hill|wanchun pavilion)\b/.test(q.replace(/\b(?:summer ?palace|yi ?he ?yuan) museum\b/g,''));
    const wall=/\b(?:mu ?tian ?yu|great wall|ba ?da ?ling|huai ?rou|zheng ?bei ?lou)\b/.test(q);
    // The coach notes mention a drop-off, not admission to the Olympic venues.
    if(/\b(?:birds? (?:s )?nest|national stadium|water cube|olympic (?:park|green|stadium|tower|sports cent(?:er|re)))\b/.test(q)&&
       !(wall&&/\b(?:coach|bus|drop off|shuttle)\b/.test(q)&&!/\b(?:opens?|hour[s]?|opening|admission|entrance|tickets?)\b/.test(q)))return decline();
    const outside=/\b(?:(?:old|former) (?:summer ?palace|yi ?he ?yuan)|yuan ?ming ?yuan|temple of heaven|lama temple|yonghegong|bei ?hai(?: park)?|ming tombs|tian ?tan|national museum|universal (?:studios|beijing|resort)|shanghai|terracotta (?:army|warriors)|si ?ma ?tai|jin ?shan ?ling|jian ?kou|huang ?hua ?cheng|gu ?bei ?kou|ju ?yong ?guan|gu ?bei water town|zoo|aquarium|safari park|wildlife park|theme park|disney(?:land)?|pandas?|the bund|bund|waitan|cheng ?du|hang ?zhou|chong ?qing|guang ?zhou|shen ?zhen|guilin|zhang ?jia ?jie|huang ?shan|potala palace|longmen grottoes|beijing happy valley|temple of (?:earth|the sun|the moon)|pagoda|mount tai|west lake|pudong|tianmen mountain|tianjin|aqua park|ocean park)\b/;
    if(outside.test(q)||/\b(?:planetarium|observatory|safari|disneyland|legoland|art gallery|botanical gardens?|giant buddha|national park|theme parks?|science (?:and technology )?museum)\b/.test(q))return decline();
    const station=/^(?:do you mean )?(?:the )?north gate of (?:the )?summer palace or bei ?gong ?men (?:subway |metro )?station$/;
    const pickup=/^which summer palace gate is (?:closest|nearest) to (?:the place on )?(?:our|my|the) (?:reservation|booking)$/;
    const twoStops=/^(?:can (?:i|we) (?:visit|see) )?(?:(?:mutianyu|the great wall) (?:and|then|to) (?:the )?summer palace|(?:the )?summer palace (?:and|then|to) (?:mutianyu|the great wall))(?: in (?:one|a) day)?$/;
    // Keep the original, specific gate-to-gate answer for these three cases.
    if(lake&&(station.test(q)||pickup.test(q)||twoStops.test(q)))return 'passage';
    // Only inherit the current place for short, unqualified questions.
    const localWord=/^(?:open(?:ing|s)?|clos(?:e|ed|es|ing)|last|park|admission|entry|combined|ticket(?:s|ing)?|entrance|gate|how|visit(?:ing)?|the|for|a|an|do|i|we|can|time|is|it|there|what|are|does|to|take|should|spend|much|long|many|in|at|of|and|when|on|today|tomorrow|monday|fees?|hours?|costs?|prices?|office|counter|cash|duration|passport|foreigners?|without|wechat|subway|metro|east|north|gates?|walks?|routes?|3|5|three|five|from|arrive|getting|get|go|need(?:ed)?|where|start|buy(?:ing)?|transport)$/;
    const qualifier=/^(?:with|use|choose|enter|through|site|onsite|credit|debit|without|an|into|nearest|entrances?|adults|take|queue|map|bus|metro|train|many|kids?|get|walk|another|explore|realistically|budget|visit|got|needed|full|short|window|now|stay(?:ing)?|you|its|we|here|whats|whens|they|their|this|these|that|those|am|pm|\d{1,4}|season|regular|schedule|shuts?|shutting|later|early|tomorrows?|still|currently|usually|enough|allow|allowance|plan|trip|my|our|before|after|until|by|or|each|per|around|about|adult[s]?|full|fare|basic|standard|pay|payment|card|pass|lake|half|day|your|which|please|best|suggest(?:ed)?|will|would|could|me|us|recommend(?:ed)?|visitors?|first|next|evening|morning|afternoon|tonight|weekday[s]?|weekend[s]?|summer|winter|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|hrs?|lasts?|times?|longer|during|see|gates?|exit|closes|stay|go|start|finish|normal|do|have|directions?|line|children|kids|seniors?|book(?:ing)?|boat|ferry|passport[s]?|reservation[s]?|operating|of)$/;
    // Conversational fillers may qualify a follow-up, but not name a new place.
    const conversational=/^(?:moment|present|right|just|yet|actually|late|earliest|latest|normally|typical(?:ly)?|average|generally|standard|approximate(?:ly)?|roughly|likely|probably|reasonabl[ey]|quick|short|brief|entire|whole|most|people|travell?ers?|tourists?|visits?|shall|might|must|ought|suggestion|requires?|takes?|usual|able|ways?|easiest|easier|fastest|quickest|convenient|reach|entering|arriving|travel(?:l?ing)?|spending|be|tell|give|lets|enjoy|everything|minimum|maximum|seeing|available|possible|really|keeps?|stop|admitting|access|minutes?|daily|taken|lot|put|aside|schedule|current|few|wondering)$/;
    const localTopic=q.split(' ').every(word=>localWord.test(word)||qualifier.test(word)||
      (atLake&&conversational.test(word)));
    const inGarden=atLake&&!wall&&!museum;
    if(inGarden&&/^(?:lunch|bus|last bus|where to eat|dinner|toilets?|food|wheelchair|map|tour|restaurant|transportation|book a tour)$/.test(q))return decline();
    if(lake||(inGarden&&localTopic)){
      const dest=(key,label)=>['summer-palace.html#'+key,'Summer Palace · '+label];
      if(/\b(?:metro|railway|subway) station\b.*\b(?:hours?|opening|close[ds]?|last train)\b|\b(?:hours?|opening|close[ds]?|last train)\b.*\b(?:metro|subway|railway) station\b/.test(q))return decline();
      if(wall||museum||/\b(?:cable ?cars?|ropeway|chair ?lifts?|toboggans?|gondolas?|slides?|temple|airport|hotel|driver|pickup|pick up|book for|tours?|guide fee|train station|transfer|layover|food|restaurants?|dinner|breakfast|eat|lunch|toilets?|luggage|wheelchair)\b/.test(q))return decline();
      const span=/\b(?:how (?:long|much time|many hours)|time (?:needed|required|to spend)|duration|(?:3|5|three|five) hours?|half (?:a )?day|itinerary|length of (?:stay|visit))\b/.test(q);
      const hours=/\b(?:earliest time|latest time|(?:last|latest|earliest) (?:admission|entry)|how (?:late|early) can|opens?|opening|closing|shuts?|shutting|close[ds]?|last (?:entry|admission)|mondays?|operating|business hours|visiting hours|what time|when (?:does|do|can))\b/.test(q);
      const way=/\b(?:get(?:ting)? (?:there|to)|go (?:there|to)|reach|directions?|arrive|gates?|gateways|subway|metro|line 4|north|east|walks?|routes?|bei ?gong ?men|xi ?yuan|boats?|ferr(?:y|ies)|exit|entrances?)\b/.test(q);
      if(span&&!hours&&!way)return dest('main','three or five hours');
      if(/\b(?:wechat|passports?|seniors?|child|children|kids?|cash|visa|mastercard|counter|ticket office|pay|payment|card|window|online|buy|purchase|phone|book(?:ing)?|reservations?)\b/.test(q)&&!/\b(?:what time|when|opening hours|last entry)\b/.test(q))
        return dest('passport','buying tickets at a gate');
      if(hours||(!span&&/\b(?:hours?|hrs?|timings?|schedule)\b/.test(q)))
        return dest('hours','hours and last entry');
      if(way&&/\b(?:get(?:ting)? (?:there|to)|go (?:there|to)|reach|subway|metro|directions?|arrive)\b/.test(q))
        return dest('walks','gates and subway stops');
      if(way&&/\b(?:which|where|directions?|what gate|what entrance)\b/.test(q))return dest('walks','gates and subway stops');
      if(span)return dest('main','three or five hours');
      if(/\b(?:tickets?|combined|combo|pass|prices?|costs?|fees?|how much|through|admission|worth)\b/.test(q))return dest('tickets','compare ticket prices');
      if(way||/\b(?:enter|where is|transport|train)\b/.test(q))return dest('walks','gates and subway stops');
      if(paid)return dest('tickets','compare ticket prices');
      if(trail)return dest('walks','gates and subway stops');
      if(lake||inGarden)return dest('main','three or five hours');
    }
    // Only explicit destinations bypass the unknown-place check. A ride
    // type or a numbered tower alone is not a destination.
    if(museum||wall)return;
    // Do not silently switch a follow-up in the garden guide to a Wall visit.
    if(inGarden&&!/\b(?:original bricks|wall|battlements?|tower map|qian ?men|mubus|916|busda|zhushikou|back in beijing)\b/.test(q))return decline();
    if(/\blockers?\b/.test(q)&&/\b(?:width|deep|wide)\b/.test(q))return 'passage';
    if(/\b(?:palace of|temple of|art (?:museum|gallery)|science museum|history museum|botanical gardens?|water park|safari|ocean world|circus|resort|opera house|mountain park|mansion|theme park)\b/.test(q))return decline();
    // A generic price or transport keyword is not evidence of a Wall trip.
    // Leave short, unqualified questions and documented local transit names alone.
    // Don't downgrade an unknown place to the default attraction. Check
    // the subject of place-based questions, leaving booking-help phrases intact.
    const place=/\b(?:tickets?|tours?|shuttles?|buses|bus|transportation|coaches|coach|guides?|cable ?cars?|ropeway|chair ?lifts?|toboggans?|gondolas?|slides?|towers?|palace|park|castle|tower|museum|zoo|temple|monument|attraction|hill|mountain|street|gallery|plaza|cathedral|square|hall|pagoda|stadium|resort|lake|pavilion|theatre|theater|tombs?|gardens?|island|village|town|market|monastery|safari)\b/.test(q);
    const hours=/\b(?:open|closes?|opens|opening|closing|admission fee|entrance fees?|ticket prices?|visiting hours|opening hours|hours of operation)\b/.test(q);
    const aboutPlace=/^(?:how (?:to|(?:do|can|should) (?:we|i|you)) (?:get to|go to|reach|travel to)|directions to|(?:can i buy |how much (?:is|are) (?:a |the )?)?(?:tickets?|admission|entry fee|hours|prices?) (?:for|to|at|of)|when (?:can|do|does)|(?:what (?:is|are) (?:the )?)?(?:opening times?|tickets?|hours) (?:at|for|to|of))\b/.test(q);
    const topic=/ (?:tickets|hours|admission|entrance|prices?|opening time|open now|closed today|ticket costs?|tours?)$/.test(q);
    if(!localTopic&&(aboutPlace||hours||topic||place)){
      // Remove known transit origins, then allow ordinary travel vocabulary.
      // A remaining unidentified subject must not become a Wall result by default.
      const plain=q.replace(/\b(?:bei ?jing|huai ?rou|dong ?zhi ?men|qian ?men|wang ?fu ?jing|zhu ?shi ?kou|bei ?gong ?men|xi ?yuan|da ?xing|pe[kx]|pkx|mubus|busda|viator|klook|tripadvisor|trip com|wechat|h ?(?:23|24|80)|916(?: express)?|bus tours?)\b/g,' ');
      const vocabulary=new Set((
        'advance after again age ages ahead airport alipay all allow alone along also altogether announce ' +
        'another any apply area as ask audio available away back backpack bag bags based be because before ' +
        'being between board boarding booked bookings booth both bottom bought bring buffet bus buses cabin ' +
        'cable cablecar cablecars called camera cancel cancellation cancelled cant capital car card cars ' +
        'cash catch center central centre chair chairlift chairlifts change changed charge charged charges ' +
        'cheap cheaper cheapest check checked checking checks child children china chinese city clear climbing ' +
        'cny coach coaches code collect come commentary compare confirmation connecting cover covered covers ' +
        'cross current date dates days departure deposit descent desk device did didi different dinner ' +
        'direct direction discount discounts dish distance does doesnt dont down downhill downtown driver ' +
        'drives driving drop each earlier earliest early eat else enclosed end english enough event everyone ' +
        'exchange existing explain express extra fails families family far fare fares farther fewest fifteen ' +
        'find fixed flight food foreign free gate general give go goes going gondola gondolas group guide ' +
        'guided guides hailing has have height help her here hike hiking his holiday holidays hotel hours ' +
        'how hualikan hub id if include included includes including inside instead isnt issue its itself ' +
        'jan january join just kid kids know late later latest leave left less lets lift like limit limits ' +
        'line local locker lockers luggage lunch make mark marked meal meals mean meet minutes miss more ' +
        'most must my near nearest need new no not notices number off one online only option options order ' +
        'original other ours out outside own pace package palace paper parking part parts partway pass ' +
        'passes path pauses pay payment pedestrian people per person phone photos pick picks pickup place ' +
        'plate platform please point positions possible price private provide public railway rain rains ' +
        'rank rate reach reaches reaching recommend refund refunds rent requesting require requirements ' +
        'reserve reserved restarted restaurant restaurants restrictions return ride riders rides riding ' +
        'right rmb ropeway roughly round roundabout route rules running sales same save scan scenic schedule ' +
        'seat seats section select self sell senior separate service serving shortest show shuttle shuttles ' +
        'side sign single skip slide slides slot snow sold some something spanish speaking speaks special ' +
        'specific stairs stamping station stay steepest step steps stop stops storage straight stretch ' +
        'student students subway sunrise sunset table taking tall taxi taxis technical tell temporary terminal ' +
        'that them then there theres these those throughout ticket ticketing tickets times timetable toboggan ' +
        'toboggans today todays together tolls too top total tour tourist tours tower towers train transfer ' +
        'transit travel trip turn turning two up uphill us usd using valid very view village visiting visitor ' +
        'visitors wai wait waiting walking wall wanchun want was way weather wed weight wheelchair where ' +
        'whether which while who whole why will would xinying yanqihu year years yet yisonglou your yuan ' +
        'yujiayuan zone '
      ).trim().split(' '));
      if(plain.trim().split(/\s+/).some(w=>w&&!localWord.test(w)&&!qualifier.test(w)&&!vocabulary.has(w)))return decline();
    }
  }

  function lookup(text) {
    const q = normalise(text);
    const result = (kind, notice, hits = []) => ({kind, notice, hits});
    const route=destination(text,typeof document!=='undefined'&&!!document.getElementById?.('lake-form'));
    if(Array.isArray(route)){
      if(!route[0])return result('none',route[1]);
      return result('passage','',[{href:route[0],section:'Summer Palace',title:route[1].split(' · ')[1],note:'Open the Summer Palace guide.'}]);
    }
    if (differentMuseum(text)) return result('none', 'This guide covers the Forbidden City in Beijing. Check the museum named on your visit plan.');
    const source = palacePortalIntent(text);
    if (source === 'address') return result('none', 'We cannot verify pasted links. For Palace Museum tickets, start at intl.dpm.org.cn and choose Book Tickets.');
    if (source) return result('none', 'For Forbidden City tickets, use bookingticket.dpm.org.cn. Book in English with your passport.');
    if (palaceBags(text,typeof document!=='undefined'&&typeof document.getElementById==='function'&&
        !!(document.getElementById('palace-form')||document.getElementById('meal-planner')))) return result('passage','',[{
      href:'forbidden-city.html#luggage',section:'Forbidden City',
      title:'Luggage storage',note:'Free transfer, two pickup points and the deadline before closing.'
    }]);
    if (palaceMapRequest(text)) return result('passage','',[{
      href:'forbidden-city.html#palace-map',section:'Forbidden City',
      title:'Forbidden City map',note:'Find the entrance, both exits and the museum’s English maps.'
    }]);
    if (palaceSeniorFare(text)) return result('passage','',[{
      href:'forbidden-city.html#senior-tickets',section:'Forbidden City',
      title:'Senior ticket prices for foreign visitors',note:'Check eligibility, both galleries and a budget for two.'
    }]);
    if (familyFoodWalk(text)) return result('passage','',[{
      href:'forbidden-city.html#dinner-family',section:'Forbidden City',
      title:'Lost Plate Beijing evening walk with kids',note:'Check age bands, a family quote and the finish time.'
    }]);
    if (familyAdmission(text)) return result('passage','',[{
      href:'forbidden-city.html#family-tickets',section:'Forbidden City',
      title:'Children’s tickets',note:'Free entry, proof of study and family costs.'
    }]);
    if (beijingPairIntent(text)) return result('none', 'For a two-day visit, check the palace reservation separately from the tour.');
    if (museumAdmission(text))
      return result('none', 'Check your official booking and the entrance named on it.');
    if (tourDiet(text))
      return result('none', 'Check dietary requests with the operator of your specific tour before booking.');
    const section = key => suggestion(entries.find(row => row[0] === key));

    const storyQuery = q.replace(/\b(mutianyu|great wall|beijing|china|at|the|of|about|read|watch)\b/g, ' ').replace(/\s+/g,' ').trim();
    const diaries = [{"href": "north-gate-hike.html", "title": "Ten minutes to spare at the coach", "note": "The wait for a second bus came before the first step on the wall.", "section": "Travel diary · On foot"}, {"href": "sunset-toboggan.html", "title": "A sunset at the end of the queue", "note": "One ride mattered more to this visitor than a long walk on the wall.", "section": "Travel diary · The slide"}, {"href": "wall-with-parents.html", "title": "Saving Thursday for the Great Wall", "note": "A family gave the wall a full day and took the cable car up.", "section": "Travel diary · With parents"}];
    const films = [{"href": "grandparents-at-mutianyu.html", "title": "A day at Mutianyu with Grandma and Grandpa", "note": "Dory · Watch the full film here", "section": "Travel film"}, {"href": "kids-at-mutianyu.html", "title": "At Mutianyu, tired before the cable car", "note": "BOBO · Watch the full film here", "section": "Travel film"}, {"href": "summer-at-mutianyu.html", "title": "Two ideas of a good summer climb at Mutianyu", "note": "Yu Jian Run · Watch the full film here", "section": "Travel film"}];
    if (/^(?:films?|full films?|videos?|vlogs?|travel (?:films?|videos?)|bilibili)$/.test(storyQuery))
      return result('passage', '', films);
    if (/^(?:(?:travel(?:ler|lers)?|trip) )?(?:diar(?:y|ies)|stor(?:y|ies)|reports?|travelogues?)$|^(?:xiaohongshu|red ?note|xhs)(?: (?:diaries|stories))?$/.test(storyQuery))
      return result('passage', '', diaries);
    if (/^(?:travel stories and films|stories and films)$/.test(storyQuery))
      return result('passage', '', [ {href:'index.html#travel-diaries',title:'Travel diaries',section:'Read',note:'Three visits to the wall'}, {href:'index.html#traveller-stories',title:'Travel films',section:'Watch',note:'Three full films'} ]);
    if (/^(?:choose a route|route picker|which route|compare routes)$/.test(storyQuery))
      return result('passage', '', [{href:'index.html#choose-route',title:'Choose a route',section:'Trip planning',note:'Compare a short walk, the slide and a hike.'}]);
    const authorIndex = ['ting ting ting ting','miao miao','ka bei xi','dory','bobo','yu jian run'].indexOf(storyQuery);
    if (authorIndex >= 0) return result('passage','',[diaries.concat(films)[authorIndex]]);
    if (/\b(?:diary|story|stories|diaries|trip report)\b/.test(storyQuery)) {
      if (/\b(?:hike|hiking|coach|north gate)\b/.test(storyQuery)) return result('passage','',[diaries[0]]);
      if (/\b(?:slide|sunset|queue|toboggan)\b/.test(storyQuery)) return result('passage','',[diaries[1]]);
      if (/\b(?:parents|family)\b/.test(storyQuery)) return result('passage','',[diaries[2],films[0],films[1]]);
    }
    const local = /\bmutianyu\b/.test(q);
    // Keep questions about a return journey away from outbound boarding instructions.
    if (/^(?:(?:how (?:do (?:i|we)|can (?:i|we)|to) (?:get|go|travel)|getting|going) (?:back from mutianyu(?: great wall)?(?: to beijing)?|from mutianyu(?: great wall)? (?:back )?to beijing)|(?:back|return) from mutianyu(?: great wall)?(?: to beijing)?)$/.test(q)) {
      return result('passage', '', [section('transport#return-choice'), section('transport#city-return'),
        section(/\bback from\b/.test(q) ? 'transport#bus-legs' : 'transport#return-window')]);
    }
    const fareTopic=q.replace(/^(?:the )?mutianyu (?:great wall )?/, '').replace(/ (?:at |for )?mutianyu(?: great wall)?$/, '');
    // Short searches often leave out the type of ticket or the starting point.
    // Keep the whole phrase anchored so another destination or operator cannot inherit a quote.
    const brief = /^(?:the )?mutianyu (?:great wall )?(.+)$/.exec(q)?.[1] || '';
    if (/^(?:price|cost)s?$/.test(brief))
      return result('unconfirmed', 'In the December 2026 example, CNY 40 covered adult admission. CNY 195 included the return park shuttle and return cable car. Add travel from Beijing separately.',
        [section('tickets#admission-budget'),section('tickets#list'),section('transport#p4-day')]);
    if (/^(?:metro|subway)$/.test(brief))
      return result('unconfirmed', 'The subway gets you to a meeting point in Beijing. You still need a ride to the wall. Check your coach ticket before choosing an exit.',
        [section('transport#subway-to-d'),section('transport#choose'),section('transport#return-choice')]);
    if (/^(?:directions|itinerary|visit)$/.test(brief) || /^visit(?:ing)? (?:the )?mutianyu(?: great wall)?$/.test(q))
      return result('passage', 'Choose a return ride first. Then pick a way up and a walk that fits the time left.',
        [section('transport#choose'),section('tickets#admission-budget'),section('walk#route')]);
    if (/^(?:ropeway|lift|lift chair|luge)$/.test(brief))
      return result('unconfirmed', 'Check the tower number. The cable car serves Tower 14. The chairlift and toboggan serve Tower 6. Confirm what is running on your date.',
        [section('tickets#ride-pair'),section('tickets#riders'),section('tickets#admission-budget')]);
    if (/^(?:beijing to mutianyu(?: great wall)? (?:di ?di|taxi) (?:cost|price)|(?:taxi|di ?di) from beijing to mutianyu(?: great wall)? (?:price|cost))$/.test(q))
      return result('unconfirmed', 'Get a live quote for each direction with exact pickup and drop-off points. Check tolls, parking and waiting time before comparing the total with a car that stays.',
        [section('transport#budget'),section('transport#costs'),section('transport#return-choice')]);
    if (/^(?:how to pronounce|pronunciation|(?:in )?mandarin)$/.test(brief)
        || /^(?:how (?:to|do (?:i|you)) pronounce|pronunciation of) mutianyu(?: great wall)?$/.test(q))
      return result('unconfirmed', 'For the pronunciation of Mutianyu, listen online at normal speed, then at 80%. Offline, practise the three tones and show the destination on a saved map.',
        [section('transport#address'),section('transport#name-practice')]);
    // A family visit, a park ticket and a car seat require different decisions.
    if (/^(?:the )?(?:great wall(?: of china)? )?(?:history|history facts|facts) for (?:kids|children)$/.test(fareTopic))
      return result('none','');
    if ((local && /^(?:(?:visiting|visit) )?(?:with )?(?:a |my |young )?(?:kids?|children|infants?|baby|babies|toddlers?|(?:[456]|four|five|six) year old)$/.test(fareTopic))
        || /^(?:visiting |visit )?(?:the )?(?:mutianyu|great wall of china) (?:great wall )?with (?:kids|children)$/.test(q))
      return result('unconfirmed','This example covers Mutianyu. Check the rules for every rider before choosing a route.',[section('tour-or-driver#with-children'),section('tickets#riders'),section('walk#turn')]);
    const childSeat=/^(?:(?:viator|private car|private driver) )?(?:(?:infant|child|baby|booster|car) (?:car )?seats?|car seats? for (?:children|kids|a baby)|(?:child|baby|infant) seats? in (?:a )?private car)$/;
    const childFare=/^(?:(?:viator|private car|car|private driver) (?:kids?|children|child|infant|family) (?:prices?|cost|fares?|tickets?)|(?:private car|car) (?:prices?|cost|fares?) for (?:children|kids|a family)|(?:child|infant|kids) (?:fare|price) (?:for )?(?:a )?private car|family (?:car|private car) (?:cost|prices?|fares?))$/;
    if (childSeat.test(fareTopic) || childFare.test(fareTopic))
      return result('unconfirmed','Check the age band and confirm the seat separately. These examples cover one date.',[section('tour-or-driver#private-ages'),section('tour-or-driver#family-prices'),section('tickets#admission-rule')]);
    // The park and each coach seller have separate rules for children.
    const party=fareTopic.replace(/^(?:how much (?:is it |does it cost )?for |(?:prices?|cost|budget) for )?(?:a |the )?/, '');
    const four=/^(?:family of (?:four|4)|(?:two|2) adults (?:and |with )?(?:two|2) (?:kids|children))(?: (?:price|cost|budget|quote|tickets?))?$/.test(party);
    const family=/^family(?: of (?:four|4))?(?: (?:tour|trip|bus|coach|day trip))? (?:prices?|cost|budget|quote|fares?|tickets?)$/.test(fareTopic);
    const seller=/^(?:mubus|mu bus|jtr|jtr holidays) (?:child|children|kids?|family|group) (?:cost|prices?|fares?|tickets?)$/.test(fareTopic);
    if (four || family || seller || /^(?:(?:price a )?trip for (?:four|4)|(?:children s|child|children|kids?) (?:tour|bus|coach) (?:prices?|fares?|tickets?|cost))$/.test(fareTopic))
      return result('unconfirmed','Examples for one Sunday. Check your date and count every traveller.',[section('tour-or-driver#family-prices'),section('tickets#admission-rule'),section('tickets#student-fares')]);
    if (/^(?:(?:child|children s|children|kids?)(?: admission| entrance| entry| ticket)? (?:tickets?|prices?|cost|fares?|fees?|discounts?)|(?:tickets?|admission|prices?|fares?|entrance fees?) for (?:a child|children|kids))$/.test(fareTopic))
      return result('unconfirmed','Check admission and the tour fare separately. Age and height rules can differ.',[section('tickets#admission-rule'),section('tour-or-driver#family-prices'),section('tickets#student-fares')]);
    if (local && /^(?:after ticket sales end|after last entry|late entry|last scan|ticket cutoff|can i still get in after ticket sales end)$/.test(fareTopic))
      return result('unconfirmed','A dated form alone cannot confirm admission.',[section('tickets#gate-window')]);
    if (/^(?:brickyard(?: retreat)? (?:extra )?breakfast(?: prices?| cost| hours)?|beigou breakfast|brickyard child breakfast)$/.test(fareTopic))
      return result('unconfirmed','Check the room rate and ask the hotel about availability.',[section('food#beigou-breakfast')]);
    if (local && /^(?:(?:snacks?|ice cream|chocolate|food) on the wall|chocolate bar|ice cream)$/.test(fareTopic))
      return result('unconfirmed','The purchase is historical. Pack a snack before going up.',[section('food#ridge-stall')]);
    if (local && /^(?:airport hotel (?:didi|car|taxi|fare)|didi from (?:an )?airport hotel(?: to)?)$/.test(fareTopic))
      return result('unconfirmed','One trip from a hotel near Capital Airport.',[section('tour-or-driver#april-car'),section('transport#april-drive')]);
    if (local && /^(?:april drive|hotel to ticket office|ticket office to cable car|traffic and queues)$/.test(fareTopic))
      return result('unconfirmed','Two intervals from the same visit.',[section('transport#april-drive'),section('tour-or-driver#april-car')]);
    if (local && /^(?:missed the slide|missed the toboggan|one way ticket back down)$/.test(fareTopic))
      return result('unconfirmed','Ask about a separate downhill ticket.',[section('tickets#april-descent')]);
    if (/^(?:klook 3939|klook chairlift and toboggan|klook chairlift|klook snow)$/.test(fareTopic) || (local && /^(?:snow and slide|snow closure|qr code and passport|chairlift qr code|new year slide)$/.test(fareTopic)))
      return result('unconfirmed','Check the package name. A weather change depends on the operator.',[section('tickets#january-chair'),section('tickets#same-code')]);
    if (/^(?:dongsi(?: exit e)?(?: coach| bus| fares?| return| child fare| price)?|25367190|return bus to mutianyu great wall)$/.test(fareTopic) || (local && /^(?:return only|return only ticket|return only bus|ride back only|one way back|return bus to)$/.test(fareTopic)))
      return result('unconfirmed','The Dongsi offer starts in Beijing. A seat just for the ride home was not listed.',[section('transport#dongsi-return'),section('tour-or-driver#dongsi-fares')]);
    if (local && /^(?:queue budget|five hour stop|how long can i queue|tower 19 to tower 6)$/.test(fareTopic))
      return result('unconfirmed','Allow for a wait and the journey back to the group.',[section('tour-or-driver#five-hour-margin'),section('walk#may-crossing')]);
    if (local && /^(?:late sale|afternoon ticket|passport and phone|passport sms)$/.test(fareTopic))
      return result('unconfirmed','A ticket form can still appear when the gate status is unclear.',[section('tickets#late-sale')]);
    if (/^(?:(?:trip com |tripcom )?beijing express(?: (?:tour|layover|layover tour|great wall|registration|tickets|cable car))?|(?:free )?(?:pek|beijing capital airport) (?:layover tour|free tour|great wall tour)|free (?:beijing )?layover tour|free tour from (?:pek|beijing capital airport))$/.test(fareTopic))
      return result('unconfirmed','Sign up in person at PEK. Seats and actual return times vary.',[section('tour-or-driver#beijing-express'),section('tour-or-driver#terminal-clock')]);
    if (/^(?:package g|private car to pek|airport pickup for two|airport drop off at pek|trip com 41422122)$/.test(fareTopic) && (local || fareTopic!=='package g'))
      return result('unconfirmed','Check both directions and the terminal. Airport pickup alone tells you nothing about the return.',[section('tour-or-driver#charter-clock'),section('tour-or-driver#terminal-clock')]);
    if (local && /^(?:didi out taxi back|qingming taxi|taxi back at qingming|didi and taxi)$/.test(fareTopic))
      return result('unconfirmed','Past fares come from one holiday trip. Ask for a fresh quote.',[section('transport#unequal-rides'),section('transport#hotel-clock')]);
    if (local && /^(?:dongzhimen hotel|hotel to chairlift|dongzhimen hotel to chairlift)$/.test(fareTopic))
      return result('unconfirmed','This visitor checked out after meeting the driver.',[section('transport#hotel-clock')]);
    if (/^(?:(?:what time does|when does|is) )?lines(?: great wall happy)?(?: restaurant)? (?:hours|opening hours|saturday hours|open|open on saturday|breakfast|lunch)$/.test(fareTopic))
      return result('unconfirmed','The listing gives a later opening on Saturday. Confirm kitchen service.',[section('food#lines-hours'),section('food#last-order')]);
    if (/^klook (?:passport(?: exchange)?|postcard(?: ticket)?|student ticket|morning (?:admission|ticket)|ticket exchange)$/.test(fareTopic))
      return result('unconfirmed','Allow for a passport check at the window. Enter together on one order.',[section('tickets#postcard-window')]);
    if (/^(?:happy dragon(?: tours?)? (?:lunch|tour|meeting point|price|coach)|does happy dragon include lunch)$/.test(fareTopic))
      return result('unconfirmed','Match the exact option and station. Only one option listed lunch.',[section('tour-or-driver#dragon-lunch'),section('transport#two-exits')]);
    if (/^(?:(?:foreign|international|university) )?student (?:tickets?|fares?|prices?|discounts?|rates?|admission|entry|id|passes?|postcard ticket)$/.test(fareTopic) ||
        /^(?:tickets? for (?:foreign )?students|can (?:international |foreign )?students get a discount|is there a student discount)$/.test(fareTopic))
      return result('unconfirmed','The park and the seller describe different age rules. Confirm the visitor’s eligibility before paying.',[section('tickets#student-fares'),section('tickets#passport-ride')]);
    if (/^(?:wrong passport number|passport (?:error|at the rides|for (?:the )?(?:cable car|shuttle|slide))|change passport number)$/.test(fareTopic))
      return result('unconfirmed','Contact your seller about corrections. Keep the original ID and each ride ticket.',[section('tickets#passport-ride'),section('tickets#student-fares')]);
    if (/^(?:tower 20 to (?:the )?(?:toboggan|slide)|hepingxiqiao (?:coach|tour)|one friday on the wall)$/.test(fareTopic))
      return result('unconfirmed','One visitor reported about 20 minutes in line and ten on the slide. Check your own meeting time.',[section('tour-or-driver#one-friday'),section('tickets#walk-down')]);
    const otherPlace = /\b(badaling|jinshanling|simatai|airport|forbidden city|summer palace|juyongguan|gubeikou|hotel|train|subway|metro|museum)\b/.test(q);
    if (!otherPlace) {
      if (local && !/\b(phone|contact|whatsapp|recommend\w*|review\w*|book now|discount|coupons?|visa|accessible|today|live|tonight|taxi|didi|seniors?|child\w*|bus timetable|916|h23)\b/.test(q)) {
        const topic=q.replace(/\b(?:the )?great wall(?: of china)?\b/g,' ').replace(/\bmutianyu\b/g,' ').replace(/\s+/g,' ').trim();
        if (/^(?:(?:what is the price of|how much (?:is|for)|cost of|compare) (?:a )?)?(?:(?:private|english|english speaking|private english) (?:car|driver|driver guide)|car charter|vip fast pass|private car charter)(?: (?:costs?|prices?|quotes?|for (?:one|two|1|2)(?: adults?)?))?(?: (?:to|at|for))?$/.test(topic))
          return result('unconfirmed','These are dated examples. Confirm the group total, drop-off and admission on your option.',[section('tour-or-driver#pickup-prices'),section('tour-or-driver#noon-prices')]);
        if (/^(?:(?:private|shared|hotel|return|guided) )?(?:transfers?|van|hotel pickup) (?:with|and|including) (?:tickets?|admission|(?:a |the )?cable car|toboggan|(?:a |the )?slide)(?: (?:to|at|for))?$/.test(topic))
          return result('unconfirmed','Check which ride up and down the option covers. We haven’t verified seats or gate access.',[section('tour-or-driver#noon-prices'),section('tickets#ride-pair')]);
        if (/^(?:p ?4(?: car park| coach| bus| parking)?|qianmen (?:to )?p ?4|qianmen (?:bus|coach) (?:tickets?|price|cost)|260 (?:yuan|cny) trip)$/.test(topic))
          return result('unconfirmed','This was one visit. Confirm both stops and the return seat before leaving Beijing.',[section('transport#p4-day'),section('transport#choose')]);
      }
      const service = (first,second,notice='') => result(notice?'unconfirmed':'passage', notice, [section(first),section(second)]);
      if (/^(?:mutianyu (?:great wall )?)?audio ?guides?$/.test(q))
        return service('walk#listen','walk#device-return');
      if (/^mutianyu (?:great wall )?tour guides?$/.test(q))
        return result('passage','',[section('tour-or-driver#guide-choice'),section('tour-or-driver#ask'),section('tour-or-driver#tour-scope')]);
      if (/^mutianyu (?:great wall )?guides?$/.test(q))
        return result('passage','',[section('tour-or-driver#tour-scope'),section('tour-or-driver#guide-choice'),section('tour-or-driver#guided')]);
      if (/^(?:mutianyu (?:great wall )?)?(?:toboggan|slide|slideway) queue$/.test(q))
        return result('unconfirmed','We have no live queue times. Check the line and the last time you can join it on your day.',
          [section('tickets#queue'),section('walk#slide-waits'),section('walk#crowds')]);
      const audio = /\b(audio ?guides?|audio tours?|audio devices?)\b/.test(q);
      const live = /\b(today|tomorrow|now|available|availability|stock|tonight|running|live|sold out)\b/.test(q);
      if (audio && /\b(rent\w*|hire|device|charge|prices?|costs?|pay\w*|fee|deposit|return\w*|refund\w*|pick ?up|collect\w*|desk|how much|mini ?program|available|stock)\b/.test(q)
          && !/\b(download|recordings?|mp3|free|podcast|audiobook)\b/.test(q))
        return service('walk#device-return','walk#listen',live?'Check availability at the visitor centre. We have rental terms only.':'');
      if (!audio && /\b(private (?:english (?:speaking )?)?(?:guide|guided tour)|guide in english|english speaking guide|english guide (?:on the wall|price|cost|fee))\b/.test(q)
          && !/\b(driver|bus|coach|transfer|pickup|pick up)\b/.test(q))
        return service('tour-or-driver#guide-choice','tour-or-driver#tour-scope','Confirm your total, time and guide before booking.');
      if (/\b(qr(?: code)?|barcode|ticket code)\b/.test(q) && /\b(error|reject\w*|fail\w*|gate|window|scan\w*|doesn t work|not work\w*|invalid)\b/.test(q)
          && !/\b(payment|wechat|alipay|bus|coach|shuttle|refund|deposit)\b/.test(q))
        return service('tickets#ticket-error','tickets#list');
      if (/\b(?:jan(?:uary)? 1(?:st)?(?: 2027)?|1(?:st)? jan(?:uary)?(?: 2027)?|new year(?: s)? day 2027)\b/.test(q)
          && !/\b(?:19|20)(?!27\b)\d\d\b/.test(q) && /\b(entry|enter|admission|open\w*|tickets?|sunrise|gate)\b/.test(q))
        return service('walk#january-access','walk#open','The notice covers 1 January 2027. Verify entry for your ticket.');
      if (/\b(?:slide|slideway|toboggan)\b/.test(q) && /\b(?:queue|wait|waiting|line)\b/.test(q) && /\b(long|length|waiting|wait|minutes?|hours?|times?|friday|now|today)\b/.test(q) &&
          !/\b(last|close\w*|closing|cutoff|end|stop|join|deadline|cut off)\b/.test(q))
        return service('walk#slide-waits','tickets#queue','These are past waits. Ask staff about the line today.');
      if (/\b(on board|on the (?:coach|bus)|onboard)\b/.test(q) && /\b(?:extra|add on|buy|upgrade)\b/.test(q)
          && /\b(cable car|chairlift|slide|toboggan)\b/.test(q))
        return service('tickets#coach-extra','tickets#list','Confirm what your operator sells and charges.');
    }
    if (/^(?:(?:what|which) (?:is the )?(?:date|day|time) (?:is it )?(?:in|at) (?:beijing|mutianyu)(?: (?:right )?now| today)?|(?:beijing|mutianyu) (?:local time|date|clock|time zone|time now|date today)|(?:check |convert )?beijing time(?: (?:to|in) (?:my (?:local )?time|london|new york|los angeles|sydney))?|(?:today|tomorrow) in beijing)$/.test(q))
      return result('unconfirmed','Use the Beijing date on the notice. Compare a time with the clock at home. Check actual opening hours separately.',
        [section('walk#open'),section('walk#mondays')]);
    if (/^(?:mutianyu(?: great wall)? )?(?:cable car|chairlift|slide|slideway|toboggan) (?:winter (?:opening )?hours|(?:opening )?hours in winter)$/.test(q))
      return result('unconfirmed','Check the first and last rides with the operator. The park timetable only covers admission and closing.',
        [section(/cable car/.test(q)?'tickets#first-cabin':'tickets#queue'),section('walk#open')]);
    if (/^(?:what time|when) does (?:the )?mutianyu(?: great wall)? (?:open|close) (?:in )?(?:the )?(?:winter|off season)$/.test(q) ||
        /^(?:mutianyu(?: great wall)? )?(?:(?:winter|off season)(?: park)? (?:hours|opening (?:hours|time)|closing (?:hours|time)|last entry|ticket (?:sales|checks)(?: end)?)|(?:last entry|ticket (?:sales|checks)(?: end)?) (?:in )?winter)$/.test(q))
      return result('unconfirmed','See the winter hours listed by the park. Check the notice and your ticket for your date.',
        [section('walk#open'),section('tickets#window-sale')]);
    const dayModes = [/\b(?:trains?|rail(?:way)?)\b/,/\b(?:public buses|buses|bus|916|h ?24)\b/,
      /\b(?:coach(?:es)?|tour coach)\b/,/\b(?:taxis?|di ?di|cab|driver|car)\b/];
    const pairTrip = dayModes.filter(pattern=>pattern.test(q)).length >= 2 &&
      /\b(?:return(?:ing)?|back|on the way home|homeward)\b/.test(q);
    if (local && (pairTrip || /\b(?:return (?:by )?coach only|return only coach|coach (?:for (?:the )?)?return only|coach back only)\b/.test(q)) &&
        !/\b(?:badaling|simatai|jiankou|jinshanling|huanghuacheng|palace|airport\w*|flight\w*|cable ?car|lift|shuttle|slides?|toboggan|fares?|costs?|how much|price\w*|times?|hours?|when|last|miss\w*|how long|delays?|booking site|weather)\b/.test(q))
      return result('unconfirmed','Choose each journey separately. Check the return seat and last connection before leaving Beijing.',
        [section('transport#choose'),section('transport#city-return')]);
    if (/^(?:(?:how (?:can (?:i|we)|to) )?(?:get|getting) to mutianyu(?: great wall)?(?: from beijing)? and back|getting to mutianyu(?: great wall)?(?: from beijing)?|(?:how (?:can (?:i|we)|to) )?(?:get|getting) back from mutianyu(?: great wall)?(?: to beijing)?)$/.test(q))
      return result('passage','',[section('transport#choose'),section('transport#city-return'),section('transport#bus-legs')]);
    const toilet = /\b(?:toilets?|rest ?rooms?|wash ?rooms?|bath ?rooms?|wcs?|loos?|lavatories|lavatory)\b/.test(q);
    const landmark = /\b(?:tower ?(?:7|8|14|15|16|19)|on the wall|shuttle pin [12])\b/.test(q);
    const backOn = /\b(?:re ?ent(?:er|ry)|get back on|return to)\b/.test(q) && /\b(?:stairs|wall|walkway)\b/.test(q);
    if (((toilet && (local || landmark || /^(?:accessible )?(?:toilets?|rest ?rooms?|wash ?rooms?|bath ?rooms?|wc|loos?)$/.test(q))) || (local && backOn)) &&
        !/\b(?:badaling|simatai|jinshanling|jiankou|huanghuacheng|palace|subway|metro|hotels?|airport\w*|trains?|railway|restaurants?|dongzhimen|huairou|916|h ?24|tour bus|on the bus|on board|toilet paper|toilet roll|toilet seats?)\b/.test(q))
      return result('unconfirmed','The maps show toilet markers. Ask staff which toilets are open and whether you can return through the gate on the same ticket.',
        [section('walk#toilets')]);
    if (/^(?:mutianyu(?: great wall)? attractions|things to do at mutianyu(?: great wall)?)$/.test(q))
      return result('passage','',[section('walk#ridge-view'),section('tickets#ride-pair'),section('food#lunch-stop')]);
    if (/\b(?:slides?|slideway|toboggans?)\b/.test(q) &&
        /\b(?:walk(?:ing)? (?:back |all the way |still )?down|(?:walk|hike) instead|on foot instead|stairs? (?:back )?down|steps down|gate on the (?:stairs|steps)|change my mind)\b/.test(q) &&
        !/\b(?:badaling|jinshanling|simatai|jiankou|airport|hotel|beijing city|water slide|subway|theme park|ski resort|walk down to (?:the )?(?:slide|toboggan))\b/.test(q))
      return result('unconfirmed','The map marks a gate near the road. Check the descent with staff before you leave the top. We have no verified walking time.',
        [section('tickets#walk-down'),section('tickets#switch'),section('walk#step-free')]);
    // Route-specific stairs, not a distance or a count inferred from the lift name.
    const atLift=/\b(?:watch ?tower (?:no )?14|tower (?:no )?14|cable car|cableway|gondola|upper station|viewing platform)\b/.test(q);
    const shortAccess=/\b(?:wheel ?chairs?|step free|barrier free|ramps?|accessibility|accessible|limited mobility|no stairs|without (?:steps|stairs))\b/.test(q);
    const finalClimb=/\b(?:stairs?|steps?)\b/.test(q) &&
      !/\b(?:tickets?|book\w*|buy\w*|purchas\w*|reserv\w*|order\w*|how to|instructions?|[1-9]|1[0-35-9]|20|slide|toboggan|hike|how long|valley)\b/.test(q);
    const localLift=local||/\b(?:watch ?tower|tower) (?:no )?14\b/.test(q);
    if(localLift && ((atLift&&(shortAccess||finalClimb)) || /\b(?:ramps?|step free route)\b/.test(q)) &&
       !/\b(?:badaling|jinshanling|huanghuacheng|simatai|jiankou|subway|train|airport\w*|hotels?|toilets?|restrooms?|bus station|restaurants?|rent\w*|hire|discounts?|fees?|fares?|prices?|taxi|drivers?|h ?(?:23|24|80)|916|mubus)\b/.test(q))
      return result('unconfirmed','Check the steep ramp to the platform below Tower 14. The climb onto the wall is separate. We have no verified step count or step-free route.',
        [section('walk#step-free'),section('walk#turn'),section('transport#shuttle-pins')]);
    const accessNeed=/\b(?:wheel ?chairs?|step ?free|barrier free|accessibility|mobility (?:aid|scooter|access|issues?)|limited mobility|without (?:steps|stairs)|avoid (?:steps|stairs)|strollers?|pushchairs?|prams?)\b/.test(q);
    const accessOnly=/^(?:(?:is )?mutianyu(?: great wall)? (?:accessible|stairs|steps)|(?:wheel ?chair|step free) (?:access|route)|wheel ?chair accessible)$/.test(q);
    if ((accessOnly || (local && accessNeed)) &&
        !/\b(?:badaling|jinshanling|huanghuacheng|simatai|jiankou|dongzhimen|huairou|916|h ?24|airport\w*|subway|metro|trains?|railway|hotel\w*|restaurant\w*|toilets?|lockers?|rent\w*|hire|taxis?|drivers?|discounts?|fees?|fares?|prices?|palace|beijing bus|mubus)\b/.test(q)) {
      const stairs=/^mutianyu(?: great wall)? (?:stairs|steps)$/.test(q);
      return result('unconfirmed','We haven’t verified a step-free visit. Check the shuttle stops and cable car in both directions.',
        stairs ? [section('walk#on-foot'),section('walk#step-free'),section('walk#turn')] :
          [section('walk#step-free'),section('transport#shuttle-pins'),section('walk#turn')]);
    }
    const senior=/\b(?:seniors?|elderly|older (?:adults?|visitors?|people)|pensioners?|over (?:60|65|70))\b/.test(q);
    const seniorTicket=/\b(?:tickets?|admission|entry|fees?|rates?|discounts?|concessions?|free|fares?|prices?|reduced)\b/.test(q);
    if (senior && seniorTicket && (local || /^(?:senior (?:tickets?|discounts?|rates?|admission)|tickets for seniors)$/.test(q)) &&
        !/\b(?:badaling|jinshanling|simatai|huanghuacheng|jiankou|museum|palace|trains?|bus(?:es)?|mubus|airports?|flights?|subway|hotels?|tours?|refunds?|drivers?|taxis?|age limits?|height|weight|restaurants?)\b/.test(q))
      return result('unconfirmed','We haven’t verified a senior rate for your visit. Check the admission rules and get a separate quote for the rides.',
        [section('tickets#senior-tickets'),section('tickets#advance'),section('tickets#riders')]);
    // An ordinary weekday, a holiday and an open gate are separate questions.
    const dateTopic=q.replace(/\b(?:the )?great wall(?: of china)?\b/g,' ').replace(/\bmutianyu\b/g,' ').replace(/\s+/g,' ').trim();
    const when=/\b(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|weekends?|weekdays?|qing ?ming|tomb sweeping day|golden week|public holidays?)\b/;
    const calendarOnly=/^(?:(?:on|during|at|in) )?(?:(?:the|a) )?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|weekends?|weekdays?|qing ?ming(?: festival)?|tomb sweeping day|golden week|public holidays?)(?: (?:at|in))?$/;
    if (local && (calendarOnly.test(dateTopic) || /^(?:2027 )?(?:holiday |work )?calendar(?: 2027)?$/.test(dateTopic)))
      return result('unconfirmed','Look up the date first. A holiday or make-up workday can’t tell us when the park opens or how busy it will be.',
        [section('walk#mondays'),section('walk#open'),section('walk#crowds')]);
    // Limit this answer to questions about the park. A bus or a cafe may have different hours.
    const parkOnly=local && dateTopic.split(' ').every(word=>
      when.test(word) || /^(?:a|an|the|is|it|are|does|do|will|be|get|how|when|what|at|in|of|to|for|during|this|next|on|usually|very|too|more|less|or|and|than|park|gate|gates|open|opens|opening|closed|close|closes|closing|times?|hours|crowds?|crowded|crowding|busy|busier|packed|quiet|quieter|golden|week|qing|ming|festival|public|holidays?|tomb|sweeping|day|202[3-7])$/.test(word));
    if (parkOnly && when.test(q) && /\b(open|opens|opening|closed|close|closes|closing|hours)\b/.test(q))
      return result('unconfirmed','Check the park notice for your exact date. The national calendar doesn’t confirm opening hours or the first ride.',
        [section('walk#open'),section('walk#first-lift'),section('walk#mondays')]);
    if (parkOnly && (when.test(q) || dateTopic==='crowds') && /\b(?:crowds?|crowded|crowding|busy|busier|packed|quiet|quieter)\b/.test(q))
      return result('unconfirmed','There’s no crowd count for your date here. Compare the two stretches in a visitor’s account and check the line you need.',
        [section('walk#mondays'),section('walk#crowds'),section('walk#dates')]);
    // A menu or restaurant marker cannot confirm a delivery service or a specific venue.
    const mealWords = /\b(food|meals?|lunch|eat|dining|restaurants?|cafes?|coffee|burger king|starbucks|kitchen|last orders?)\b/.test(q);
    if (mealWords && /\b(deliver(?:y|ies|ed)?|take ?out|room service)\b/.test(q))
      return result('none','');
    if (mealWords && /\b(brickyard|schoolhouse|wing chung house|mu cafe|hotel|resort|halal|kosher|vegan|gluten|allerg\w*)\b/.test(q))
      return result('none','');
    if (local && /\bsubway\b/.test(q) && (mealWords || /\b(open|hours|sandwiches)\b/.test(q)))
      return result('none','');
    // The cafe vouchers are gift sets. Keep single-drink prices and live service unknown.
    if ((local || /\bnorth (?:ticket )?(?:gate|checkpoint)\b/.test(q)) &&
        /\b(coffee|lattes?|americano|cake roll|haohan cup)\b/.test(q)) {
      if (otherPlace || /\b(starbucks|mcdonald ?s|kfc|burger king|buffet|tour|bus|driver|station|tower|yisonglou|tea|delivery|vegan|halal|kosher|gluten|allerg\w*)\b/.test(q))
        return result('none','');
      return result('unconfirmed','The two north checkpoint prices include cake and a souvenir cup. Check today’s service and the price of a drink on its own.',[section('food#north-coffee')]);
    }
    const mealQuery = q.replace(/\b(?:the )?great wall(?: of china)?\b/g,' ').replace(/\bmutianyu(?: wall)?\b/g,' ').replace(/\s+/g,' ').trim();
    if (local && !otherPlace && /^(?:(?:where (?:to|can (?:we|i))|can (?:i|we|you)) eat|(?:(?:is there|where can (?:i|we) get|where is the) )?(?:food|lunch|coffee and cake|snacks?|restaurants?|cafes?))(?: (?:at|near|in|nearby|on the wall))?$/.test(mealQuery))
      return result('unconfirmed','Choose a stop before you descend. Check today’s service and last orders with the shop.',[section('food#lunch-stop'),section('food#north-coffee'),section('food#last-order')]);
    const simpleMeal = local && mealWords && !/\b(badaling|jinshanling|airport|layover|buffets?|tour|guide|bus|coach|dinner|breakfast|price|prices|cost|allergies|daxing|diet|vegetarian|duck|driver|brand|reviews?|payment|pay|cash|tea|menu|mubus|klook|busda|visa|coupon|discount)\b/.test(q);
    if (local && /\b(starbucks|mcdonald ?s|kfc)\b/.test(q)) return result('none','');
    if (simpleMeal && /\b(how late can (?:i|we) order|when (?:can|should) (?:i|we) order|order lunch before|last orders?)\b/.test(q))
      return result('unconfirmed','Ask the kitchen when it stops taking orders, then check your meeting time.',[section('food#last-order')]);
    if (simpleMeal && /\b(open|opens|closed|still there|opening hours|hours|today|now)\b/.test(q))
      return result('unconfirmed','Yisonglou lists 08:30–20:00. Check today’s service and last orders with the restaurant.',[section('food#lunch-stop')]);
    if (simpleMeal && /\b(near|at|by|next to) (?:the )?(?:ticket (?:office|sales|counter|building)|shuttle(?: stop)?)\b/.test(q))
      return result('unconfirmed','Check which ticket office or shuttle stop you mean, then confirm the restaurant is open.',[section('food#lunch-stop'),section('food#last-order')]);
    if (simpleMeal && /\b(?:where can (?:i|we) (?:buy|have)|(?:a )?good|any recommendations for|are there|there) (?:a )?(?:lunch|restaurants?|food)\b/.test(q))
      return result('unconfirmed','Use the map to pick a place to ask. We haven’t checked the food or whether it’s open.',[section('food#lunch-stop')]);
    if (local && mealWords && /\b(costs?|prices?|how much (?:is|does))\b/.test(q) &&
        !/\b(fish|trout|duck|menu|buffets?|tea|tour|bus|tickets?|fares?)\b/.test(q))
      return result('unconfirmed','Yisonglou lists CNY 98 for one or CNY 299 for two or three. Check what is included and when you can use the offer.',[section('food#menu')]);
    if (/^(?:(?:when (?:should|can) (?:i|we) |what time (?:should|can) (?:i|we) )order(?: lunch)?|last orders?(?: for lunch)?|how much time (?:do (?:i|we) (?:have|need) )?for lunch|(?:can (?:i|we) )?order lunch before (?:my |the )?(?:bus|shuttle|pickup)|(?:lunch|restaurant) last orders?|kitchen (?:wait|time)|lunch before (?:my |the )?(?:bus|shuttle|pickup))(?: at)?$/.test(mealQuery))
      return result('unconfirmed','Use the time the kitchen gives you. We can’t check last orders or your ride.',[section('food#last-order'),section('food#lunch-stop')]);
    if ((local || /\b(?:yi song lou|yisonglou|great wall lunch stop)\b/.test(q)) &&
        /^(?:(?:(?:is there|where is|where can (?:i|we) get) )?(?:food(?: options)?|cafes?|coffee|burger king|restaurants?|lunch(?: options)?|dining|yi song lou(?: restaurant)?|yisonglou(?: restaurant)?|lunch stop)(?: (?:at|near|in|on|nearby|at the ticket office|near the ticket office|by the ticket office|by the shuttle|on the wall))?|(?:can (?:i|we|you)|where (?:can (?:i|we)|to)) eat(?: at| near| on the wall)?)$/.test(mealQuery))
      return result('unconfirmed','These are map labels. Ask what’s open and which side of the shuttle ride it’s on.',[section('food#lunch-stop'),section('food#last-order')]);
    // A place name can precede the question. Keep the rest of the query intact
    // so that a fare, a ride duration or another destination gets its own answer.
    const topic = q.match(/^(?:the )?mutianyu(?: great wall)? (.+)$/)?.[1] || '';
    const beforePark = q.match(/^(.+?) (?:at |for |to )?(?:the )?mutianyu(?: great wall)?$/)?.[1] || '';
    const entrance = /^(?:(?:which |where is (?:the )?)?(?:main |park )?(?:gate|entrance)|which (?:gate|entrance) to use|where (?:to|do (?:i|we)|can (?:i|we)) enter|how (?:do|can) (?:i|we) enter|where (?:to|do (?:i|we)) (?:exchange|collect|scan) (?:my |the |our )?(?:voucher|tickets?))$/;
    if (entrance.test(topic) || entrance.test(beforePark))
      return result('unconfirmed','Check whether you need a counter or can go straight to a gate. We can’t confirm the entrance for your booking.',
        [section('tickets#entry-point'),section('transport#roundabout'),section('transport#shuttle-pins')]);
    if (/^(?:how long|how much time)(?: to spend| should (?:i|we) (?:stay|spend))?$/.test(topic)
        || /^(?:how long|how much time)(?: to spend| should (?:i|we) (?:stay|spend))? (?:at|in) (?:the )?mutianyu(?: great wall)?$/.test(q))
      return result('unconfirmed','For a whole trip, work back from your return time. For the walk, choose a turnaround point. If you mean distance, check the length of the wall.',
        [section('tour-or-driver#half-day'),section('walk#stop-time'),section('walk#ridge-length')]);
    if (/^do (?:i|we|you) (?:need|have to take) (?:a |the )?cable car$/.test(topic)
        || /^do (?:i|we|you) (?:need|have to take) (?:a |the )?cable car (?:at|for|to visit) (?:the )?mutianyu(?: great wall)?$/.test(q))
      return result('unconfirmed','Two mapped paths reach the wall on foot. Confirm an open route up and a way back down before deciding which rides to buy.',
        [section('walk#on-foot'),section('tickets#list'),section('walk#open')]);
    if (/^(?:east or west|west or east) which is better$/.test(topic))
      return result('passage','',[section('walk#sides'),section('walk#tower-plan')]);
    if (/^(?:what time does it|when does it) open$/.test(topic)
        || /^(?:what time|when) does (?:the )?mutianyu(?: great wall)? open$/.test(q))
      return result('unconfirmed','Check first admission for your date. The ticket counter, shuttle and uphill rides may start at different times.',
        [section('walk#open'),section('walk#first-lift'),section('tickets#window-sale')]);
    if (/^(?:the )?(?:beijing )?(?:mutianyu (?:section of (?:the )?)?great wall|great wall (?:of china )?(?:at )?mutianyu)(?: section)?$/.test(q)
        || /^(?:how (?:do (?:i|we)|to) visit|where to go)$/.test(topic))
      return result('passage','',[section('transport#choose'),section('tickets#list'),section('walk#route')]);
    if (topic==='facts')
      return result('passage','',[section('walk#bricks'),section('walk#wall-height'),section('walk#ridge-length')]);
    if (/^(?:mutianyu (?:great wall )?)?(?:how many (?:steps|stairs) (?:from |between )?|(?:steps|stairs|step count) (?:from |between )?)(?:towers? )?(?:19 (?:to|and) (?:tower )?20|4 (?:to|and) (?:tower )?1)$/.test(q))
      return result('unconfirmed', /\b19\b/.test(q) ?
        'One guide reported 455 steps on the climb from Tower 19 to 20. His count starts up on the wall.' :
        'One guide reported 726 steps on the climb from Tower 4 towards Tower 1. The approach from the chairlift is separate.',
        [section('walk#turn')]);
    if (/^(?:how many steps(?: are there)?|step count|number of steps)$/.test(topic)
        || /^(?:how many steps|how many steps are there|number of steps) (?:at|on|in) (?:the )?mutianyu(?: great wall)?$/.test(q))
      return result('unconfirmed','The park lists more than 1,100 steps on each approach. A guide counted 726 steps on the east climb and 455 on the west. We have no verified step count for a complete visit. These stretches are separate.',
        [section('walk#turn'),section('walk#on-foot'),section('walk#tower-plan')]);
    if (/^how many hours(?: to spend| to visit)?$/.test(topic)
        || /^how long to (?:explore|see) (?:the )?mutianyu(?: great wall)?$/.test(q))
      return result('unconfirmed','For a visit, count both journeys and leave time for the way down. For opening hours, check your date with the park.',
        [section('tour-or-driver#half-day'),section('walk#stop-time'),section('walk#open')]);
    if (/^(?:from )?beijing to mutianyu(?: great wall)? (?:how long|how much time)$/.test(q))
      return result('unconfirmed','Check where your journey ends. Reaching a drop-off point still leaves the trip up to the wall.',
        [section('transport#one-way'),section('transport#shuttle-pins')]);
    const liftQuery = (topic || beforePark || q).replace(/\bmutianyu(?: great wall)? /g, '').replace(/\b(?:cablecar|chair lift)\b/g, name => name==='cablecar' ? 'cable car' : 'chairlift');
    if (/^(?:cable car|chairlift) (?:how long|(?:ride |journey )?(?:time|duration|length))$/.test(liftQuery)
        || /^(?:how long is|length of|how many minutes (?:on|is)|how long on) (?:the |a )?(?:cable car|chairlift)(?: ride| trip)?(?: up| down)?$/.test(liftQuery)
        || /^how long does (?:the |a )?(?:cable car|chairlift)(?: ride)? take(?: up| down)?$/.test(liftQuery))
      return result('unconfirmed','For time on board, the park lists 12 minutes by cable car and the ticket seller lists about six by chairlift. Add the wait separately. The map shows the distance.',
        [section('tickets#lift-time'),section('tickets#rejoin')]);
    if (/^(?:(?:north|east|west|south|wall) entrance|entrance (?:address|great wall))$/.test(topic))
      return result('unconfirmed','The park directs cable car passengers to the North Ticket Gate. We haven’t confirmed your seller’s voucher collection point. Check your booking.',
        [section('tickets#entry-point'),section('transport#address')]);
    if (/^(?:admission|entry|entrance)(?: ticket)? (?:fee|price|cost)$/.test(topic))
      return result('unconfirmed','For 20 December 2026, the park showed CNY 40 for ordinary adult admission and CNY 15 for the return shuttle. Check your own date and ticket category.',
        [section('tickets#advance'),section('tickets#list'),section('tickets#bundles')]);
    if (/^(?:how|where) to (?:buy|book) tickets$/.test(topic)
        || /^where to (?:book|buy) (?:the )?mutianyu(?: great wall)? tickets$/.test(q))
      return result('unconfirmed','Check the park’s website for your date. Confirm what to do if you can’t complete the purchase online.',
        [section('tickets#official'),section('tickets#booking-help'),section('tickets#entry-point')]);
    const square = /\btian ?an ?men\b/.test(q);
    const qian = /\bqian ?men\b/.test(q);
    // A question about a pictured sign differs from a request for a translation or a live pickup.
    const anotherTrip = /\b(?:badaling|simatai|jinshanling|jiankou|airport\w*|flights?|mubus|busda|viator|klook|train\w*|railway|baggage|luggage|palace|hiking|towers?|restrooms?|toilets?|restaurants?|menu|food|cable ?cars?|chair ?lift|hotel\w*|great wall marathon|forbidden city|summer palace)\b/.test(q);
    const coachText = /\b(?:bus|coach|windscreen|windshield)\b/.test(q)
      && /\b(?:writing|written|lettering|characters?|words|green (?:bus |coach )?sign)\b/.test(q)
      && /\b(?:qian ?men|photo\w*|pictures?|windscreen|windshield|green)\b/.test(q);
    if (coachText && !anotherTrip && !/\b(?:h ?\d+|916|bus stop|platform|station|bus number|shuttle|stop list|timetables?|tickets?|price\w*|fares?|times?|today|now|booking)\b/.test(q)) {
      return result('passage','',[section('transport#coach-photo'),section('transport#qianmen-exits')]);
    }
    const showStop = /^show (?:my |the )?stop$/.test(q);
    const languageGap = /\b(?:without (?:a translator|an interpreter|(?:knowing |speaking |reading |any )?(?:chinese|mandarin))|(?:no|little) (?:experience with )?(?:chinese|mandarin)|(?:can t|cant|cannot|don t|dont|do not) (?:read|speak|know|understand) (?:(?:any|much) )?(?:chinese|mandarin)|english (?:only|speakers?)|only speak english|language barrier|no shared language)\b/.test(q);
    const busSign = /\b(?:signs?|signage|stop names?|route maps?|bus boards?)\b/.test(q)
      && /\b(?:english|read|understand)\b/.test(q);
    const busTrip = /\b(?:916|h ?24|bus(?:es)?|huairou|dong ?zhi ?men)\b/.test(q);
    if (!anotherTrip && (local || /\b(?:916|h ?24|huairou|dong ?zhi ?men)\b/.test(q) || showStop)
        && (languageGap || busSign || showStop)
        && !/\b(?:guide\w*|tours?|commentary|prices?|how much|fares?|refund\w*|tickets?|hours?|weather|visa|opening|new year|shuttles?|subway|metro|ski\w*|restaurants?|food|snow|toboggan|slide|closed|gates?|reservation\w*)\b/.test(q)) {
      const shared = section('transport#show-stop');
      if (/\b(?:drivers?|taxis?|cars?|di ?di)\b/.test(q) && !busTrip)
        return result('unconfirmed','Ask the driver to mark the drop-off and pickup points before you agree on the ride.',
          [section('transport#address'),section('transport#driver')]);
      if (/\b(?:affordable|cheap\w*|budget|economic\w*|inexpensive\w*)\b/.test(q))
        return result('unconfirmed','Check fares for each leg and compare the round trip with a quote for your whole group.',
          [shared,section('transport#local-fares'),section('transport#costs')]);
      if (!/\b(?:qian ?men|coach)\b/.test(q))
        return result('unconfirmed','For the 916 Express and H24, point to your stop and check the direction. We can’t confirm which signs have English text.',
          [shared,section('transport#bus-legs'),section('transport#stop-order')]);
    }
    if (!anotherTrip && /\bdrivers?\b/.test(q) && /\b(?:speak\w* english|english speak\w*)\b/.test(q)
        && !/\b(?:tours?|guides?|fees?|hours?|prices?|costs?|how much|quotes?|airports?|taxis?|bus|coach|shuttle)\b/.test(q))
      return result('unconfirmed','Confirm the language with the provider. Ask separately who will walk with you on the wall.',
        [section('tour-or-driver#tour-scope'),section('transport#driver'),section('transport#address')]);
    const cityTrip = /\b(?:dong ?zhi ?men|qian ?men|wang ?fu ?jing|jian ?guo ?men|916|subway|metro|line [128]|mutianyu)\b/.test(q);
    const otherCityTopic = /\b(?:badaling|jinshanling|simatai|jiankou|airport\w*|flights?|hotels?|cars?|taxi\w*|di ?di|uber|drivers?|fares?|pay\w*|cost\w*|prices?|how much|weather|snow|rain|tickets?|open\w*|clos\w*|timetables?|schedule\w*|hours?|times?|how long|distance|walking|walk|restaurants?|food|photos?|pictures?|sign|windshield|windscreen|shuttle|palace|forbidden|summer|reddit|temple|shopping|history|flag|museum\w*|luggage|toilets?|wheelchairs?|accessible)\b/.test(q);
    if (!otherCityTopic && square && (cityTrip || /^tian ?an ?men(?: (?:square|east|west))?$/.test(q))) {
      const hub = qian ? 'transport#qianmen-exits' : 'transport#transfer';
      return result('unconfirmed','Start at the subway station you can reach. Check open entrances, departure times and your pickup point on the day.',
        [section('transport#square'),section(hub),section('transport#wangfujing')]);
    }
    if (!otherCityTopic && qian && !square &&
        (/\b(?:exits?|e[123]|e [123]|meeting|pickup|pick up|boarding|meet)\b/.test(q) ||
         (local && !/\b(?:wang ?fu ?jing|dong ?zhi ?men|jian ?guo ?men)\b/.test(q)))) {
      return result('unconfirmed','Check the full exit code and the meeting pin on your booking. We haven’t confirmed where your coach stops.',
        [section('transport#qianmen-exits'),section('transport#square'),section('transport#shuttle-ticket')]);
    }
    const nightVisit=/\b(?:night|evening|lights|lighting|illuminated|illumination|lit up|after dark|floodlit)\b/.test(q);
    if ((local && nightVisit || /^(?:are|were|will) (?:there|the towers|the walls?) (?:be )?(?:any )?(?:lights|lit|lit up|illuminated) (?:at night|after dark)$/.test(q))
        && !/\b(?:ba ?da ?ling|si ?ma ?tai|jin ?shan ?ling|gubei|jiankou|huanghuacheng|forbidden city|summer palace|train\w*|gao ?tie|airports?|hotels?|sleep|camp\w*|bus|buses|coach(?:es)?|taxi|di ?di|subway|metro|restaurant\w*|food|sunrise|sunset|photographer\w*|golden hour|morning|daylight|backlit|traffic|rain|snow|weather|drones?|flights?|world|packing|luggage)\b/.test(q)
        && !/\blight (?:rain|rail|traffic|jacket|pack|hike|walk|meal|show)\b/.test(q)
        && !/\b(?:light|lights) (?:from|for|at) (?:tower )?(?:13|14|15)\b/.test(q)) {
      const evening=section('walk#evening');
      if (/\b(?:slide|chair ?lift|toboggan|cable ?car|rides?)\b/.test(q))
        return result('unconfirmed','Check the last time you can join the downhill line. An evening ticket alone can’t confirm a ride back.',[evening,section('tickets#queue'),section('walk#open')]);
      const second=/\b(?:tours?|guided?)\b/.test(q)?'tour-or-driver#tour-scope':/\b(?:tickets?|entry|admission|book\w*|price\w*|cost)\b/.test(q)?'tickets#official':'walk#open';
      return result('unconfirmed','For Mutianyu, we haven’t verified evening access or lighting for your date. Check the towers, the lighting times and how you’ll get down.',
        [evening,section(second),section('walk#sunset')]);
    }
    if (/\bgao ?tie\b/.test(q) && (local || /^(?:did you (?:catch|take) (?:the )?gao ?tie(?: to go)?|gao ?tie)$/.test(q))
        && !/\b(?:badaling|simatai|shanghai|airport|xi an|tianjin|price\w*|fare\w*|ticket\w*)\b/.test(q))
      return result('unconfirmed','Which station is on the ticket? We can’t confirm a direct high-speed train to Mutianyu. Check the train stop and the onward connections separately.',
        [section('transport#rail'),section('transport#choose')]);
    if (q==='beijing tower') return result('clarify','Which tower do you mean? For the wall, try a tower number or the name Mutianyu.');
    if ((local || /\b(?:on the wall|on the great wall|tower 14)\b/.test(q)) &&
        /\b(?:shade|shaded|shady|benches|bench|rest stops?)\b/.test(q) &&
        !/\b(?:restaurant|tour|bus|hotel|summer palace|badaling|jinshanling|forbidden city)\b/.test(q))
      return result('unconfirmed','The trees leave parts of the walk exposed. We can’t confirm a shaded seat or an open tower for your visit.',
        [section('walk#shade'),section('walk#tower-plan')]);
    const palace = /\b(summer palace|forbidden city|palace museum)\b/.test(q);
    const wall = local || /\bgreat wall\b/.test(q);
    const twoSights = (palace && wall) || /\b(two sights in one day|wall or the palace first|both entry windows)\b/.test(q);
    const markers = /\b(beigongmen|meridian gate|gate of divine might|palace gates?)\b/.test(q);
    if ((twoSights || markers) &&
        !/\b(airport|air port|flights?|lay ?over|pek|pkx|prices?|fares?|costs?|cheaper|expensive|hotels?|train|buses|bus|metro line|ticket price|timetable|closing|opening|open|closed|tickets? online|visa|weather|snow|rain|crowds?|crowded|busier|drivers?|taxis?|di ?di|badaling|simatai|jinshanling|jiankou|reddit|viator|trip com|klook)\b/.test(q)) {
      const hits=[section('tour-or-driver#two-stops')];
      if (/\b(guided?|tours?|packages?)\b/.test(q)) hits.push(section('tour-or-driver#tour-scope'));
      if (twoSights) hits.push(section('tour-or-driver#onward'));
      return result('unconfirmed','We haven’t confirmed a transfer, entry slot or pickup point. Compare both orders using the times on your bookings.',hits);
    }
    const dimensions = section('walk#wall-height');
    const walks = section('walk#tower-plan');
    const distances = section('walk#ridge-length');
    const otherTrip = /\b(?:badaling|jiankou|jinshanling|simatai|gubeikou|huanghuacheng|shanghai|airport|bus(?:es)?|trains?|metro|hotel|flights?|lay ?over|taxi|didi|palace|platform|line|exit|am|pm)\b/.test(q);
    if (!otherTrip && !palace) {
      const sixBack = /\b6 (?:to )?(?:(?:watch)?tower )?20 (?:and )?(?:then )?(?:(?:back|return) )?(?:to )?(?:(?:watch)?tower )?6\b/.test(q)
        || /\b6 to (?:(?:watch)?tower )?20 (?:and back|round trip|return)\b/.test(q);
      if (sixBack && (local || /\b(?:walk\w*|hik\w*|(?:watch)?towers?|great wall)\b/.test(q) || /^6 (?:to )?20 (?:to )?6$/.test(q)))
        return result('unconfirmed','Allow for about 4.67 km between the towers, plus the walk to your ride. We can’t predict your pace or confirm which paths will be open.',
          [section('walk#six-return'),walks,section('walk#stop-time')]);
      if (/\b(?:how fast|speed)\b/.test(q) && /\b(?:slide|toboggan|slideway)\b/.test(q) && !/\b(?:queue|wait\w*|ticket\w*|sell|book\w*)\b/.test(q))
        return result('unconfirmed','We haven’t verified a speed. The length on the map can’t tell you how fast you’ll go. Ask about ride time and the wait separately.',
          [section('tickets#ride-length'),section('tickets#queue')]);
      if (/\bup (?:to |at )?(?:tower )?14\b.*\bdown (?:from |at |near )?(?:tower )?6\b/.test(q) && /\b(?:tickets?|fares?|passes?|return|rides?)\b/.test(q))
        return result('unconfirmed','Ask the seller to show you the ride up at 14 and the ride down near 6 on your booking. Check for an extra fare.',
          [section('tickets#ride-pair'),section('tickets#bundles')]);
    }
    if (/^how long (?:does|will|would) (?:a (?:trip|visit) to |visiting )?mutianyu(?: great wall)? take$/.test(q))
      return result('unconfirmed','Start with the time you need to be back. Subtract both journeys, transfers and queues to see how long you’ll have on the wall.',
        [section('tour-or-driver#half-day'),section('walk#stop-time'),section('tour-or-driver#return-plan')]);
    if (/^(?:(?:the )?(?:mutianyu(?: great wall| wall)?|great wall (?:of china )?(?:at )?mutianyu|tower 14) )?(?:elevation gain|total (?:ascent|climb)|cumulative (?:ascent|climb))$/.test(q))
      return result('unconfirmed','One recorded section gained 275 metres and included a detour. Check your own route and turning point.',[walks,dimensions]);
    if (/^(?:(?:mutianyu(?: great wall| wall)?|great wall (?:of china )?(?:at )?mutianyu|tower 14) (?:height above sea level|altitude|elevation)|(?:elevation|altitude) (?:of |at )?(?:mutianyu(?: great wall| wall)?|tower 14))$/.test(q))
      return result('passage','',[dimensions,walks]);
    if (/^(?:(?:how (?:tall|wide|high) is |(?:height|width) of )(?:the )?(?:mutianyu(?: great wall| wall)?|(?:great )?wall at mutianyu)|mutianyu(?: great wall| wall)? (?:height|width)|(?:how (?:tall|high|wide) is the wall|wall height|wall width|height of the wall))$/.test(q))
      return result('passage','',[dimensions]);
    if (/^(?:mutianyu (?:great wall )?)?(?:tower|watchtower) \d{1,2} to (?:tower |watchtower )?(?:\d{1,2}|great corner tower|dajiaolou) (?:walking |hiking )?(?:time|duration|minutes|how long)$/.test(q))
      return result('unconfirmed','Distance alone can’t give your walking time. For a return walk, use your own outward time and allow extra for the climb back.',[section('walk#stop-time'),walks]);
    const pin = q.match(/^(?:mutianyu (?:great wall )?)?tower (\d{1,2})( view)?$/);
    if (pin) {
      const n=Number(pin[1]);
      if (n>20 || n<2 || n===4)
        return result('unconfirmed','We haven’t matched this number to a stop on our route. Check the current park map and open paths.',[distances]);
      if (pin[2])
        return result('unconfirmed','We haven’t verified the view from that particular tower. Check its position and today’s walking limits.',[distances,walks]);
      if (n===15 || n===16) return result('unconfirmed','The pins west of 14 carry conflicting labels.',[section('walk#numbers'),walks]);
      if (n>14 || n<6) return result('passage','',[distances,walks]);
    }
    const pair = q.match(/^(?:(?:how far is it from|distance from) )?(?:mutianyu (?:great wall )?)?(?:tower|watchtower) (\d{1,2}) to (?:tower |watchtower )?(\d{1,2}|great corner tower|dajiaolou)(?: distance| walking distance)?$/);
    if (pair) {
      const endpoints = [pair[1],pair[2]];
      if (endpoints[0]===endpoints[1]) return result('clarify','Where will you turn around? Add at least one different stop for a return walk.',[walks]);
      if (endpoints.some(k=>/^\d+$/.test(k) && (+k<2 || +k>20 || +k===4)))
        return result('unconfirmed','Check the numbers on the signs. Our route runs between Tower 20 and the Great Corner Tower. We haven’t matched every number to a building.',[distances,walks]);
      if (endpoints.includes('15') || endpoints.includes('16'))
        return result('unconfirmed','Map labels disagree west of 14. Compare the two pins before you select a turning point.',[section('walk#numbers'),walks]);
      return result('passage','',[walks,distances]);
    }
    // The same line numbers occur outside Beijing. A place or a local stop
    // gives context. Avoid treating a business or another network as this bus.
    const branch = /\bh ?(?:23|24)\b/.test(q);
    const beijingPlace = /\b(?:bei ?jing|pekin(?:g)?|mu ?tian ?yu|great wall|huai ?rou|dong ?zhi ?men|yu ?jia ?yuan|guo ?jia ?wu|huang ?hua ?zhen|tie ?kuang ?yu)\b/.test(q);
    const express = /\b916\b/.test(q);
    const localBus = beijingPlace || express;
    const branchNumber = /\bh ?(?:7|23|24|35|36|50|71|80)\b/.test(q);
    const askForStop = () => result('clarify','Which city and stop do you mean? This guide covers buses between Beijing and Mutianyu.');
    // A route number is shared by many networks. When a short route search
    // adds an unfamiliar place, ask before offering a Beijing connection.
    if (!beijingPlace && /\b(?:buses|bus|routes?)\b/.test(q) && !missedChange(q)) {
      if (/\b(?:myciti|go bus terminal|chinatown point)\b/.test(q)) return askForStop();
      const numbered = /\b(?:\d{1,4}h?|[a-z]\d{1,4})\b/.test(q);
      if (!express && !branchNumber && /^bus \d{1,4}[a-z]?$/.test(q)) return askForStop();
      if (!express && !branchNumber && numbered &&
          /\b(?:routes?|timetables?|schedules?|bus times?)\b/.test(q)) return askForStop();
      if ((express || branch) && /\b(?:al ain|delhi|edmonton|rome|roma|dublin|london|venice|venezia|madrid|adelaide|sydney|barcelona)\b/.test(q))
        return askForStop();
      const shortRoute = /^(?:the |bus |route |bus route )?(?:h ?2[34]|916)\b/.test(q);
      const otherTask = /\b(?:when|how|where|what|which|can|could|will|do|signs?|photo\w*|pics?|pictures?|change|transfers?|boarding|tickets?|price|cost|cash|card|payments?|pay|back|home|fares?)\b/.test(q);
      if (shortRoute && !otherTask) {
        const routeWord = /^(?:to|in|and|for|a|the|of|is|it|at|with|on|from|near|me|bus|routes?|express|regular|local|slow|fast|map|stops?|schedules?|tables?|timetables?|timings?|times?|today|station|first|last|return|pdf|download|wall|916|h|h?2[34])$/;
        if (q.split(' ').some(word => !routeWord.test(word))) return askForStop();
      }
    }
    if (!beijingPlace && /^(?:sunday|weekend|weekday|holiday) service bus times?$/.test(q)) return askForStop();
    if (/^(?:what time (?:does )?)?express (?:close|open|hours)$/.test(q)) return result('none','');
    if (!beijingPlace && /^[a-z]{2,5} (?:schedule|timetable)$/.test(q) && !/\b(?:bus|train|coach|metro|tour)\b/.test(q))
      return askForStop();
    if (/^(?:how long (?:to|should (?:i|we)) visit|how much time (?:at|for)) mu ?tian ?yu(?: great wall)?$/.test(q))
      return result('passage','',[section('tour-or-driver#half-day'),section('walk#stop-time'),section('tour-or-driver#return-plan')]);
    if (/^how (?:to|can (?:i|we)|do (?:i|we)) visit mu ?tian ?yu(?: great wall)?(?: from bei ?jing)?$/.test(q)) {
      const start = section('transport#choose');
      start.title = 'Start with the journey back';
      start.note = 'Choose your ride and check where and when it leaves the wall. Then check which tickets you need and pick a walk that fits.';
      return result('passage','',[start,section('tickets#list'),section('walk#route')]);
    }
    if (!local && !/\b(?:great wall|huai ?rou|dong ?zhi ?men|916)\b/.test(q)) {
      if (/^(?:what time does )?(?:beijing|china) express (?:hours|close|open|reviews?|near me)$/.test(q))
        return result('none','');
      if (/\b(?:beijing to (?:hong kong|shanghai|nanjing)|(?:singapore|china) to beijing)\b/.test(q))
        return result('none','');
    }
    if(branch && !localBus && !missedChange(q)) {
      const other = /\b(?:barcelona|adelaide|venice|venezia|leipzig|london|sydney|rome|paris|madrid|berlin|music|business|bookshop|buchhandlung|perfume|fragrance|hermes|parcheggio)\b/.test(q);
      const context = /\b(?:bus|stops?|change|transfer|timetables?|times?|schedules?|fares?|prices?|cost|payment|late|ride|boarding|direction|route|sign|platform|last|first|next|back|return|home|connect\w*|catch\w*|h ?(?:7|35|36|50|71|80))\b/.test(q);
      if(other || (!context && !/^(?:the )?h ?(?:23|24)$/.test(q)))
        return result('clarify','This guide covers buses near Mutianyu in Beijing. If that’s your route, add the place or stop name.');
    }
    // A district or another city's public transport can look like a request for our bus route.
    if (!local && /\b(kew gardens|richmond park|lirr|long island rail road|haikou|sanya|yu ?jia ?yun)\b/.test(q)) return result('none','');
    if (/^beijing airport (?:review|reviews)$/.test(q)) return result('none','');
    if (/\bhuai ?rou\b/.test(q) && !local && !/\b(?:916|h ?24|h ?23|great wall|dong ?zhi ?men|huai ?rou bei ?da ?jie)\b/.test(q)) {
      if (/\b(?:laborator\w*|science city|commission|observ\w*|marriott|aloft|weather|places to visit|shanghai)\b/.test(q)) return result('none','');
      if (/^huai ?rou(?: beijing)?(?: china| district| town| station)?$/.test(q))
        return result('clarify','Which stop do you mean? Try “Huairou Beidajie” for the bus change or “Yanqihu” for the train.');
    }
    if (/^(?:i |we )?(?:missed|went past) (?:my |our |the )?(?:bus )?(?:stop|change|transfer)$/.test(q))
      return result('clarify','Were you on the H24 from the wall? Compare the stops after Huairou Beidajie. If you missed a departure instead, check the next connection.',[section('transport#missed-change'),section('transport#return-window')]);
    if (/^huai ?rou bus station$/.test(q))
      return result('clarify','Huairou Bus Station is the destination on the outbound Express. Huairou Beidajie is the earlier stop for the H24 change.',[section('transport#bus-legs'),section('transport#transfer')]);
    // Compare two rail trips only. Extra destinations, day tours and specialist requests
    // need their own evidence. A station pin alone says nothing about a train service.
    const wallPair = q.replace(/\bba da ?ling\b|\bbada ling\b/g,'badaling')
      .replace(/\b(?:the )?great wall(?: of china)?\b/g,' ').replace(/\s+/g,' ').trim();
    const ridgeChoice = wallPair.replace(/^(?:should (?:i|we) (?:take|choose) |which (?:is better|side) |at )/,'');
    const atBadaling = ridgeChoice.replace(/^(?:the )?badaling /,'').replace(/ (?:at |in )?badaling$/,'');
    if (/^(?:badaling .+|.+ (?:at |in )?badaling)$/.test(ridgeChoice) &&
        /^(?:north (?:vs|or|versus) south|south (?:vs|or|versus) north|(?:north |south )?(?:cable car|funicular)|north tower 8|south tower 4)(?: line| route| side| section| hours)?$/.test(atBadaling))
      return result('unconfirmed','The notice gives scheduled hours. Check today’s service and last downhill boarding before buying.',[section('transport#badaling-rides')]);
    if (/^(?:badaling (?:vs|or|versus) mutianyu|mutianyu (?:vs|or|versus) badaling) (?:views?|for (?:the )?views?|scenery)$/.test(wallPair))
      return result('unconfirmed','Compare viewpoints and how to reach them. Visibility and open paths depend on the day.',[section('transport#wall-views')]);
    const chooseWall = /^(?:(?:beijing|at|which is better|is|compare|should (?:i|we) (?:choose|visit)|which (?:section|one)) )?(?:badaling (?:versus|vs|or) mutianyu|mutianyu (?:versus|vs|or) badaling)(?: (?:which (?:one )?is better|is better|better|by (?:train|rail)|from beijing|for a day trip|for one day|in (?:winter|december|march)))?$/.test(wallPair);
    const shortStay = wallPair.replace(/^(?:two|2) days in beijing /,'').replace(/^(?:(?:day|friday) )?should (?:i|we) go for /,'');
    const stayChoice = /^(?:badaling or mutianyu|mutianyu or badaling)$/.test(shortStay);
    const changePlan = /^(?:(?:should|can) (?:i|we) )?(?:switch|change) (?:from )?(?:badaling to mutianyu|mutianyu to badaling)$/.test(wallPair);
    const stationName = /^(?:ba ?da ?ling(?: great wall| ?chang ?cheng)? (?:railway |train )?station|ba ?da ?ling(?: great wall)? train|two stations at badaling)$/.test(q);
    if (chooseWall || stationName || stayChoice || changePlan) {
      const intro = stationName ? 'Badaling and Badaling Great Wall are different station names. Check both tickets. We have no live train information.' :
        changePlan ? 'Check how much walking time each rail trip leaves. Confirm new tickets and any change or cancellation terms before switching.' :
        'Check one rail trip or compare the time left for a walk on the same date. Confirm opening dates and return services separately. We can’t predict crowds or conditions.';
      return result('unconfirmed',intro,[section('transport#which-wall')]);
    }
    const elsewhere = /\b(ba ?da ?ling|jin ?sha(?:n)? ?ling|si ?ma ?tai|jian ?kou|huang ?hua ?cheng|zheng ?bei ?lou|other sections?|another section)\b/.test(q);
    const onFoot = /\b(walk\w*|hik\w*|trek\w*|trail\w*|on foot|crossing|traverse)\b/.test(q);
    const approach = local && /\b(half ?way|midway|(?:the )?middle|somewhere (?:in )?between|part ?way)\b.*\b(to|toward\w*|reach|end at|finish at)\b.*\bmutianyu\b/.test(q);
    const between = /\b(wild (?:great )?wall|unrestored|unrenovated|unmaintained|off trail|cross section|through hike|thru hike|one section to another|between sections|between two sections)\b/.test(q);
    if ((onFoot && (elsewhere || between || approach)) || (approach && /\b(start\w*|begin\w*|trek\w*|from)\b/.test(q) && !/\b(bus|taxi|coach|driver|train)\b/.test(q))
        || (local && /\b(jian ?kou|zheng ?bei ?lou)\b/.test(q))) {
      return result('crossing', 'Our walking map covers a short stretch inside Mutianyu. We haven’t verified a route in from another section. Ask the park which entrances and paths are open for your date.');
    }
    if (/\b(danger\w*|unsafe|is it safe|is this safe|safe to|is the route safe)\b/.test(q)
        && (onFoot || /\b(route|path|wall|sections?|towers?)\b/.test(q)))
      return result('route', 'We can’t assess the condition of a path from here. Check the specific section, the entrances and any closures with park staff before you set out.');
    if (/\b(which (?:one )?is better|which would you (?:choose|recommend))\b/.test(q)
        && !/\b(east|west|towers?|walk|lift|slide|cable ?car|chairlift|driver|bus|tour|food|lunch|morning|afternoon)\b/.test(q))
      return result('clarify', 'Which two options are you comparing? Try a pair of topics such as “east or west” or “tour or driver”.');
    const taxi = /\b(taxis?|cabs?|di ?di|ride hail\w*|rideshare\w*)\b/.test(q);
    const priceLimit = /\b(budget|ceiling|limit|less (?:than )?\d+|under \d+|below \d+|at most \d+|no more than \d+)\b/.test(q);
    const fare = /\b(fares?|prices?|costs?|charge\w*|how much(?! time)|rates?|what (?:will|would|should) (?:we|i) pay)\b/.test(q);
    if ((express || branch) && !taxi && !elsewhere &&
        (fare || /\b(?:pay|payment|cash|alipay|we ?chat pay|transit code)\b/.test(q)) &&
        !/\b(?:tour|shuttle|coach|bundle|cable|admission|slide|train|metro|subway|airport|hotel|restaurant|shop|underwear|dong ?zhi ?men wai)\b/.test(q))
      return result('unconfirmed','We have no verified fare or payment method for your bus. Check each change and the return trip before adding the fares.',
        /\bh ?23\b/.test(q) ? [section('transport#roundabout')] : [section('transport#local-fares'),section('transport#bus-legs')]);
    const comparing = /\b(split|divide|per person|budget|ceiling|limit|quote\w*|extra\w*|waiting|waits?|two rides|break even|compare quotes|share the fare)\b/.test(q);
    if (taxi && priceLimit && !elsewhere && !/\b(tickets?|minutes?|hours?|km|miles?|people|passengers?)\b/.test(q))
      return result('ceiling', 'Use the calculator to test a budget against your own quotes. We have no live fares or availability.', [section('transport#budget')]);
    if (taxi && fare && !comparing && !/\b(cable car|tickets?)\b/.test(q)) {
      if (!elsewhere && /\b(airport|flight|layover|pek|pkx)\b/.test(q))
        return result('airport', 'We have no confirmed airport fares. Get a quote for your terminal and date. For a connection, check how much time both journeys would leave you.', [section('tour-or-driver#half-day')]);
      const pickup = /\b(get|getting|got|find|finding|book|booking|hail|available|availability|possible|easy|hard|difficult|reliable)\b/.test(q);
      const returning = /\b(ride back|back from|back to|on the way back|return ride|return journey|ride home|from mutianyu|both ways)\b/.test(q);
      if (!elsewhere && pickup && returning)
        return result('pickup', 'We can’t confirm a fare or a car for the way back. Check both pickup points and request two quotes. Set a time to switch to a confirmed alternative if no driver accepts.', [section('transport#budget'),section('transport#backup')]);
      if (!elsewhere && /\b(bus|coach|metro|subway)\b/.test(q))
        return result('modes', 'We have no live fares. Compare the total for everyone in your party, including any ride to or from the bus stop or station.', [section('transport#choose')]);
      return result('fare', 'We don’t have live taxi fares. Request a quote for each direction using your exact pickup and drop-off points. Check tolls, parking and whether the driver waits. A fare out doesn’t guarantee a ride back.');
    }
    if (taxi && /\b(how (?:can|do) (?:we|i) pay|alipay|wechat pay|take cards?|accept cash)\b/.test(q) && !/\b(bus|coach|metro|subway)\b/.test(q))
      return result('payment', 'We haven’t checked which payment methods your driver accepts. Confirm how to pay before you set off.');
    if (local && elsewhere && /\b(be back|back in the city|back by|return by|arrive by|catch (?:my |a |the )?train|make (?:my |a |the )?train)\b/.test(q)) {
      return result('deadline', 'We can help you work out when to leave Mutianyu. We haven’t compared door-to-door journeys from other sections. Use your own travel times for the route you choose.', [section('tour-or-driver#onward')]);
    }
    if (elsewhere) {
      if (local && /\bba ?da ?ling\b/.test(q) && /\band\b/.test(q)
          && /\b((?:a|1|one|same|single) day|day trip)\b/.test(q) && !/\b(or|vs|versus|best|better|compare)\b/.test(q))
        return result('deadline', 'For two stops, check the time you need to leave Mutianyu. We have no verified travel time between the two sections.', [section('tour-or-driver#onward')]);
      return result('elsewhere', 'We can’t answer that question about different sections of the Great Wall. For a rail comparison, try “Badaling or Mutianyu”.');
    }
    const connection = /\b(lay ?overs?|stop ?overs?|connecting flight|(?:\d+|twelve) ?(?:hr|hour)s? (?:in )?transit)\b/.test(q);
    const airport = connection || /\b(air ?ports?|pek|pkx|flights?)\b/.test(q);
    if (airport && /\b(visa\w*|entry permission|transit permit|immigration|passport\w*|eligible|eligibility)\b/.test(q))
      return result('elsewhere', 'This issue doesn’t cover entry rules. Confirm whether you can leave the airport before planning a visit.');
    if (airport && /\b(lounges?|sleep\w*|hotels?|showers?|sim cards?|wifi|flight status|airfares?|airline tickets?)\b/.test(q))
      return result('elsewhere', 'This issue has no guide to flights or services inside an airport.');
    if (airport && !local && !/\b(beijing|great wall|pek|pkx|daxing)\b/.test(q)
        && /\b(?:(?!(?:the|an|from|to|at|my|departure|arrival|during) )\w+ airport|flights? (?:to|from)|city cent\w*|downtown)\b/.test(q))
      return result('elsewhere', 'This issue covers trips to Mutianyu from Beijing.');
    if (airport && !connection && /\bflights? (?:from|to)\b/.test(q) && !local)
      return result('elsewhere', 'We don’t list flights or airfares.');
    if (airport && /\b(first|last|earliest|latest|schedule|timetable)\b/.test(q) && /\b(buses|bus|shuttle|coach|trains?)\b/.test(q))
      return result('elsewhere', 'We have no confirmed airport transport timetable. Check departures at the stop serving your terminal.');
    if (airport && /\b(nearest|closest|which airport|how far|distance|kilomet\w*|miles?)\b/.test(q))
      return result('elsewhere', 'We haven’t compared airport distances. Check the route between your actual terminal and Mutianyu.');
    if (airport && /\b(see|visible|visibility|view)\b/.test(q) && /\b(from|at) (?:the )?(?:beijing |capital |daxing |pek |pkx )*airport\b/.test(q) && !connection)
      return result('elsewhere', 'We have no evidence of a view of the Great Wall from the airport.');
    const fixedTime = /\b(?:fixed|scheduled|meeting time|meet up|leaves?|check in|depart\w*|finish\w*|ends?|last stop)\b/.test(q)
        || /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) ?(?:hours?|hrs?)\b/.test(q);
    const fixedTour = fixedTime && /\btours?\b/.test(q) && !/\b(?:flexible|private car|taxi|visa|lounges?|fares?|costs?|prices?)\b/.test(q);
    if (airport && (local || connection || fixedTour || /\bgreat wall\b|\b\d+ ?(?:hrs?|hours?)\b/.test(q)) &&
        !/\b(duck|luggage|baggage|bags?|storage|lockers?|hotel\w*|bus\w*|train\w*|916|h ?24|forbidden city|summer palace|tickets?|visa|lounge\w*|check in desk|food|sleep\w*|shuttle|weather|mubus|busda|klook|viator|tripadvisor)\b/.test(q)) {
      if (!connection && /\b(?:mutianyu|great wall)\b.*\bto (?:the )?(?:beijing |capital |daxing )*(?:airport|pek|pkx)\b/.test(q))
        return result('airport', 'Check the terminal and required arrival time. We have no confirmed travel time from Mutianyu to your airport.', [section('tour-or-driver#onward')]);
      if (fixedTour)
        return result('airport', 'Check both ends of the tour. We can’t confirm available departures or entry permission.',
          [section('tour-or-driver#fixed-tour'),section('tour-or-driver#layover'),section('tour-or-driver#tour-scope')]);
      const links = [section('tour-or-driver#layover'),section('tour-or-driver#half-day')];
      if (/\btours?\b/.test(q)) links.push(section('tour-or-driver#tour-scope'));
      return result('airport', 'This planner covers Mutianyu. It uses your travel times and doesn’t confirm airport transfers or entry permission.', links);
    }
    const driverRequest = /\b(drivers?|chauffeurs?)\b/.test(q)
      && /\b(recommendations?|recommend(?:ed)?|referrals?|contacts?|phone numbers?|who can i hire|know (?:a|any))\b/.test(q);
    if (!airport && driverRequest && !/\b(taxi|bus|tours?|guides?|train|licen[cs]es?|permits?|insurance|visa|drones?|routes?|itinerar\w*|drivers? or|or (?:a )?driver|how much|costs?|rates?|tips?|tipping)\b/.test(q)) {
      const links = [section('transport#driver')];
      if (/\b(summer palace|second stop|next stop)\b/.test(q)) links.push(section('tour-or-driver#onward'));
      return result('unconfirmed', 'We haven’t vetted individual drivers or their contact details. Use the same itinerary to compare written quotes.', links);
    }
    if (!airport && /\b(di ?di|ride hail\w*|rideshare)\b/.test(q)
        && /\b(pre ?book\w*|schedul(?:e|ed|ing)|book\w* (?:a |my |the )?(?:ride |di ?di )?(?:in advance|ahead)|reserv(?:e|ed|ing) (?:a )?(?:di ?di|ride))\b/.test(q)
        && !/\b(tickets?|cable ?car|tours?|bus schedule|trains?|flights?|drivers? or|or (?:a )?driver)\b/.test(q))
      return result('unconfirmed', 'Check whether you can schedule this ride and how to confirm a driver has accepted. We have no verified booking window or pickup guarantee.', [section('transport#early-car'), section('transport#backup')]);
    // A number alone can also be a brand, address or another city's route.
    if (/\b916\b/.test(q) && !transferName.test(q) && !missedChange(q) &&
        !/\b(mutianyu|great wall|beijing|dong ?zhi ?men|huairou|h ?(?:23|24|80)|bus(?:es)?|coach|stops?|routes?|stations?|transfers?|interchange|ride|fares?|timetables?|schedules?|departures?|regular|local|fast|slow|change|connect\w*|board\w*|take|last|first|next|taxi|didi|tickets?)\b/.test(q) &&
        !/^(?:express )?916(?: express)?$/.test(q))
      return result('clarify', 'Do you mean the 916 bus in Beijing? Try “916 Express to Huairou”.');
    if (/\b(powerpoint|slide show|slide deck|water slide|ski resort|playground slide|google slides)\b/.test(q))
      return result('none', '');
    if (!airport && !elsewhere && !otherTrip && !between && !palace) {
      const climb = /\b(?:walk(?:ing)?|hik(?:e|ing)|climb(?:ing)?) up\b|\b(?:climbing|walk|hike|climb|reach|get) (?:the |to the )?(?:wall|top) (?:on|by) foot\b/.test(q)
        || /\b(?:walk|hike|climb|get|reach|mutianyu|great wall)\b.*\bwithout (?:taking |using |riding )?(?:the |a )?(?:cable ?car|chair ?lift|lift|gondola)\b/.test(q)
        || /^(?:mutianyu (?:great wall )?)?(?:climb by foot|steps to the wall|walking up|on foot)$/.test(q);
      const climbTime = /^how (?:long|many minutes) does it take to (?:climb|walk)(?: up)? (?:by|on) foot$/.test(q);
      if ((climbTime || climb) && (climbTime || local || /\b(?:wall|cable ?car|chair ?lift|to the top|lift|gondola)\b/.test(q))
          && !/\b(?:between|sunset|sunrise|wait\w*|queues?|gates?|tickets?|age|children|toilets?|lunch|slide|toboggan|driver|tours?|restaurant|how much|down|downhill|step free|wheelchairs?|accessib\w*|mobility|elevators?|escalators?|safe\w*|unsafe|danger\w*|duration of the ride|from beijing|stairs to the lift|up to (?:the )?(?:cable ?car|chair ?lift|lift)|water slide|powerpoint|park and ride|hotel|eiffel|alps|ski|mount\w*|castle|peak|office|apartments?)\b/.test(q)
          && !/\b(?:towers?|watchtowers?) \d+\b/.test(q.replace(/\bup to tower (?:8|10)\b/,'')))
        return result('unconfirmed','Two mapped paths share a stretch of steps. We haven’t timed them or checked access today. Confirm the climb and a way back down with park staff.',
          [section('walk#on-foot'),section('walk#open'),section('walk#turn')]);
      if (local && /\b(?:slide|toboggan)\b/.test(q) && /\b(?:safe|safety|unsafe|dangerous)\b/.test(q))
        return result('unconfirmed','We can’t assess ride safety or confirm who can ride. Ask the operator about current conditions, rider rules and another way down.',
          [section('tickets#riders'),section('tickets#queue')]);
      if (/^is (?:the )?(?:mutianyu (?:great wall )?)?(?:toboggan|slide) worth it$/.test(q))
        return result('passage','',
          [section('tickets#slide-distance'),section('tickets#slide-time'),section('tickets#queue')]);
      if (/^mutianyu(?: great wall)? (?:close time|closing time)$/.test(q))
        return result('unconfirmed','We haven’t verified closing time for your visit. Check last ticket sales, last admission and when you must leave separately.',
          [section('walk#open'),section('tickets#window-sale')]);
      if (/^mutianyu (?:great wall )?open cable car$/.test(q))
        return result('unconfirmed','Do you mean an open chairlift or when the cable car starts running? Check the ride type and its hours for your date.',
          [section('tickets#ride-pair'),section('tickets#first-cabin')]);
    }
    const downhill = /\b(tob+og+an\w*|slideways?|slides?|sleds?|chair ?lifts?|cable ?cars?|gondolas?)\b/.test(q);
    const rule = /\b(?:ages?|how old|aged|years? old|weight|weigh\w*|how heavy|how tall|height (?:limits?|restrictions?|requirements?)|(?:minimum|maximum|min|max) height|restrictions?|rider limits?|allowed|ride alone|ride together|two riders|combined limit)\b/.test(q);
    const young = /\b(?:child|children|kids?|toddler\w*|babies|baby|infant\w*)\b/.test(q);
    if (downhill && !airport && !/\b(?:history|built|construction|how old is (?:the )?(?:slide|cable car|chairlift)|food|fish|luggage|lockers?|bags?|strollers?)\b/.test(q) &&
        (rule || (young && !/\b(?:fares?|costs?|discounts?|prices?|how much|free)\b/.test(q))))
      return result('unconfirmed','Check the seller’s height and age limits for the slide and chairlift. Ask the operator about each ride and who may board together.',
        [section('tickets#riders'),section('tickets#ride-pair')]);
    if (downhill && /\b(prices?|fares?|costs?|how much(?! time)|discounts?)\b/.test(q) && !airport &&
        !/\b(bus|buses|driver|taxi|didi|tours?|hotel|transfer|refund\w*|tickets? in advance|mubus|busda|klook|trip com|viator|getyourguide)\b/.test(q))
      return result('unconfirmed','For 20 December 2026 the cable car was CNY 100 one way or 140 return. A Tower 6 descent by slide or chairlift was CNY 100. Check your date and direction.',
        [section('tickets#bundles'),section('tickets#advance')]);
    if ((downhill || /\b(?:different rides|two routes|ways down|two groups)\b/.test(q)) &&
        /\b(?:rejoin|meet(?:ing)? (?:again|time|deadline|by|up|at the sign)|split (?:up|into|our group)|same sign|different rides down)\b/.test(q))
      return result('passage','Check two routes from one starting point to the same sign. Use the cutoff for each line.',
        [section('tickets#rejoin'),section('tickets#meet-below')]);
    if (local && young && !downhill && !/\b(?:tickets?|admission|bus|train|stroller|restaurants?|airport|taxi|price|fare|free|hotel|discount)\b/.test(q))
      return result('unconfirmed','Check the steps and the ride rules for your group. We can’t confirm a route for a particular child.',
        [section('walk#turn'),section('tickets#riders')]);
    const wallView = local || /\b(?:tower 14|watchtower 14)\b/.test(q);
    const solar = /\b(sun ?rise|sun ?set|daylight|sunlight|golden hour|backlit|backlighting|sun position|sun direction|where (?:is|will) the sun)\b/.test(q);
    const camera = /\bphotography\b|\bphoto(?:graph)? (?:spots?|locations?|points?)\b|\b(?:take|shoot|taking)\b.*\b(?:pictures?|photos?|photographs?)\b/.test(q);
    const specific = /\b(photographers?|photoshoot|photo shoot|proposal|engagement|wedding|portrait|services?|drones?|permits?|professional|hotels?|restaurants?|weather|forecast|shuttle|chairlift|bus|cable car|tickets?|parking|price|toboggan|taxi|airport|train|badaling|simatai|jinshanling|jiankou|beach|shanghai|london|new york|mubus|busda|klook|tripadvisor|viator)\b/.test(q);
    if (wallView && /\bsun ?rise\b/.test(q) && !between && /\b(bus|buses|shuttle|coach|transfers?|transport)\b/.test(q)
        && !/\b(jinshanling|jiankou|simatai|badaling|airport|international|flights?)\b/.test(q))
      return result('unconfirmed','We have no verified sunrise transfer. Confirm the first admission, the first ride up and the time you can reach the wall before booking a pickup.',
        [section('walk#sunset'),section('transport#bus-legs'),section('walk#light')]);
    if (wallView && solar && !between && /\b(toboggan|slideway|slide)\b/.test(q) && !/\b(drones?|photographers?|badaling|simatai|jinshanling|jiankou)\b/.test(q))
      return result('unconfirmed','Check when the slide queue closes and how long it takes to get there from your photo stop. We have no confirmed evening ride times.',
        [section('walk#sunset'),section('tickets#queue'),section('walk#light')]);
    if (wallView && !specific && !between && (solar || camera)) {
      if (/\b(tours?|guides?)\b/.test(q))
        return result('unconfirmed','We have no confirmed departure or wall access for this time. Ask when you would be on the wall and when you must rejoin the group.',
          [section('tour-or-driver#tour-scope'),section('walk#open'),section('walk#light')]);
      if (solar || /\b(?:best|open|hours?|allowed|access|spots?)\b/.test(q))
        return result('unconfirmed','The dials show the sun over a level horizon. The ridge can block your view. Check visitor hours and your way down for that date.',
          [section('walk#light'),section('walk#open')]);
      return result('passage','',[section('walk#light'),section('walk#listen')]);
    }
    if (local && /\bticket (?:office|window|counter)\b/.test(q) && /\b(?:photos?|pictures?|images?)\b/.test(q))
      return result('unconfirmed','We have no verified photograph of this counter. Check which window handles your ticket.',[section('tickets#window-sale')]);
    if (/^(?:(?:photos?|photographs?|pictures?|images?) (?:of )?mutianyu(?: great wall)?|mutianyu(?: great wall)? (?:photos?|photographs?|pictures?|images?))$/.test(q))
      return result('passage','',[section('walk#ridge-view'),section('walk#light')]);
    const masonry = masonryTerms.test(q) && (local || /\b(bricks?|brickwork|towers?|battlements?|crenels?|masonry|ming dynasty|wall (?:restoration|repairs|rebuilt|original)|original (?:great )?wall)\b/.test(q));
    if (masonry && !between && !/\b(?:why|where|who|how) (?:did|was|were|is|built|constructed)\b.*\b(?:build|built|made|construct\w*)\b/.test(q) &&
        !/\b(tickets?|fares?|bus|train|shuttle|railway|restaurant|food|lunch|hotel|retreat|brickyard|cable ?cars?|toboggan|slide|chairlift|weather|temperature|strollers?|passports?|payment|driver|taxi|website|official|logo|souvenir|lego|the film|movie|tv|download|photo shop|buy|for sale|roads?|work underway|closures?|closed|today|this week|ongoing)\b/.test(q)
        && (!/\b(original|authentic|real|fake)\b/.test(q) || /\b(wall|brick\w*|towers?|stone\w*|masonry|section|mutianyu (?:original|authentic|real|fake))\b/.test(q))) {
      const scope = 'At Mutianyu, repairs span centuries. The records we found can’t date an individual brick or tell us what fraction of the wall is original.';
      return result('unconfirmed',scope,[section('walk#bricks')]);
    }
    const outwardTime = /\b(?:first|earl\w*|morning|catch\w*|connect\w*|time|when|make the change)\b/.test(q);
    const changeOut = /\bh ?24\b/.test(q) && /\b(?:916|huai ?rou|yu ?jia ?yuan|huang ?hua ?zhen|change|catch\w*|first|earl\w*|morning)\b/.test(q);
    const outwardCue = /\b(?:first|earl\w*|morning|outbound|outward|from bei ?jing|to (?:the )?(?:wall|mutianyu)|huang ?hua ?zhen|916(?: express)? (?:to|then) (?:the )?h ?24|catch\w* (?:the )?h ?24)\b/.test(q);
    if (/\b(?:first|earl\w*|morning)\b/.test(q) && /\bh ?24\b/.test(q) &&
        /\b(?:from (?:mutianyu|the wall)|back|return|to bei ?jing|to yu ?jia ?yuan)\b/.test(q) &&
        !elsewhere && !missedChange(q) && !/\b(?:fare\w*|price|ticket\w*|map|sign|airport|shuttle|tour|train)\b/.test(q))
      return result('unconfirmed','Check the H24 time at your stop and the onward departure at Huairou Beidajie for your date.',
        [section('transport#return-window'),section('transport#stop-order')]);
    if (changeOut && outwardTime && !outwardCue && !elsewhere && !missedChange(q) &&
        !/\b(?:back|home|return\w*|last|late|to beijing|from mutianyu|to yu ?jia ?yuan|ticket\w*|train|airport|tour|shuttle|taxi|fare|price|map|sign|which stop)\b/.test(q))
      return result('clarify','Which way are you going? Check the change for the trip to the wall or the return to Beijing.',
        [section('transport#outward-change'),section('transport#return-window')]);
    if (outwardTime && outwardCue && !elsewhere && !missedChange(q) &&
        !/\b(?:last|late|back|home|return\w*|towards? beijing|to beijing|from mutianyu|from the wall|to yu ?jia ?yuan|miss\w*|h ?(?:23|80)|airport|train|shuttle|coach|tour|ticket\w*|taxi|di ?di|fare|price|cost|payment|map|which stop)\b/.test(q) &&
        (changeOut || (local && /\b(?:first|earl\w*|morning)\b/.test(q) && /\b(?:bus|916|h ?24)\b/.test(q))))
      return result('unconfirmed','We don’t have a timetable for your stop. For the 916 Express and H24, check the time at Huairou Beidajie.',
        [section('transport#outward-change'),section('transport#bus-legs'),section('transport#return-window')]);
    if(branch && /\b(?:schedules?|timetables?|departure times?|bus times?)\b/.test(q) && !elsewhere &&
        !/\b(?:shuttle|train|916|airport|ticket|tour|coach)\b/.test(q)) {
      const isH24=/\bh ?24\b/.test(q);
      return result('unconfirmed','We don’t have a live timetable. Confirm which stop the time refers to and whether the bus calls there on your date.',
        [section('transport#bus-legs'),section(isH24?'transport#stop-order':'transport#roundabout')]);
    }
    const wang = /\bwang ?fu ?jing\b/.test(q);
    const eastHub = /\bdong ?zhi ?men\b/.test(q);
    const southHub = /\bqian ?men\b/.test(q);
    const metroTrip = (wang && (local || eastHub || southHub || /\b(?:subway|metro)\b/.test(q))) ||
      (eastHub && southHub) || (/\bjian ?guo ?men\b/.test(q) && (wang || eastHub || /\bline [12]\b/.test(q)));
    if (metroTrip && !elsewhere && !/\b(?:hotels?|prices?|fares?|costs?|times?|timetables?|open|taxis?|di ?di|hire|uber|drivers?|cars?|air ?ports?|badaling|restaurants?|food|shops?|shopping|walking|photos?|pictures?|sign on the coach|distance|long|weather|snow|rain|tickets?|tours?|payment|alipay|luggage|hours?|maps?)\b/.test(q)) {
      const route = section('transport#wangfujing');
      if (local && wang) {
        const home = /\b(?:back to|to) wang ?fu ?jing\b/.test(q);
        return result('passage','',
          [route,section(home?'transport#return-window':'transport#outward-change'),section('transport#transfer')]);
      }
      return result('passage','',[route,section('transport#transfer')]);
    }
    if (/^(?:(?:how long is |length of )(?:the )?mutianyu(?: great wall| wall| section(?: of the great wall)?)?|mutianyu(?: great wall| wall| section)? length(?: in (?:km|miles))?)$/.test(q))
      return result('unconfirmed','One study describes about 3 km. Our map covers 2.81 km between named towers. Check today’s open limits separately.',
        [section('walk#ridge-length'),section('walk#tower-plan')]);
    // A trip back to the city needs its own times. Keep fares, airport transfers,
    // numbered services and the shuttle inside the park on their own paths.
    if (/^(?:shuttle(?: bus)? (?:from )?mutianyu(?: great wall)?(?: to beijing)?|mutianyu(?: great wall)? (?:shuttle(?: bus)? to beijing|to beijing shuttle(?: bus)?))$/.test(q))
      return result('clarify','A park shuttle stays inside the scenic area. Check for a separate seat back to Beijing and the exact city stop.',
        [section('transport#shuttle-ticket'),section('transport#choose'),section('transport#city-return')]);
    if (/^(?:bus|coach) from mutianyu(?: great wall)?$/.test(q))
      return result('clarify','Which way are you going? For Beijing, check the return meeting point. For a local bus, confirm the stop and direction.',
        [section('transport#choose'),section('transport#return-window'),section('transport#roundabout')]);
    if (/^(?:from )?mutianyu(?: great wall)? (?:back )?to beijing(?: (?:public transport|by (?:bus|coach)|bus|coach))?$/.test(q) ||
        /^(?:bus|coach) (?:from )?mutianyu (?:great wall )?to beijing$/.test(q)) {
      if (/\b(?:bus|coach|public transport)\b/.test(q))
        return result('passage','',[section('transport#return-window'),section('transport#bus-legs'),section('transport#choose')]);
      return result('passage','',[section('transport#choose'),section('transport#city-return'),section('transport#return-window')]);
    }
    const cityBound = /\bmutianyu(?: great wall)?(?: (?:bus|coach|taxi|back))? to beijing\b/.test(q);
    const back = /\b(?:(?:get |getting |be )?back from (?:mutianyu|the (?:great )?wall)|return(?:ing)? (?:to (?:beijing|the city|(?:my|our|the) hotel)|from (?:mutianyu|the (?:great )?wall))|back (?:in|to) (?:beijing|the city|(?:my|our|the) hotel)|drive (?:back|home)|ride home|way back|return (?:drive|traffic)|traffic (?:coming|going) back|journey back|trip back|ride back to beijing)\b/.test(q);
    const returnTime = /\b(?:time|traffic|late|longer|duration|minutes|hours|how long|how soon|what time|when|by \d+)\b/.test(q);
    if (cityBound && !elsewhere && /\b(?:buses|bus|coach)\b/.test(q) &&
        /\b(?:depart\w*|leav\w*|timetable|frequency|schedule|last bus|last coach)\b/.test(q) &&
        !/\b(airport|train|metro|shuttle|h ?\d+|916|tickets?|price|cost)\b/.test(q))
      return result('unconfirmed','We have no current departure times. Confirm the stop, meeting deadline and last usable connection.',
        [section('transport#return-window'),section('transport#bus-legs'),section('transport#choose')]);
    if (!elsewhere && !fare && !comparing && !/\b(?:mubus|busda|klook|tripadvisor|viator|getyourguide|airport|flight|pek|pkx|layover|train|rail\w*|bus stop|h ?\d+|916|express|shuttles?|station|metro|subway|last bus|last coach|timetable|schedule|distance|how far|ticket\w*|payment|towers?|walk\w*|cable|slide|toboggan|chairlift|hike|lunch|luggage|locker|buffet|summer palace|forbidden city|shanghai)\b/.test(q)) {
      if (((cityBound || back) && returnTime) || /^(?:back in beijing|return traffic|afternoon traffic|when will (?:i|we) be back)$/.test(q))
        return result('unconfirmed','We have no live traffic or confirmed return time. Check whether the time means leaving the wall or getting out in Beijing.',
          [section('transport#city-return'),section('tour-or-driver#onward')]);
      const rideOnSite = /\b(?:call|hail|book|order|find|get|request|grab)(?: a| an)? (?:di ?di|taxi|cab|ride)\b/.test(q) &&
        /\b(?:at|from|near|outside) (?:the )?mutianyu\b/.test(q);
      if (local && taxi && !returnTime && !/\b(?:early|morning|to mutianyu from|hotel to|departing beijing)\b/.test(q) &&
          (rideOnSite || /\b(?:there and back|both ways|go and return|out and back)\b/.test(q)))
        return result('pickup','We can’t confirm that a driver will accept the ride. Check where to meet and decide when to switch to a backup.',
          [section('transport#backup'),section('transport#choose'),section('transport#budget')]);
      if (cityBound && taxi)
        return result('pickup','Check the pickup point and a backup. We can’t confirm whether a car will be available.',
          [section('transport#backup'),section('transport#city-return'),section('transport#budget')]);
      if (cityBound && /\b(?:bus|buses|coach)\b/.test(q))
        return result('passage','',[section('transport#return-window'),section('transport#bus-legs'),section('transport#choose')]);
      if (/^(?:how (?:do i |can i |to )?get )?(?:from )?mutianyu(?: great wall)?(?: back)? to beijing$/.test(q))
        return result('passage','',[section('transport#choose'),section('transport#city-return'),section('transport#return-window')]);
    }
    // A reader searching this issue may omit the place name.
    // Keep these forms narrow so another hill, a walking route or a queue can't
    // inherit the family's reported time on the slide.
    const rideQuestion = q.replace(/\b(?:(?:at|in) )?mutianyu(?: great wall)?\b/g,'').replace(/ +/g,' ').trim();
    const bareSlideTime = /^(?:how long (?:does|will) (?:the )?(?:toboggan|slide)(?: ride)? take|how long is (?:the )?(?:slide|toboggan) ride|(?:slide|toboggan) (?:ride time|duration))$/.test(rideQuestion)
      || /^how (?:long|much time) (?:do|will|would) (?:you|i|we) spend (?:actually )?on (?:the )?(?:slide|toboggan)(?: ride)?$/.test(rideQuestion)
      || /^how many minutes (?:is |are (?:you|we) on |on |for )?(?:the )?(?:slide|toboggan)(?: ride)?(?: down)?$/.test(rideQuestion);
    const slideTrack = /^(?:(?:how long is|what is the length of) (?:the )?(?:slide|toboggan)(?: track| run)?(?: in (?:metres|meters|km))?|(?:slide|toboggan) (?:track |run )?length)$/.test(rideQuestion);
    const slideSeason = /^(?:(?:will|is) (?:the )?(?:slide|toboggan)(?: be)? (?:open|closed|running|operating)|does (?:the )?(?:slide|toboggan) (?:run|operate|open)) (?:in |during |this )?(?:winter|summer|spring|autumn|fall|january|february|march|april|may|june|july|august|september|october|november|december)$/.test(rideQuestion);
    if ((local || bareSlideTime || slideTrack || slideSeason) && !elsewhere && !airport) {
      const slideName = /\b(?:tob+og+an|slideway|slide|sled)\b/.test(q);
      const rideClock = /\b(?:how (?:long|many minutes|much time)|minutes?|duration|(?:slide|slideway|toboggan|ride) time|time (?:on|for) the|time to (?:ride|slide))\b/.test(q);
      if (slideName && rideClock &&
          !/\b(?:walk\w*|hik\w*|towers?|queue\w*|lines?|wait\w*|from|to get|drive|tickets?|prices?|buses|bus|shuttle|cable ?car|chair ?lift|gondola|train|open\w*|clos\w*|running|hours|kilomet\w*|metres?|meters?|km|length|track|run|height|age|weight|speed|fast|rain\w*|winter|snow\w*|video)\b/.test(q)) {
        const ambiguous = /\bhow long is\b/.test(q) && !/\b(?:ride|minutes?|time|duration)\b/.test(q);
        return result('unconfirmed','One family reported a ride of about two to three minutes in March 2015. Today’s ride time and the wait to board are separate checks.',
          ambiguous ? [section('tickets#ride-length'),section('tickets#slide-time'),section('tickets#queue')] :
            [section('tickets#slide-time'),section('tickets#queue'),section('tickets#ride-length')]);
      }
      const length = /\bhow long (?:is|are)\b|\blength\b/.test(q);
      if (length && !/\b(?:walk\w*|tower|queues?|wait\w*|from|to the|drive|tickets?|bus|open\w*|closures?)\b/.test(q)) {
        if (/\b(?:cable ?car|chair ?lift|slide|slideway|toboggan)\b/.test(q))
          return result('unconfirmed','The map gives a horizontal distance. We have no confirmed ride duration or measured track length.',
            [section('tickets#ride-length'),section('tickets#queue')]);
      }
      if (length && /\bshuttle bus\b/.test(q) && !/\b(?:from|city|beijing|airport)\b/.test(q))
        return result('unconfirmed','No confirmed ride time. One visitor described an uphill trip. For the return, work out how long you can spare for the queue and ride together.',
          [section('transport#shuttle-time'),section('transport#shuttle-pins')]);
      if (/^is mutianyu(?: great wall)? in beijing$/.test(q))
        return result('passage','',[section('transport#address'),section('transport#city-distance')]);
      if (/^(?:the )?mutianyu(?: great wall)? (?:in )?(?:summer|july|august)$/.test(q))
        return result('passage','',[section('walk#shade'),section('walk#weather'),section('walk#precipitation')]);
      if (/\b(?:first lift|first ride up|arrive earlier|earlier arrival|early at the gate)\b/.test(q) && !/\b(?:bus|coach|tour|train|shuttle)\b/.test(q))
        return result('unconfirmed','Check opening and boarding times for your date before comparing two arrivals.',
          [section('walk#first-lift'),section('walk#open')]);
      if (slideSeason || (/\b(?:slide|slideway|toboggan|cable car|chairlift)\b/.test(q) && /\b(?:winter|summer|january|february|december)\b/.test(q) && (/\b(?:open|closed|operating|running)\b/.test(q) || /^(?:mutianyu(?: great wall)? (?:toboggan|slide) (?:in )?winter)$/.test(q))))
        return result('unconfirmed','Ask the park about your date and ride. The season alone cannot confirm whether it will run.',
          [section('tickets#queue'),section('walk#open')]);
      if (/^mutianyu(?: great wall)? (?:cable ?car|gondola) (?:opening|closing|operating|working) (?:times?|hours)$/.test(q))
        return result('unconfirmed','Check the first uphill cabin and the last downhill boarding time for your date. Park hours alone won’t tell you either one.',
          [section('tickets#first-cabin'),section('walk#first-lift'),section('walk#open')]);
      if (/^(?:is )?mutianyu(?: great wall)? (?:open|closed|(?:opening|closing|operating) (?:times?|hours))(?: (?:in )?(?:winter|spring|summer|autumn|fall|january|february|march|april|may|june|july|august|september|october|november|december))?$/.test(q))
        return result('unconfirmed','Check which dates the park notice covers. Look for changes to ticket sales, last entry and when you must leave the wall.',
          [section('walk#open'),section('walk#first-lift'),section('tickets#window-sale')]);
      if (/^(?:(?:is |will )?mutianyu(?: great wall)? (?:be )?open(?: (?:on )?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|today|tomorrow|every day|everyday|now|daily))?|what time does mutianyu great wall open|(?:great wall (?:of china )?)?mutianyu(?: great wall(?: of china)?| wall| beijing)? (?:opening|operating|working) (?:hours|time))$/.test(q))
        return result('unconfirmed','Check opening hours for your visit date. Entry and rides can follow different schedules.',
          [section('walk#open'),section('walk#first-lift'),section('tickets#window-sale')]);
      if (/\b(?:crowded|busy|quiet|packed)\b/.test(q) &&
          /^(?:(?:how )?(?:crowded|busy|quiet|packed) (?:is )?|is )?mutianyu(?: great wall)?(?: (?:crowded|busy|quiet|packed))?(?: (?:now|today|tomorrow|right now))?$/.test(q))
        return result('unconfirmed','We have no live crowd count. One visitor found room to walk between Towers 14 and 20 but waited about 90 minutes for the slide. Check the line for your visit.',
          [section('walk#crowds'),section('tickets#queue')]);
      if (/\b(?:slide|toboggan|slideway)\b/.test(q) && /\b(?:queue|line|wait)\b/.test(q) && !/\b(?:ticket|bus|shuttle|chairlift|cable car)\b/.test(q))
        return result('unconfirmed','We have no live wait time. Allow for the walk to the line, then check the wait to board.',
          [section('tickets#queue'),section('walk#crowds')]);
    }
    if (/^(?:mutianyu(?: great wall)?|great wall (?:of china )?(?:at )?mutianyu) (?:in )?(?:november|december|january|february|march|winter)$/.test(q))
      return result('passage','',[section('walk#weather'),section('walk#snow')]);
    if (/^(?:mutianyu(?: great wall)?|great wall (?:of china )?(?:at )?mutianyu) (?:in )?(?:april|may|june|july|august|september|october)$/.test(q))
      return result('passage','',[section('walk#weather'),section('walk#precipitation')]);
    const weatherWords = /\b(rain\w*|snow\w*|weather|forecast\w*|precipitation|fog|foggy)\b/.test(q);
    if (weatherWords && !local && /\b(?:tokyo|tibet|shanghai|hong kong|sydney|london|paris|zhangjiajie|summer palace|forbidden city|temple of heaven)\b/.test(q))
      return result('none','');
    if (weatherWords && !elsewhere && /\b(?:slides?|slideway|toboggan|cable ?cars?|chair ?lifts?)\b/.test(q)
        && !/\b(books?|bookings?|refund\w*|tickets?|fares?|discount\w*|prices?|bus|airport|train)\b/.test(q))
      return result('unconfirmed', 'We can’t confirm whether a ride will run in this weather. Ask the park about closures and another way down before you join the line.',
        [section('tickets#queue'),section('walk#open'),section('walk#today-weather')]);
    if (local && /\b(?:fog|foggy|visibility)\b/.test(q) && !/\b(bus|airports?|flights?|tickets?|train)\b/.test(q))
      return result('unconfirmed','We have no visibility readings from the towers. Check current local conditions before choosing a time for photographs.',
        [section('walk#today-weather'), section('walk#light')]);
    const hits = rank(q);
    if (hits.length && /\b(?:slideway|slide|toboggan)\b/.test(q)
        && /\b(?:opening hours|operating hours|first ride|when does (?:the )?(?:slideway|slide|toboggan) open)\b/.test(q)
        && !/\b(?:tickets?|office|window|bus|shuttle|cable|chairlift|price|cost)\b/.test(q))
      return result('unconfirmed','The winter tickets we checked give 09:00 to 16:30 for use at Tower 6. Ask when boarding starts and when the queue closes for your date.',[section('tickets#queue')]);
    const shuttleStop = hits.find(hit => hit.key === 'transport#shuttle-pins');
    if (shuttleStop && /\b(?:from beijing|from the city|beijing to mutianyu)\b/.test(q) && /\bshuttles?\b/.test(q)) {
      shuttleStop.title = 'Shuttle from Beijing or inside the park?';
      shuttleStop.note = 'Find your meeting point in Beijing first. Both Visitor Shuttle Terminal pins are at Mutianyu.';
    }
    const cityStop = hits.find(hit => hit.key === 'transport#transfer');
    if (cityStop && /\bdong ?zhi ?men\b/.test(q)) {
      cityStop.title = 'Dongzhimen Hub or Dongzhimen Wai?';
      cityStop.note = 'Save the Dongzhimen map. Compare where the 916 Express leaves and returns, then check the change at Huairou Beidajie.';
      if (/\b(wai|hub|platforms?|exit|subway|bus stop|bus station)\b/.test(q)
          && /\b(walk\w*|on foot|closest exit|nearest exit|which exit|step free|wheelchair\w*)\b/.test(q)
          && !/\b(pay|cash|alipay|last|timetable|h ?\d+|hike|tower|roundabout)\b/.test(q))
        return result('unconfirmed', 'The map shows straight-line distances. Ask staff which exit and walking route are open for your boarding point.', [cityStop]);
    }
    if (hits[0]?.key === 'tickets#meet-below' && /\b(how long|minutes?|walking time|step free|wheelchair\w*|accessib\w*|stairs?|walking distance)\b/.test(q))
      return result('unconfirmed', 'We have no verified walking route or time between these points. Ask staff about exits and steps before you split up.', hits.slice(0,1));
    if (hits.length && /\b916\b/.test(q) && /\b(time ?tables?|schedules?|timings?|bus times?|(?:first|last|next) (?:bus|916|express)|departures?)\b/.test(q))
      return result('unconfirmed', 'We have no live 916 timetable. Confirm the service and the time at your stop for the day you travel.', hits);
    if (hits[0]?.key==='transport#missed-change' && /\b(time|timetables?|hours?|last|open|walk\w*|minutes?|today|schedule)\b/.test(q))
      return result('unconfirmed','We can compare the stop names. Check the crossing, service times and open entrances locally before relying on this connection.',hits);
    const first = hits[0]?.key;
    if (first && ['walk#today-weather','walk#weather','walk#precipitation'].includes(first)) {
      const current = /\b(today|tonight|tomorrow|now|currently|current|live|forecast\w*|next week|this week|weekend|right now|[0-9]+ days?)\b/.test(q);
      const wet = /\b(?:rains?|rainy|raining|rainfall|snow\w*|precipitation|wet season|wettest|driest)\b/.test(q);
      const snow = /\bsnow\w*\b/.test(q);
      if (snow && /\b(?:snowing|will it snow|will there|is there|next month|this year|this winter|yesterday|tomorrow|right now)\b/.test(q))
        return result('unconfirmed','We have no live observation of snow on the wall. Check a recent local forecast and ask about the steps on your route.',
          [section('walk#today-weather'),section('walk#open')]);
      if (current && (wet || /\b(weather|temperature\w*|forecast\w*)\b/.test(q))) {
        const note = snow ? 'We can’t confirm snowfall or snow on the steps. Check a current local forecast and ask the park about access.'
          : 'This copy has no live weather feed. Check the forecast date and expiry before using any figures.';
        return result('unconfirmed', note, [section('walk#today-weather'),section('walk#open')]);
      }
      if (wet && !/\b(open\w*|clos\w*|shut\w*|slides?|toboggan|cable|chairlift|refund\w*|tickets?|cancel\w*|access)\b/.test(q)) {
        if (snow) {
          if (/\b(?:ski\w*|snowboard\w*|photographers?|proposal|wedding|tickets?|bus|hotel|airport|driv\w*|train)\b/.test(q))
            return result('unconfirmed','Check the service and conditions for your date. The weather record can’t verify them.');
          return result('unconfirmed','The ten-year record describes the region. It can’t confirm snow on a particular step or predict a visit.',
            [section('walk#snow'),section('walk#today-weather'),section('walk#open')]);
        }
        const seasonal = /\b(january|february|march|april|may|june|july|august|september|october|november|december|season\w*|rainfall|wettest|driest|precipitation|months?|history|historical\w*|usually|typical\w*)\b/.test(q);
        return result('passage','', (seasonal ? ['walk#precipitation','walk#today-weather'] :
          ['walk#today-weather','walk#precipitation']).map(section));
      }
    }
    if (first==='walk#weather' && local && /\b(?:winter|january|february|december)\b/.test(q) &&
        !/\b(?:tickets?|tour|buses|bus|open|closed|weather now|forecast|train|hotel|cable|slide|toboggan|chairlift|prices?|crowds?)\b/.test(q))
      return result('passage','',[section('walk#weather'),section('walk#snow')]);
    const limits = {
      'transport#one-way': 'We have no confirmed journey time for your trip. The examples below use different starting and finishing points.',
      'transport#shuttle-time': 'We have no confirmed park shuttle timetable. Check the stop, direction and last departure for your date.',
      'tickets#window-sale': 'We have no confirmed hours for this counter. Ask when it stops selling new tickets or exchanging vouchers. Check last entry separately.',
      'food#buffet': 'We haven’t confirmed a buffet for your date. Ask the restaurant whether you can eat there without a tour booking.'
    };
    if (limits[first]) return result('unconfirmed', limits[first], hits.slice(0,1));
    return result(hits.length ? 'passage' : 'none', '', hits);
  }
  function find(text) {
    return lookup(text).hits;
  }

  function rank(q) {
    if (!q || /\b(photographers?|allerg\w*|gluten|vegan|halal|hot springs?|spas?|strollers?|marathon|running trail|drones?|original bricks?|zheng ?bei ?lou|cross section hike|unrestored sections?|overnight trip)\b/.test(q)) return [];
    if (/\b(hotels?|hostels?|accommodation)\b/.test(q) && !/\b(pickup|pick up|driver|package|taxi|fare|from (?:my |the |our |a )?hotel|to (?:my |the |our |a )?hotel)\b/.test(q)) return [];
    if (/\b(which|more|less|compare)\b/.test(q) && /\b(forbidden city|summer palace)\b/.test(q)
        && /\b(busier|more crowded|cheaper|more expensive)\b/.test(q)) return [];
    if (/\b(mubus|busda|klook|viator|getyourguide|get your guide|tripadvisor|trip com|visa)\b/.test(q)) return [];
    const photo = /\b(photos?|photographs?|images?|pictures?)\b/.test(q);
    const coachPhoto = /\b(green sign|windscreen|windshield)\b/.test(q)
      || (/\b(coach|bus|qian ?men)\b/.test(q) && (photo || /\b(written|lettering|characters?|qian ?men sign|sign (?:on|in|say|mean|read)|sign.*qian ?men)\b/.test(q)));
    const cabinPhoto = /\b(cable ?cars?|cabins?|gondolas?)\b/.test(q)
      && (photo || /\b(numbers?|numbered|14 and 22|red cabins?|red cars?)\b/.test(q));
    if (!coachPhoto && /\b(chinese|mandarin|translation|translate|pinyin)\b/.test(q) && !/\b(food|meals?|restaurant|menu|new year)\b/.test(q)) return [];
    const hits = [];
    const transit = /\b(bus|buses|coach|dong ?zhi ?men|916|h ?24)\b/.test(q);
    const ticket = /\b(ticket\w*|admission|entrance|voucher\w*)\b/.test(q);
    for (const row of entries) {
      const [key, pattern] = row;
      if (key === 'walk#light' || key === 'walk#ridge-view' || key === 'walk#sunset') continue;
      if (key === 'walk#shade' || key === 'walk#first-lift') continue;
      if (key === 'walk#bricks') continue; // Its date and material limits travel with the result.
      if (!pattern || !pattern.test(q) || hits.some(item => item.key === key)) continue;
      if (key === 'transport#missed-change' && !missedChange(q)) continue;
      if (key === 'transport#coach-photo' && (!coachPhoto || /\b(h ?\d+|916|bus stop|platform|bus number|station|timetable)\b/.test(q))) continue;
      if (key === 'tickets#cabin-photo' && (!cabinPhoto || /\b(phone|contact|capacity|passengers|booking number|number of|ticket number|serial number)\b/.test(q))) continue;
      if (hits.length && /#(?:coach|cabin)-photo$/.test(hits[0].key) && key === 'walk#listen') continue;
      if (key === 'tickets#meet-below' && (!/\b(cable ?cars?|chair ?lifts?|toboggan\w*|slide|gondola|different rides|separate rides)\b/.test(q)
          || /\b(driver|guide|coach|tour|station exit|top|upper|summit|towers?|price\w*|costs?|fares?|how much|tickets?|when|closing|open\w*|operating hours|last ride|season|start and end|both ends)\b/.test(q))) continue;
      if (key === 'tour-or-driver#tool' && transit && ticket) continue;
      if (key === 'food#portions' && !/\b(fish|trout|food|menu|portion\w*|jin|restaurant)\b/.test(q)) continue;
      if (key === 'transport#costs' && /\b(cable ?cars?|slide|lift|gondola|toboggan)\b/.test(q)) continue;
      if (key === 'transport#pay-bus' && !transit) continue;
      if (key === 'tour-or-driver#tour-scope' && /\baudio\b/.test(q)) continue;
      if (key === 'tickets#booking-help' && !ticket && /\b(bus|coach|taxi|didi|driver|ride|car)\b/.test(q)) continue;
      if (key === 'transport#choose' && hits.length && !transit) continue;
      hits.push(suggestion(row));
      if (hits.length === 3) break;
    }
    // In a full question, a place or a vehicle can be background. Prioritise
    // the constraint the reader actually mentions, then offer nearby topics.
    const priority = [];
    if (missedChange(q)) priority.push('transport#missed-change');
    const gateDeadline = /\b(?:last|latest|late|cutoff|cut off|deadline|by when|when|stop|end|ends|close\w*|closing|finish|in time)\b/.test(q);
    if (gateDeadline && /\b(?:ticket sales?|selling tickets?|buy(?:ing)? (?:a |an |my |our |the )?(?:entry |admission )?tickets?|buy admission|last tickets?|ticket window|ticket counter|ticket office|voucher exchange|exchange (?:my |a |the )?voucher|last (?:admission|entry)|entry cutoff)\b/.test(q)
        && !/\b(bus|shuttle|coach|train|flight|airport|metro|cable|gondola|chair ?lift|slide|toboggan|refund|online|lunch|buffet|hotel|return|bookings?|sold out|advance)\b/.test(q))
      priority.push('tickets#window-sale');
    if (/^beijing to mutianyu(?: great wall)? time$/.test(q)
        || (/\bhow long (?:does it take |will it take )?(?:to (?:get|go|travel) )?from beijing to mutianyu\b/.test(q)
          && !/\b(?:airport|bus stop|round trip|shuttle|tour|layover)\b/.test(q))) priority.push('transport#one-way');
    const dongzhimen = /\bdong ?zhi ?men\b/.test(q);
    if (dongzhimen && /\b(alipay|we ?chat pay|cash|payment|pay|paid)\b/.test(q))
      priority.push('transport#pay-bus', 'transport#transfer');
    else if (dongzhimen && /\b(bus (stop|station|terminal)|wai|hub|platforms?|subway exit|exit [a-g][12]?)\b/.test(q)
        && !/\b(roundabout|h ?\d+|last|timetable|times?|price|fare|tickets?|cost|airport|taxi|hotel|train)\b/.test(q))
      priority.push('transport#transfer', 'transport#stop-order');
    if (transferName.test(q)) priority.push('transport#transfer','transport#stop-order');
    const car = /\b(didi|taxi|cab|driver|car service)\b/.test(q);
    const price = /\b(price\w*|fare\w*|pay|paid|cost\w*|charge\w*|how much)\b/.test(q);
    const back = /\b(return\w*|back|both ways|round trip|to and from|from mutianyu)\b/.test(q);
    const toStation = /\b(?:to|for) (?:the |my |a |our )?(?:[\w]+ ){0,3}(?:train|railway|rail|hsr) station\b/.test(q);
    if (toStation && (car || /\b(car|di di|ride hail\w*)\b/.test(q)) && !price
        && /\b(when|how early|how late|latest|what time|allow|in time|how long|how soon|time to)\b/.test(q)
        && !/\b(outbound|outward|to mutianyu|to the wall|to the great wall|cable car|subway|metro|timetable|schedule)\b/.test(q))
      priority.push('tour-or-driver#onward');
    if (/\b(break even|fare ceiling|return fare limit|two rides|waiting charge\w*|waiting fee\w*|driver who waits|waiting driver|waiting blocks?)\b/.test(q)
        && !/\b(bus|coach|lift|shuttle|slide|tickets?)\b/.test(q)) priority.push('transport#budget');
    if (/\b(arrang\w* (?:my |our |the )?(?:travel|transport\w*)|travel to and from|travel to from|transport to and from|ways to get there)\b/.test(q))
      priority.push('transport#choose');
    if (/\b(less fit|out of shape|limited stamina|difficulty (?:climbing|walking)|can t walk far|struggle with steps)\b/.test(q))
      priority.push('walk#turn');
    if (/\b(afternoon visit|in the afternoon|late in the day)\b/.test(q)
        && !/\b(heat|hot|cold|snow|rain|temperature|bus|ticket|shuttle)\b/.test(q)) priority.push('tour-or-driver#return-plan');
    if (/\b(heat|too hot|very hot|too cold)\b/.test(q) && !/\b(food|tea|buffet|lunch|eat)\b/.test(q))
      priority.push('walk#weather');
    if (/\b(tourist bus|tourist coach|sightseeing bus)\b/.test(q) && /\b(from beijing|from the city|from downtown)\b/.test(q))
      priority.push('transport#shuttle-ticket');
    if (/\b(tour guide|guide or driver|driver or guide)\b/.test(q))
      priority.push('tour-or-driver#ask');
    if (/\b(tickets? advice|advice (?:about|on) tickets?|pricing)\b/.test(q) && /\b(ticket\w*|cable ?car|gondola|lift)\b/.test(q))
      priority.push('tickets#advance','tickets#bundles');
    if (/\b(catch|make|reach|before|back by|in time for|connection|departure|leave for|leaving for)\b/.test(q)
        && /\b(train|railway station)\b/.test(q) && !/\b(to mutianyu|outbound|outward)\b/.test(q)) priority.push('tour-or-driver#onward');
    if (/\b(on my own|by myself|on our own|yourself|independently)\b/.test(q)
        && /\b(book a tour|join a tour|guided tour)\b/.test(q)) priority.push('tour-or-driver#guided');
    if (/\b(there and back|miss the coach|miss a departure)\b/.test(q)) priority.push('transport#confirm');
    if (/\b(be back|back in the city|make it back|arrive by)\b/.test(q)) priority.push('tour-or-driver#onward');
    if (/\b(airport|flight|terminal [123]|lay ?over|(?:[4-9]|four|five|six|seven|eight|nine) ?(?:hours|hrs))\b/.test(q)
        && !/\b(duck|luggage|bags?|next stop|summer palace|forbidden city)\b/.test(q)) priority.push('tour-or-driver#half-day');
    if (/\b(metro|subway)\b/.test(q) && car) priority.push('transport#choose','transport#future-city');
    if (car && back && !/\b(last (?:bus|shuttle)|miss (?:the|my))\b/.test(q)) {
      priority.push(price ? 'transport#budget':'transport#backup', price ? 'transport#backup':'transport#budget');
    }
    if (/\b(young kids?|children|toddler\w*)\b/.test(q) && !price && !ticket) priority.push('walk#turn');
    if (/\b(wear|winter|clothes|clothing|jackets?)\b/.test(q) && !/\b(open\w*|clos\w*|forecast|snow\w*)\b/.test(q)) priority.push('walk#weather');
    if (/\b(holiday\w*|festival|golden week)\b/.test(q) && /\b(crowd\w*|busy|packed)\b/.test(q)) priority.push('walk#dates','walk#crowds');
    if (/\b(wall|park|entrance|entry|gate)\b/.test(q) && /\b(early as|as early|opens?|earliest)\b/.test(q)
        && !/\b(office|window|cable|lift|counter)\b/.test(q)) priority.push('walk#open');
    if (/\b(combined|combination|both|and)\b/.test(q) && /\b(summer palace|forbidden city)\b/.test(q)
        && /\b(tour|guided)\b/.test(q)) priority.push('tour-or-driver#tour-scope','tour-or-driver#audit');
    if (/\b(bus|coach)\b/.test(q) && /\b(all in one|package|only|separately)\b/.test(q)
        && ticket && !/\bshuttle\b/.test(q)) priority.push('tickets#coach-or-bundle');
    if (/\b(on the spot|at the gate|walk up|in person|on arrival)\b/.test(q) && ticket) priority.push('tickets#window-sale');
    if (/\b(ahead|advance|or just buy|pre book|beforehand)\b/.test(q) && /\b(cable|gondola|slide|chairlift)\b/.test(q))
      priority.push('tickets#advance');
    if (/\b(round trip|one day|half day)\b/.test(q) && /\bfit\b/.test(q)) priority.push('tour-or-driver#half-day');
    if (/\b(to get from|how to get|to get to|way to (?:get|go)|should i take|transportation options)\b/.test(q)
        && !/\b(airport|hotel|h ?24|916|train|qianmen|shuttle|slide|lift|tower|counter|roundabout)\b/.test(q)) {
      priority.push('transport#choose','transport#bus-legs');
    }
    if (/\b(book a tour|tour on my own|join a tour|group or solo)\b/.test(q)) priority.push('tour-or-driver#guided');
    if ((car || transit || /\b(get to|get from|travel)\b/.test(q)) && /\b(cheapest|cheap|economical|budget|affordable)\b/.test(q) && !/\b(lockers?|bags?|luggage)\b/.test(q))
      priority.push('transport#costs');
    if (priority.length) {
      const order = [...new Set([...priority,...hits.map(item => item.key)])].slice(0,3);
      return order.map(key => suggestion(entries.find(row => row[0] === key)));
    }

    // Keep a closely related passage next to the first result.
    const related = {
      'food#portions': 'food#menu', 'transport#transfer': 'transport#roundabout', 'transport#bus': 'transport#transfer',
      'transport#choose': 'transport#bus-legs', 'tickets#list': 'tickets#bundles',
      'tickets#slide-distance': 'tickets#queue', 'tour-or-driver#tour-scope': 'tour-or-driver#guided'
    };
    const alt = hits.length && related[hits[0].key];
    if (alt && !hits.some(item => item.key === alt)) {
      const row = entries.find(item => item[0] === alt);
      hits.splice(1, 0, suggestion(row));
    }
    return hits.slice(0, 3);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {destination, find, lookup, followUp, keys: entries.map(item => item[0])};
    return;
  }
  const panel = document.getElementById('issue-search');
  if (!panel) return;
  panel.resolveTrip=destination;
  const input = panel.querySelector('input');
  const clear = panel.querySelector('[data-clear]');
  const output = panel.querySelector('ul');
  const status = panel.querySelector('[role="status"]');

  const choices = panel.querySelector('#issue-choices');
  const prompts = {
    duration: 'How long? Choose a distance or a time. The times are examples from individual visits.',
    origin: 'Where are you starting? Choose a place or check how to connect from elsewhere.',
    destination: 'Which part of the trip are you planning? Check access on the day.'
  };

  function show() {
    const query = input.value.trim();
    const {hits, notice} = lookup(query);
    const choice = followUp(query);
    if (choices) {
      choices.hidden = !choice;
      for (const item of choices.querySelectorAll('[data-choice]'))
        item.hidden = item.dataset.choice !== choice;
    }
    output.replaceChildren();
    for (const item of hits) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const section = document.createElement('span');
      const title = document.createElement('strong');
      const note = document.createElement('span');
      section.className = 'section';
      section.textContent = item.section;
      title.textContent = item.title;
      note.textContent = item.note;
      link.href = item.href;
      link.append(section, title, note);
      row.append(link);
      output.append(row);
    }
    clear.disabled = !input.value;
    output.hidden = !hits.length;
    status.textContent = !query ? '' : prompts[choice] || notice || (hits.length ?
      (hits.length === 1 ? 'One suggested section' : hits.length + ' suggested sections') :
      'No matching section. Try a short topic or browse the stories below.');
  }

  function fill(value) {
    input.value = value;
    show();
    input.focus();
  }
  input.addEventListener('input', show);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      fill('');
    } else if (event.key === 'Enter') {
      const first = choices && !choices.hidden ?
        choices.querySelector('[data-choice]:not([hidden]) a') : output.querySelector('a');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  for (const button of panel.querySelectorAll('[data-topic]')) {
    button.addEventListener('click', () => fill(button.textContent));
  }
  clear.addEventListener('click', () => fill(''));
  show();
  panel.hidden = false;
})();
