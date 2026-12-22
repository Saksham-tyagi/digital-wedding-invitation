(() => {
'use strict';
const doc = document.documentElement, byId=id=>document.getElementById(id);
const all=sel=>Array.from(document.querySelectorAll(sel));
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen=window.matchMedia('(max-width:780px), (max-height:600px) and (orientation:landscape)');
const sections=all('main section'), links=all('#nav a'), events=all('.event');
const dialog=byId('detail'), music=byId('music'), song=byId('song');
const details=[
  [
    "Phoolon Ki Haldi",
    "Wed, 3 March 2027 · 10:00 am IST",
    "",
    "A little sunshine, a shower of flowers and a whole lot of haldi. Come ready to laugh and leave covered in memories.",
    "haldi"
  ],
  [
    "The Promise Chapter",
    "Wed, 3 March 2027 · 7:00 pm IST",
    "Engagement",
    "Two hearts, two rings and a promise that changes everything. Join us for an evening of love, laughter and a little sparkle.",
    "promise"
  ],
  [
    "Nanihal Ki Mithas",
    "Thu, 4 March 2027 · 9:00 am IST",
    "",
    "Some traditions are sweeter than others. A morning filled with the warmth, love and blessings of our nanihal.",
    "nanihal"
  ],
  [
    "The Baraat",
    "Thu, 4 March 2027 · 4:30 pm IST",
    "Band Baaja Baraat",
    "The dhol is ready, the groom is ready. Your dance moves better be ready too!",
    "baraat"
  ],
  [
    "Mangal Phere",
    "Thu, 4 March 2027 · 7:00 pm IST",
    "",
    "Around the sacred fire, beneath a thousand blessings, two souls make seven promises for a lifetime together.",
    "phere"
  ]
];
let noticeTimer, opening=false, active=0, watcher, previouslyFocused;
function notice(message){
  clearTimeout(noticeTimer);
  byId('notice').textContent=message;
  noticeTimer=setTimeout(()=>{byId('notice').textContent=''},3600);
}
function sprinkles(box){
  if(reduced())return;
  const total=smallScreen.matches?26:55;
  for(let i=0;i<total;i++){
    const dot=document.createElement('span'),size=.6+Math.random()*2.15;
    dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*110+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+Math.random()*11+'s;animation-duration:'+(5+Math.random()*7)+'s';
    box.appendChild(dot);
  }
}
function petals(count,driftAtEdges=false){
  if(reduced()||!Element.prototype.animate){notice('A shower of blessings for Paransha & Saksham!');return}
  const small=smallScreen.matches,steps=small?16:26;
  const remaining=Math.min(small?Math.ceil(count*.62):count,(small?55:110)-document.querySelectorAll('.petal').length);
  for(let i=0;i<remaining;i++){
    const petal=document.createElement('span');
    petal.className='petal';petal.setAttribute('aria-hidden','true');
    const side=driftAtEdges?(i%2?91:2)+Math.random()*6:Math.random()*108-4;
    const tilt=Math.random()*Math.PI*2;
    const size=driftAtEdges? .37+Math.random()*.36:.46+Math.random()*.72;
    const drift=driftAtEdges?Math.random()*3-1.5:Math.random()*18-9,scale=driftAtEdges?2:3+6*Math.random();
    const frames=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      const x=side+t*drift+Math.sin(tilt+t*10)*scale;
      const y=Math.pow(t,1.14)*116;
      frames.push({transform:'translate3d('+x+'vw,'+y+'vh,0) rotate('+(tilt*71+t*400)+'deg) rotateX('+(tilt*110+t*570)+'deg) scale('+size+')',opacity:(driftAtEdges? .62:1)*(t<.84? .95:Math.max(0,(1-t)*6))});
    }
    document.body.appendChild(petal);
    const anim=petal.animate(frames,{duration:3700+Math.random()*3250,delay:Math.random()*1950});
    anim.onfinish=anim.oncancel=()=>petal.remove();
  }
}
let sceneIndex=-1,sceneTimer,fadeFrame=0,fadeToken=0,playingLevel=.82;
let audioBus,levelNode;
const normalLevel=()=>sceneIndex===sections.length-1? .56:.82;
function initLevel(){
  // Most browsers accept media volume directly. A Web Audio gain node also
  // permits fades on devices that reserve the element volume for system controls.
  if(levelNode){if(audioBus.state==='suspended')audioBus.resume().catch(()=>{});return}
  try{
    song.volume=.82;
    if(Math.abs(song.volume-.82)<.01)return;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context||!song.src||song.src.startsWith('file:'))return;
    const bus=new Context(),level=bus.createGain();
    level.connect(bus.destination);
    const source=bus.createMediaElementSource(song);
    source.connect(level);
    levelNode=level;audioBus=bus;
    bus.resume().catch(()=>{});
  }catch{}
}
function setLevel(value){
  playingLevel=Math.max(0,Math.min(1,value));
  try{
    if(levelNode)levelNode.gain.value=playingLevel;
    else song.volume=playingLevel;
  }catch{}
}
function stopFade(){
  fadeToken++;
  if(fadeFrame)cancelAnimationFrame(fadeFrame);
  fadeFrame=0;
}
function fadeTo(level,duration,done){
  stopFade();
  const token=fadeToken,from=playingLevel,started=performance.now();
  if(document.hidden||song.paused){setLevel(level);if(done)done();return}
  function frame(now){
    if(token!==fadeToken)return;
    const t=Math.min(1,Math.max(0,(now-started)/duration));
    setLevel(from+(level-from)*(.5-.5*Math.cos(t*Math.PI)));
    if(t<1)fadeFrame=requestAnimationFrame(frame);
    else{fadeFrame=0;if(done)done()}
  }
  fadeFrame=requestAnimationFrame(frame);
}
function changeMusic(dip,speed){
  if(quiet||song.paused||document.hidden)return;
  fadeTo(dip,speed,()=>fadeTo(normalLevel(),1150));
}
function changeSection(n){
  if(sceneIndex===n)return;
  const previous=sceneIndex;
  sceneIndex=n;clearTimeout(sceneTimer);
  if(previous<0||opening)return;
  sceneTimer=setTimeout(()=>{
    if(sceneIndex!==n||document.hidden||doc.classList.contains('sealed')||doc.classList.contains('praying'))return;
    // Wait for navigation to settle so skipped pages never trigger stacked effects.
    const last=n===sections.length-1;
    changeMusic(last? .24:.54,last?860:520);
    if(!last&&!reduced()&&!dialog.open&&Element.prototype.animate)petals(7,true);
  },160);
}
function refreshNav(){
  if(doc.classList.contains('sealed')||doc.classList.contains('praying'))return;
  const n=sections.reduce((a,s,i)=>s.getBoundingClientRect().top<=innerHeight*.43?i:a,0);
  changeSection(n);
  links.forEach((l,i)=>i===n?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));
}
let queued=false;
function track(){
  if(!queued)requestAnimationFrame(()=>{refreshNav();queued=false});
  queued=true;
}
const offering=byId('offering'), prayer=byId('blessing'), prayerMusic=byId('prayerMusic');
let quiet=false, playingBeforeHide=false, filmBeforeHide=false;
function theme(colour){
  document.querySelector('meta[name="theme-color"]').content=colour;
}
function showPoster(){
  // Reuse the video poster even if motion is off or a player cannot start.
  const frame=byId('miniature');
  if(!frame.style.backgroundImage && offering.poster)frame.style.backgroundImage='url("'+offering.poster+'")';
  offering.classList.add('still');
}
function playFilm(manual=false){
  offering.muted=true;
  offering.pause();
  if(!manual && reduced()){showPoster();return}
  if(offering.readyState>0)offering.currentTime=0;
  const attempt=offering.play();
  if(attempt)attempt.catch(()=>{if(offering.paused)showPoster()});
}
offering.addEventListener('playing',()=>offering.classList.remove('still'));
offering.addEventListener('error',()=>showPoster());
async function playTrack(resetPosition){
  stopFade();
  initLevel();
  if(resetPosition && song.readyState>0)song.currentTime=0;
  setLevel(.025);
  try{
    const token=fadeToken;
    await song.play();
    if(token===fadeToken&&!quiet&&!song.paused)fadeTo(normalLevel(),resetPosition?1250:470);
  }catch(err){
    if(err.name!=='AbortError')notice('Tap the speaker to start the music.');
  }
  updateSong();
}
function firstInvitation(manual){
  if(!quiet)playTrack(true);
  playFilm(manual);
}
// The folds are painted independently of the border. Time is in seconds from the tap.
function stationery(sheet,foil,rose,w,h,pixelRatio,portrait,stretch){
  const U=Math.min(w,h),X=w/2,Y=h/2;
  const small=smallScreen.matches;
  const px=Math.min(pixelRatio,small?2:3,Math.sqrt((small?1080000:1900000)/(w*h)));
  const canvas=()=>document.createElement('canvas');
  function init(el){
    el.width=Math.round(w*px);el.height=Math.round(h*px);
    const ctx=el.getContext('2d');
    ctx.scale(el.width/w,el.height/h);
    return ctx;
  }
  const c=init(sheet),f=init(foil);
  const clamp=u=>Math.min(1,Math.max(0,u));
  function ease(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  function shade(g,colours){
    for(const [i,colour] of colours)g.addColorStop(i,colour);
    return g;
  }
  // Feather the paper into the clear space between the bells, columns and birds.
  const mask=canvas(),m=mask.getContext('2d');
  mask.width=480;mask.height=portrait?1014:600;
  const outline=portrait?
    [[77,98],[107,72],[160,77],[205,35],[240,48],[275,35],[320,77],[373,72],[403,98],[409,137],[456,164],[456,607],[361,616],[357,757],[359,891],[307,968],[299,1014],[181,1014],[173,968],[121,891],[123,757],[119,616],[24,607],[24,164],[71,137]]:
    [[105,89],[138,71],[178,53],[208,26],[240,44],[272,26],[302,53],[342,71],[375,89],[375,317],[370,340],[373,451],[337,549],[327,600],[153,600],[143,549],[107,451],[110,340],[105,317]];
  m.shadowColor='#000';m.shadowBlur=portrait?22:14;m.shadowOffsetX=500;
  m.beginPath();
  for(const [x,y] of outline)m.lineTo(x-500,y);
  m.closePath();m.fill();
  function frame(ctx){
    ctx.save();ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(mask,0,stretch===1.18?-.0072*h:0,w,h*stretch);
    ctx.restore();
  }
  // Fine stationery grain, generated once per layout and reused through the lift.
  const grain=canvas();grain.width=grain.height=180;
  const gc=grain.getContext('2d'),noise=gc.createImageData(180,180);
  let seed=28435;
  for(let i=0;i<noise.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const l=seed>>>24;
    noise.data[i]=l>127?248:0;noise.data[i+1]=l>127?210:0;noise.data[i+2]=l>127?151:0;noise.data[i+3]=Math.abs(l-128)*.085;
  }
  gc.putImageData(noise,0,0);
  const grainFill=c.createPattern(grain,'repeat');
  function texture(){
    c.save();c.scale(.75,.75);c.fillStyle=grainFill;c.fillRect(0,0,w*1.34,h*1.34);c.restore();
  }
  function light(x,y,r,stops,alpha){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=alpha;
    c.fillStyle=shade(c.createRadialGradient(x,y,0,x,y,r),stops);
    c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  // Each leaf hinges at the outside edge. A second, finer line is impressed into the fold.
  const edge=Math.max(.72,U/525);
  function seam(x,y,tip,lower,heat){
    const d=Math.hypot(X-x,tip-y);
    const angle=Math.atan2(tip-y,X-x);
    c.save();c.translate(x,y);c.rotate(angle);if(lower)c.scale(1,-1);
    const shadeWidth=U*.064;
    c.fillStyle=shade(c.createLinearGradient(0,0,0,shadeWidth),[[0,'#0e0005cb'],[.2,'#0b000473'],[.58,'#0800012c'],[1,'#12000900']]);
    c.fillRect(0,0,d,shadeWidth);
    c.fillStyle=shade(c.createLinearGradient(0,0,d,0),[[0,'#935638'],[.18,'#ffe9b3'],[.43,'#b5774c'],[.73,'#ffe4a4'],[.94,'#e59659'],[1,'#fff4dc']]);
    c.fillRect(0,-edge*1.6,d,edge*1.65);
    c.globalAlpha=.47;
    c.fillRect(0,-edge*4.35,d,edge*.58);
    c.globalAlpha=heat;c.fillStyle='#ffedb5';c.fillRect(0,-edge*1.6,d,edge*2);
    c.restore();
  }
  function flap(lower,tip,heat){
    const y=lower?h:0, x=w*(portrait? .045:.145);
    c.save();
    c.beginPath();c.moveTo(x,y);c.lineTo(X,tip);c.lineTo(w-x,y);c.closePath();c.clip();
    const fill=shade(c.createLinearGradient(X,y,X,tip),lower?
      [[0,'#31040b'],[.58,'#48060b'],[1,'#280108']]:
      [[0,'#4d0510'],[.32,'#63101b'],[.84,'#45040b'],[1,'#35020b']]);
    c.fillStyle=fill;c.fillRect(0,0,w,h);
    light(X,tip,U*.72,[[0,'#ffb052d9'],[.48,'#d56938a4'],[1,'#d5693800']],heat*(lower? .4:.68));
    texture();
    c.restore();
    seam(x,y,tip,lower,heat);
    c.save();c.translate(w,0);c.scale(-1,1);seam(x,y,tip,lower,heat);c.restore();
  }
  function vine(ctx,alpha){
    if(!rose.naturalWidth||!alpha)return;
    ctx.save();
    const rh=Math.min(h*(portrait? .472:.49),w*(portrait? .84:.435));
    const rw=Math.min(rh*.361,w*(portrait? .287:.142));
    const left=portrait?w*.041:X-w*.189-rw*.51;
    ctx.globalAlpha*=alpha;
    ctx.drawImage(rose,left,Y-rh*.53,rw,rh);ctx.restore();
  }
  function wing(amount,heat){
    const x=(1-amount)*X;
    c.save();c.beginPath();
    c.moveTo(0,0);c.lineTo(x,0);c.lineTo(x,Y);c.lineTo(x,h);c.lineTo(0,h);c.closePath();c.clip();
    c.fillStyle=shade(c.createLinearGradient(0,0,x,0),[[0,'#320107b3'],[.32,'#39030ae5'],[1,'#190007']]);
    c.fillRect(0,0,x,h);texture();
    c.save();c.translate(x-X,0);
    vine(c,.31+.59*heat);c.restore();
    light(x,Y,U*.57,[[0,'#ffb049ba'],[.37,'#ff972c55'],[1,'#ff790b00']],heat);
    if(amount>0){
      c.fillStyle='#ffc76d';c.fillRect(x-edge,0,edge,h);
    }
    c.restore();
  }
  function mirror(ctx,draw){
    draw();ctx.save();ctx.translate(w,0);ctx.scale(-1,1);draw();ctx.restore();
  }
  const glints=Array.from({length:48},(_,i)=>[i*2.39996+.76*Math.sin(i*12.237),.085+.48*Math.abs(Math.cos(i*32.71)),(i*31%48)/48]);
  function shine(heat,open){
    if(heat<=0)return;
    c.save();c.globalCompositeOperation='screen';
    const r=U*(.27+.54*heat+.25*open);
    light(X,Y,r,[[0,'#fff6d5'],[.065,'#ffd684ec'],[.15,'#ff9e44db'],[.35,'#ff7e244f'],[.68,'#f26a1319'],[1,'#ef590000']],heat);
    c.translate(X,Y);
    c.save();c.scale(1,.075);
    light(0,0,r*.97,[[0,'#fffce3'],[.36,'#ffc0685e'],[1,'#e7751d00']],heat*.85);
    c.restore();
    for(const [a,d,s] of glints){
      const dist=(.08+open*d)*U;
      const x=Math.cos(a)*dist,y=Math.sin(a)*dist;
      light(x,y,(.002+s*.006)*U,[[0,'#fffdec'],[.23,'#ffda85ad'],[1,'#ffbf3900']],heat*ease(.08,.45,open));
    }
    c.restore();
  }
  function paint(t){
    const near=ease(.1,.85,t),lift=ease(.44,1.9,t),part=ease(.76,2.14,t);
    const head=(.07*near+.93*lift),foot=ease(.78,2.08,t);
    const heat=ease(0,.78,t)*(1-ease(1.1,1.98,t));
    const flare=ease(.28,1.02,t)*(1-ease(1.12,1.91,t));
    const top=Y*(1-head),bottom=Y*(1+foot);
    c.clearRect(0,0,w,h);
    if(part<.999)mirror(c,()=>wing(part,heat));
    if(foot<.999)flap(true,bottom,heat);
    if(head<.999)flap(false,top,heat);
    if(!t){
      f.clearRect(0,0,w,h);
      f.save();f.beginPath();f.moveTo(0,0);f.lineTo(w*(portrait? .045:.145),0);f.lineTo(X,Y);
      f.lineTo(w*(portrait? .955:.855),0);f.lineTo(w,0);f.lineTo(w,h);f.lineTo(w*(portrait? .955:.855),h);
      f.lineTo(X,Y);f.lineTo(w*(portrait? .045:.145),h);f.lineTo(0,h);f.closePath();f.clip();
      mirror(f,()=>vine(f,.69));f.restore();frame(f);
    }
    frame(c);shine(flare,part);
    const press=ease(0,.14,t)*(1-ease(.14,.34,t));
    return {y:top,angle:head*75,scale:1-.07*press+.11*near,opacity:1-ease(.99,1.6,t),back:1-ease(.92,1.85,t)};
  }
  return paint;
}
function mountEnvelope(){
  const cover=byId('cover'),sheet=byId('folds'),foil=byId('gilding'),rose=byId('roses'),wax=byId('signet');
  if(!sheet.getContext||!sheet.getContext('2d'))return null;
  let paint,anim,resizeFrame,start=0,active=false,mid=0,previous=-1,layoutKey='';
  function resize(){
    if(!active&&!doc.classList.contains('sealed'))return;
    if(resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;layout()});
  }
  function layout(){
    if(!doc.classList.contains('sealed')&&!active)return;
    const w=cover.clientWidth,h=cover.clientHeight;
    if(!w||!h)return;
    const portrait=window.matchMedia('(max-aspect-ratio:11/10)').matches;
    const stretch=portrait?(window.matchMedia('(min-aspect-ratio:2/3)').matches?1.18:1):
      window.matchMedia('(min-aspect-ratio:21/10)').matches?1.21:1;
    const key=[w,h,portrait,stretch,smallScreen.matches,window.devicePixelRatio,rose.naturalWidth].join('-');
    if(key===layoutKey&&paint)return;
    layoutKey=key;mid=h/2;
    paint=stationery(sheet,foil,rose,w,h,window.devicePixelRatio||1,portrait,stretch);
    paint(active?Math.max(.001,(performance.now()-start)/1000):0);
    cover.classList.add('ready');
  }
  function turn(now){
    if(!active)return;
    const t=Math.max(0,(now-start)/1000);
    // Leave time for the inline film and audio while the four folds are in motion.
    if(smallScreen.matches && t-previous<.032 && t<2.17){anim=requestAnimationFrame(turn);return}
    previous=t;
    const state=paint(t);
    cover.style.setProperty('--backing',state.back);
    wax.style.opacity=state.opacity;
    wax.style.transform='translate3d(-50%,-50%,0) translateY('+(state.y-mid)+'px) perspective(900px) rotateX('+state.angle+'deg) scale('+state.scale+')';
    if(t<2.17)anim=requestAnimationFrame(turn);
  }
  function close(){
    active=false;
    if(anim)cancelAnimationFrame(anim);
    wax.removeAttribute('style');
    cover.style.removeProperty('--backing');
    layout();
  }
  function release(){
    active=false;
    if(anim)cancelAnimationFrame(anim);
    // The main invitation has its own artwork, so release both large drawing surfaces.
    if(resizeFrame)cancelAnimationFrame(resizeFrame);
    resizeFrame=0;layoutKey='';paint=null;
    sheet.width=sheet.height=foil.width=foil.height=1;
  }
  layout();
  rose.addEventListener('load',layout);
  window.addEventListener('resize',resize,{passive:true});
  return {close,release,open(){
    if(reduced()||!paint)return;
    previous=-1;active=true;start=performance.now();anim=requestAnimationFrame(turn);
  }};
}
let envelope;
function reveal(){
  if(opening||!doc.classList.contains('sealed'))return;
  opening=true;
  window.scrollTo({top:0,behavior:'instant'});
  doc.classList.add('opening','praying');
  doc.classList.remove('sealed');
  byId('cover').inert=true;
  prayer.inert=false;
  byId('mantra').focus({preventScroll:true});
  prayer.scrollTop=0;
  firstInvitation(false);
  setTimeout(()=>{
    doc.classList.remove('opening');opening=false;
    if(envelope)envelope.release();
  },reduced()?0:2330);
  if(envelope)envelope.open();
}
function enter(){
  if(opening||!doc.classList.contains('praying'))return;
  opening=true;
  doc.classList.add('welcoming');
  doc.classList.remove('praying');
  prayer.inert=true;
  window.scrollTo({top:0,behavior:'instant'});
  byId('couple').focus({preventScroll:true});
  theme('#fff3db');
  changeMusic(.31,410);
  if(!reduced())setTimeout(()=>{if(!doc.classList.contains('sealed')&&!doc.classList.contains('praying')&&window.scrollY<innerHeight*.5)petals(40)},620);
  setTimeout(()=>{
    offering.pause();
    doc.classList.remove('welcoming');
    opening=false;refreshNav();
  },reduced()?0:900);
}
function reset(){
  if(opening)return;
  clearTimeout(sceneTimer);sceneIndex=-1;
  if(!song.paused)fadeTo(0,480,()=>{if(doc.classList.contains('sealed'))song.pause()});
  offering.pause();
  doc.classList.add('sealed');
  theme('#580411');
  all('.petal').forEach(p=>p.remove());
  byId('cover').inert=false;
  window.scrollTo({top:0,behavior:'instant'});
  if(envelope)envelope.close();
  byId('open').focus({preventScroll:true});
}
offering.addEventListener('ended',enter);
byId('enter').addEventListener('click',enter);
byId('again').addEventListener('click',()=>firstInvitation(true));

byId('open').addEventListener('click',reveal);
byId('closeInvite').addEventListener('click',reset);
byId('shower').addEventListener('click',()=>petals(71));
window.inviteReady=true;
try{envelope=mountEnvelope()}catch(error){
  // The seal, music, and invitation remain available if a browser blocks canvas.
  console.warn('Envelope effects unavailable',error);
}
[...links,byId('toFarewell')].forEach(l=>l.addEventListener('click',e=>{
  e.preventDefault();
  byId(l.hash.slice(1)).scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
}));
window.addEventListener('scroll',track,{passive:true});
window.addEventListener('resize',track);
if('IntersectionObserver' in window){
  watcher=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting){
        target.classList.remove('waiting');target.classList.add('seen');
        watcher.unobserve(target);
      }
    })
  },{rootMargin:'0px 0px -7% 0px'});
  sections.slice(1).forEach(section=>{section.classList.add('waiting');watcher.observe(section)});
}
all('.dust').forEach(sprinkles);
all('.arch').forEach((a,i)=>a.style.setProperty('--delay',i*.108+'s'));
function updateSong(){
  const playing=!song.paused;
  for(const button of [music,prayerMusic]){
    button.setAttribute('aria-pressed',String(playing));
    button.title=playing?'Pause music':'Play music';
    button.setAttribute('aria-label',button.title);
  }
}
setLevel(.82);
function toggleMusic(){
  quiet=!song.paused;
  if(quiet){stopFade();song.pause()}
  else playTrack(false);
  updateSong();
}
music.addEventListener('click',toggleMusic);
prayerMusic.addEventListener('click',toggleMusic);
song.addEventListener('play',updateSong);song.addEventListener('pause',updateSong);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stopFade();clearTimeout(sceneTimer);
    playingBeforeHide=!song.paused;filmBeforeHide=!offering.paused;
    song.pause();offering.pause();
  }else{
    if(filmBeforeHide&&doc.classList.contains('praying'))offering.play().catch(()=>{});
    if(playingBeforeHide&&!quiet&&!doc.classList.contains('sealed'))playTrack(false);
    playingBeforeHide=filmBeforeHide=false;
  }
});

