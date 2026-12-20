'use strict';
const $=s=>document.querySelector(s);
const main=$('main'), modal=$('dialog'), menu=$('.menu');
const icons={
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
 menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 prev:'<path d="m14.5 5-7 7 7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7v.4"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h.2M12 14h.2M16 14h.2M8 17.5h.2M12 17.5h.2"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
 bookmark:'<path class="bookmark-icon" d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5Z"/>',
 heart:'<path d="M12 21 3.6 12A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 8.4 7Z"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[k]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
$('footer .brand').innerHTML=$('header .brand').innerHTML;
const cars=[
 [1957,'Roadster','Helen Porter','Polo White','Helen and her brother spent three winters bringing the red interior back to life. On warm evenings, she takes the long way to the ice cream stand with the top down.'],
 [1963,'Sting Ray','Tom Becker','Riverside Red','Tom found his split-window coupe in a garage two counties over. He kept the original radio, fixed the clock, and put 4,000 miles on the car in his first summer.'],
 [1969,'Stingray','Marcus Reed','Daytona Yellow','Marcus grew up washing this car in his dad’s driveway. These days they take turns behind the wheel on the club’s opening cruise.'],
 [1990,'ZR-1','Joyce Kim','Dark red metallic','Joyce bought her C4 with the maintenance log still in the glove box. She keeps adding a line for every trip, including the name of the best place they stopped for lunch.'],
 [2002,'Z06','Alan Grant','Quicksilver','Alan learned the local road course in this car. Each spring he brings a stack of marked-up track maps to coffee for first-time drivers.'],
 [2009,'ZR1','Priya Singh','Jetstream Blue','Priya’s first trip in the ZR1 was a two-day drive home through the Ozarks. One of those quiet stretches of pavement is now a regular stop on our summer rally.'],
 [2019,'Grand Sport','Rose Diaz','Arctic White','Rose packs light. A camera, a jacket and a folded paper map are all she takes on early Sunday drives to photograph old service stations.'],
 [2024,'Z06','Will Evans','Amplify Orange','Will picked up his first Corvette in Bowling Green and drove straight to a club picnic. His favorite part of the day was parking beside Helen’s ’57.']
];
const events=[
 ['Apr','17','Spring Opening Cruise','Club Drive','Alton, IL','9:00 AM','Riverfront lot, Alton','We’ll meet by the river for coffee and a short driver briefing, then follow the Great River Road to Grafton. We’ll stop at the bluffs for a group photo before lunch. Bring a full tank and a passenger if you like.','club0'],
 ['May','08','Cars & Coffee','Social','St. Louis, MO','8:30 AM','Foundry Coffee Yard, St. Louis','Pull up a chair in the courtyard and meet the people behind the cars. This month Helen is bringing her ’57 and a photo album from the restoration. Drop in any time before 11.','club1'],
 ['Jun','12','Corvette Heritage Show','Car Show','St. Charles, MO','10:00 AM','Riverside Green, St. Charles','We’ll line up all eight generations on the lawn. Walk the rows, meet the owners and cast a vote for the crowd favorite. Cars arrive at 9. Visitors can bring a blanket for the picnic at noon.','club2'],
 ['Jul','24','Summer Road Rally','Club Drive','Washington, MO','8:00 AM','Depot Square, Washington','Pair up with a navigator for a relaxed, 80-mile scavenger hunt through Missouri wine country. Pick up a paper route book at the depot and meet us back in town for pie.','car2']
];
const titles={home:'Home',garage:'The Garage',events:'Calendar',story:'Our Story',join:'Membership',members:'Members’ Lounge'};
let state={events:[],cars:[],joined:false},persistent=true;
try{const data=JSON.parse(localStorage.getItem('coca-demo-v1'));if(data&&Array.isArray(data.events)&&Array.isArray(data.cars))state=data}catch{persistent=false}
function persist(){try{localStorage.setItem('coca-demo-v1',JSON.stringify(state))}catch{persistent=false}}
let route='home',slide=0,filter=0,eventFilter='All',noticeTimer;
function notice(message){clearTimeout(noticeTimer);$('#notice').textContent=message;noticeTimer=setTimeout(()=>$('#notice').textContent='',2600)}
const image=(file,alt)=>`<img src="images/${file}.webp" alt="${alt}">`;
const tag=t=>`<div class="tag">${t}</div>`;
const intro=(eyebrow,title,sub)=>`<div class="intro">${tag(eyebrow)}<h1>${title}</h1><p>${sub}</p></div>`;
const link=(to,label,style='btn')=>`<a href="#${to}" class="${style}">${label}</a>`;
const allEvents=()=>link('events',icon('cal')+'View all events','textlink');
const upcoming=(title,after='')=>`<div class="sectionhead"><h2>${title}</h2>${after}</div>`;
const saved=(k,i)=>state[k].includes(i);
const saveLabel=(k,i)=>k==='events'?(saved(k,i)?'Remove from itinerary':'Save to itinerary'):(saved(k,i)?'Remove from favorites':'Add to favorites');
const saveButton=(k,i,compact=false)=>`<button data-kind="${k}" data-save="${i}" aria-pressed="${saved(k,i)}" class="${compact?'bookmark':'save-action'}" aria-label="${saveLabel(k,i)} · ${k==='events'?events[i][2]:cars[i][0]+' Corvette'}">${icon(k==='events'?'bookmark':'heart')}${compact?'':saveLabel(k,i)}</button>`;
function eventCard(i){
 const [month,day,title,type,where,time,,,photo]=events[i];
 return `<article class="card"><button class="open" data-event="${i}"><div class="frame">${image(photo,'')}<span class="date"><b>${month}</b><strong>${day}</strong></span></div><div class="meta">${type}</div><h3>${title}</h3><div class="location">${icon('pin')}${where} &nbsp;·&nbsp; ${time}</div></button>${saveButton('events',i,true)}</article>`;
}
function carCard(i){
 const [year,model,owner]=cars[i];
 return `<article class="card"><button class="open" data-car="${i}"><div class="frame">${image('car'+i,'')}</div><div class="meta">C${i+1} &nbsp;·&nbsp; ${year}</div><h3>Corvette ${model}</h3><div class="location">${owner}</div></button></article>`;
}
const cards=(k,ids)=>`<div class="grid ${k==='events'?'eventgrid':'cars'}">${ids.map(k==='events'?eventCard:carCard).join('')}</div>`;
const slides=[
 ['coast','Illustration of a red split-window Corvette on the coastal highway at sunset','Board-review concept · Est. 2000','For the love<br><em>of Corvette.</em>','The Route 66 Corvette Club of St. Charles, Missouri — great cars, great roads and even better company.','garage','Explore the Garage','events','Club Calendar','1963 Corvette Sting Ray · Illustration','data-car="1"'],
 ['club1','Illustration of friends gathering by a blue Corvette','Club calendar','The road<br><em>is calling.</em>','Explore drives, car shows, social gatherings and club meetings. See the club’s current Google Calendar.','events','Club Calendar','story','About the Club','Illustrative club gathering','data-calendar'],
 ['club3','Illustration of friends with classic Corvettes','Our story','Friends from<br><em>the start.</em>','Since 2000, our club has brought Corvette enthusiasts together in the greater St. Louis area.','story','About the Club','join','Join the Club','Illustrative club gathering','data-story']
];
function paintSlide(){
 const [photo,alt,eyebrow,title,desc,a,b,c,d,label,action]=slides[slide];
 $('.hero').classList.toggle('other',slide>0);
 $('.scene').outerHTML=`<img class="scene" src="images/${photo}.webp" alt="${alt}">`;
 $('.feature').innerHTML=`${tag(eyebrow)}<h1>${title}</h1><p>${desc}</p><div class="paired">${link(a,b)}${link(c,d,'btn ghost')}</div>`;
 $('.caption').outerHTML=`<button class="caption" ${action}>${label}${icon('info')}</button>`;
 document.querySelectorAll('[data-slide]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.slide===slide));
}
function home(){
 return `<section class="hero" aria-label="Club highlights" aria-roledescription="carousel"><img class="scene" alt=""><div class="wrap heroinner"><div class="feature" aria-live="polite"></div>
 <div class="controls"><div class="slidenav"><button class="round" data-turn="-1" aria-label="Previous highlight">${icon('prev')}</button><button class="round" data-turn="1" aria-label="Next highlight">${icon('next')}</button><div class="dashes">${slides.map((s,i)=>`<button data-slide="${i}" aria-label="Show ${s[9]}"></button>`).join('')}</div></div><button class="caption"></button></div></div></section>
 <section class="wrap block"><div class="sectionhead"><h2>What's happening</h2>${allEvents()}</div><div class="meeting-card"><div class="meeting-date"><b>JAN</b><strong>07</strong><span>2027</span></div><div><div class="meta">Next club meeting · As listed on the current site</div><h3>January club meeting</h3><p>Old Hickory Country Club · St. Peters, Missouri</p><p>Dinner at 6 PM · Meeting at 7 PM</p></div>${link('events','Club Calendar','btn light')}</div></section>
 <section class="tint block"><div class="wrap community"><article class="support-panel"><div class="tag">Club sponsor</div><h2>Poage<br>Chevrolet</h2><p>We're grateful for the support of Poage Chevrolet in Wentzville, Missouri, and its partnership with the club.</p><a class="btn light" href="https://www.poagechevrolet.com/">Visit Poage Chevrolet</a></article><article class="support-panel charity"><div class="tag">Giving back</div><h2>More than a car club.</h2><div class="donation">$10,073</div><p>Presented to the USO of Missouri in July 2026 from the proceeds of the May 2026 Salute to the Troops Corvette Show at Poage Chevrolet.</p><a class="btn" href="https://www.route66corvetteclub.com/clubCharities.html">Club Charities</a></article></div></section>
 <section class="wrap block"><div class="split">${image('club3','Illustrative gathering of Corvette enthusiasts')}<div>${tag('Our story · Since 2000')}<h2>Great cars. Great company.</h2><p>Established in St. Charles, Missouri, the Route 66 Corvette Club brings together enthusiasts for road trips, shows, social events and charitable work.</p>${link('story','About the Club','btn light')}</div></div></section>
 <section class="tint block"><div class="wrap split"><div>${tag('Event photos')}<h2>Memories from the road.</h2><p>Explore the club's existing collection of event photographs, or imagine browsing future albums right here.</p><a class="btn light" href="https://route66corvetteclub.com/documents/RT66CorvetteClub2026Photos.pdf">Browse 2026 event photos</a></div>${image('club1','Illustrative Corvette gathering')}</div></section>`;
}
const filters=(values,active)=>`<div class="chips" role="group" aria-label="Filter by ${route==='garage'?'generation':'event type'}">${values.map((v,i)=>`<button data-filter="${i}" aria-pressed="${active===v}">${v}</button>`).join('')}</div>`;
const generations=['All',...cars.map((c,i)=>'C'+(i+1))],types=['All','Club Drive','Social','Car Show'];
const carGrid=()=>cards('cars',cars.map((_,i)=>i).filter(i=>!filter||filter===i+1));
const eventGrid=()=>cards('events',events.map((_,i)=>i).filter(i=>eventFilter==='All'||events[i][3]===eventFilter));
function garage(){return intro('Illustrative member collection','The Garage','Explore all eight generations in this design preview. The owners and stories below are fictional sample records; actual members’ cars can replace them.')+filters(generations,generations[filter])+'<div id="results" aria-live="polite">'+carGrid()+'</div>'}
function calendar(){return intro('Club activities','Club Calendar','The club’s existing Google Calendar, displayed here for the board-review concept. Updates are made in Google Calendar.')+`<div class="calendar-wrap"><iframe title="Route 66 Corvette Club public Google Calendar" src="https://calendar.google.com/calendar/embed?src=cm91dGU2NmNvcnZldHRlY2x1YkBnbWFpbC5jb20&ctz=America%2FChicago&title=Route%2066%20Corvette%20Club&showPrint=0&showCalendars=0&showTabs=1" loading="lazy"></iframe></div><div class="paired"><a class="btn light" href="https://www.route66corvetteclub.com/calendar.html">View calendar on current site</a></div><section class="clubsection"><h2>Example event cards</h2><p class="muted">Fictional examples from the original design prototype; not scheduled club events.</p>${filters(types,eventFilter)}<div id="results" aria-live="polite">${eventGrid()}</div></section>`}
function story(){return `<div class="split"><div>${tag('Our story · Since 2000')}<h1>Corvette people.</h1><p>The Route 66 Corvette Club began in 2000 in St. Charles, Missouri. It welcomes Corvette owners and enthusiasts throughout the greater St. Louis area.</p><p>Club activities include drives, car shows, autocross, social gatherings and charitable events.</p><a class="btn light" href="https://www.route66corvetteclub.com/aboutUs.html">Current club information</a></div>${image('club3','Illustrative club gathering')}</div><div class="copy"><h2>Giving back to our community</h2><p>The club supports the USO of Missouri and charities across the region.</p><div class="paired">${link('events','Club Calendar')}${link('join','Join the Club','btn light')}</div></div>`}
function join(){return `<div class="split join"><div>${tag('Membership')}<h1>Join the Club</h1><p>Owners, future owners and longtime admirers are all welcome. Start with a Saturday coffee or come along for an entire season.</p><div class="fee"><strong>$60</strong> &nbsp; new single membership</div><p>For current dues and application instructions, see the <a class="textlink" href="https://www.route66corvetteclub.com/joinUs.html">official membership page</a>.</p><ul><li>Club drives and road rallies</li><li>Garage visits and technical workshops</li><li>Member car features and a monthly newsletter</li></ul>${image('club1','The club at a Cars and Coffee gathering')}</div>
<div id="application"><form><h2>Membership application</h2><p>Demo only. Use sample details. Your answers stay on this page and no payment is taken.</p><label>Full name<input autocomplete="off" placeholder="Alex Morgan" required pattern=".*\\S.*" maxlength="90"></label><label>Email address<input type="email" autocomplete="off" placeholder="alex@example.com" required></label><label>Your Corvette<select required><option value="">Choose an option</option>${generations.slice(1).map(g=>'<option>'+g+' generation</option>').join('')}<option>Multiple generations</option><option>Enthusiast or future owner</option></select></label><button type="submit" class="btn">Preview Membership</button></form></div></div>`}
function members(){
 const entries=k=>state[k].filter(i=>Number.isInteger(i)&&(k==='events'?events:cars)[i]).sort((a,b)=>a-b);
 return intro('Member demo','Members’ Lounge',state.joined?'Welcome to the club preview. Your itinerary and favorites are below.':'Keep your upcoming drives and favorite Corvettes together here.')+`<p class="muted">${persistent?'Selections are saved in this browser.':'Selections last for this visit.'} No login is required.</p>`+
 ['events','cars'].map((k,i)=>`<section class="clubsection">${upcoming(i?'Favorite Corvettes':'My itinerary',link(i?'garage':'events',i?'The Garage':'All events','textlink'))}${entries(k).length?cards(k,entries(k)):`<div class="empty"><p>${i?'Open a car in the garage to add it to your favorites.':'Bookmark a club event to see it here.'}</p>${link(i?'garage':'events',i?'Explore the Garage':'Browse Events','btn light')}</div>`}</section>`).join('');
}
function closeMenu(){menu.setAttribute('aria-expanded','false');$('nav').classList.remove('active');menu.innerHTML=icon('menu')}
function render(){
 if(modal.open)modal.close();
 closeMenu();const key=location.hash.slice(1);
 route=Object.hasOwn(titles,key)?key:'home';
 document.body.classList.toggle('home',route==='home');
 document.title=titles[route]+' · Route 66 Corvette Club | Board review';
 document.querySelectorAll('header a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 slide=0;filter=0;eventFilter='All';
 const views={home,garage,events:calendar,story,join,members};
 main.innerHTML=route==='home'?home():'<div class="wrap subpage">'+views[route]()+'</div>';
 if(route==='home')paintSlide();
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
function show(k,i){
 let html;
 if(k==='cars'){
  const [year,model,owner,color,story]=cars[i];
  html=image('car'+i,color+' Corvette')+`<div class="detail">${tag('C'+(i+1)+' · '+color)}<h2 id="detail-title">${year} Corvette ${model}</h2><strong>Owned by ${owner}</strong><p>${story}</p>`;
 }else{
  const [month,day,title,type,,time,where,desc,photo]=events[i];
  html=image(photo,'')+`<div class="detail">${tag(type)}<h2 id="detail-title">${title}</h2><div class="row">${icon('cal')}Saturday, ${month} ${Number(day)}, 2027</div><div class="row">${icon('clock')}${time} CT</div><div class="row">${icon('pin')}${where}</div><p>${desc}</p>`;
 }
 $('#details').innerHTML=html+saveButton(k,i)+(route==='members'?'':link('members',k==='events'?'View my itinerary':'View my favorites','textlink'))+'</div>';
 modal.showModal();modal.scrollTop=0;
}
function toggleSaved(k,i){
 const adding=!saved(k,i);
 if(adding)state[k].push(i);else state[k]=state[k].filter(x=>x!==i);
 persist();
 if(route==='members')$('.subpage').innerHTML=members();
 document.querySelectorAll(`[data-kind="${k}"][data-save="${i}"]`).forEach(el=>{
 const focused=el===document.activeElement;
 const template=document.createElement('template');template.innerHTML=saveButton(k,i,el.classList.contains('bookmark'));
 const next=template.content.firstChild;el.replaceWith(next);if(focused)next.focus({preventScroll:true});
 });
 if(!modal.open)notice(adding?'Saved to your itinerary':'Removed from your itinerary');
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&a.origin===location.origin&&a.hash==='#content'){e.preventDefault();main.focus();return}
 if(a&&a.hash&&a.origin===location.origin&&a.hash===location.hash){e.preventDefault();render();return}
 const btn=e.target.closest('button');
 if(!btn){if(!e.target.closest('nav'))closeMenu();return}
 if(btn===menu){
  const open=$('nav').classList.toggle('active');menu.setAttribute('aria-expanded',open);menu.innerHTML=icon(open?'close':'menu');return
 }
 closeMenu();
 const d=btn.dataset;
 if(btn.matches('.close'))modal.close();
 else if('turn'in d||'slide'in d){slide='turn'in d?(slide+Number(d.turn)+slides.length)%slides.length:Number(d.slide);paintSlide()}
 else if('story'in d)location.hash='story';
 else if('calendar'in d)location.hash='events';
 else if('filter'in d){
  if(route==='garage')filter=Number(d.filter);else eventFilter=types[Number(d.filter)];
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  $('#results').innerHTML=route==='garage'?carGrid():eventGrid();
 }else if('save'in d)toggleSaved(d.kind,Number(d.save));
 else if('event'in d)show('events',Number(d.event));
 else if('car'in d)show('cars',Number(d.car));
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('active')){closeMenu();menu.focus()}});
main.addEventListener('submit',e=>{
 e.preventDefault();state.joined=true;persist();
 $('#application').innerHTML=`<div class="confirmed" tabindex="-1">${tag('Demo complete')}<h2>Welcome to the club.</h2><p>Your preview is ready. No application was sent and no payment was taken.</p>${link('members','Visit the Members’ Lounge')}</div>`;
 $('.confirmed').focus();
});
window.addEventListener('hashchange',render);render();