byId('copy').addEventListener('click', async()=>{
  const address='7th Cloud Club, Bar & Resorts, Indore, Madhya Pradesh 452013';
  try{await navigator.clipboard.writeText(address);notice('Address copied');return}catch{}
  const field=document.createElement('textarea');
  field.value=address;field.style.cssText='position:fixed;left:-9999px;top:0;font-size:16px';
  document.body.append(field);field.select();field.setSelectionRange(0,address.length);
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  field.remove();byId('copy').focus({preventScroll:true});
  if(ok)notice('Address copied');
  else window.prompt('Copy the venue address',address);
});
function countdown(){
  const left=Math.floor((Date.parse('2027-03-04T19:00:00+05:30')-Date.now())/1000);
  const timer=byId('countdown');
  if(left<=0){timer.hidden=true;return}
  const parts=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
  all('.numbers span').forEach((s,i)=>s.textContent=String(parts[i]).padStart(2,'0'));
  timer.hidden=false;
}
countdown();setInterval(countdown,1000);
const plate=byId('plate');
function positionArt(){
  plate.classList.toggle('mithai',active===2);
  if(active===2){
    plate.style.backgroundSize='cover';plate.style.backgroundPosition='center';return;
  }
  const w=plate.clientWidth,h=plate.clientHeight,s=Math.max(w,h)*1.017,n=active+1;
  plate.style.backgroundSize=(s*2)+'px '+(s*3)+'px';
  plate.style.backgroundPosition=((w-s)*.5-(n%2)*s)+'px '+((h-s)*.5-Math.floor(n/2)*s)+'px';
}
function display(index,direction=1){
  active=(index+details.length)%details.length;
  let [title,when,subtitle,description,slug]=details[active];
  byId('when').textContent=when;
  dialog.classList.toggle('phere',active===4);
  byId('ceremony').textContent=title;
  byId('subtitle').textContent=subtitle;
  byId('message').textContent=description;
  byId('counter').textContent=(active+1)+' of '+details.length;
  const a=byId('addDate');
  a.href='calendar/'+slug+'.ics';
  a.download='Paransha-Saksham-'+slug+'.ics';
  dialog.scrollTop=0;byId('book').scrollTop=0;
  positionArt();requestAnimationFrame(positionArt);
  if(!reduced()&&plate.animate){
    plate.animate([{opacity:.5,transform:'scale(1.07)'},{opacity:1,transform:'scale(1)'}],{duration:500,easing:'ease-out'});
    document.querySelector('.words').animate([{opacity:.1,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
}
window.addEventListener('resize',()=>{if(dialog.open)positionArt()});
if('ResizeObserver' in window)new ResizeObserver(()=>{if(dialog.open)positionArt()}).observe(plate);
events.forEach((item,i)=>item.addEventListener('click',()=>{
  previouslyFocused=item;
  doc.classList.add('in-detail');
  if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
  display(i);
}));
function endDetail(){doc.classList.remove('in-detail');previouslyFocused?.focus({preventScroll:true})}
function closeDetail(){
  if(dialog.close)dialog.close();else {dialog.removeAttribute('open');endDetail()}
}
dialog.addEventListener('close',endDetail);
dialog.addEventListener('click',e=>{if(e.target===dialog)closeDetail()});
byId('dismiss').addEventListener('click',closeDetail);
byId('back').addEventListener('click',()=>display(active-1,-1));
byId('forward').addEventListener('click',()=>display(active+1));
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')display(active+1);
  if(e.key==='ArrowLeft')display(active-1,-1);
});
// Single-finger horizontal gestures turn a card. Scrolling and pinch zoom remain native.
let startTouch;
dialog.addEventListener('touchstart',e=>{
  if(e.touches.length!==1 || e.target.closest('button,a')){startTouch=null;return}
  const p=e.touches[0];
  startTouch={x:p.clientX,y:p.clientY,id:p.identifier};
},{passive:true});
dialog.addEventListener('touchcancel',()=>{startTouch=null},{passive:true});
dialog.addEventListener('touchend',e=>{
  const first=startTouch;startTouch=null;
  if(!first||e.touches.length||e.changedTouches.length!==1)return;
  const p=e.changedTouches[0];
  if(p.identifier!==first.id)return;
  const dx=first.x-p.clientX,dy=first.y-p.clientY;
  if(Math.abs(dx)>Math.min(55,dialog.clientWidth*.145)&&Math.abs(dx)>Math.abs(dy)*1.55)
    display(active+Math.sign(dx),Math.sign(dx));
},{passive:true});
})();
