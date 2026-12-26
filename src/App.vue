<script setup>
import {ref, computed, watch, onMounted, onUnmounted, nextTick} from 'vue'
import {profile} from './profile.js'
import {lang,setLang,t,tr} from './i18n.js'
import PreviewArt from './PreviewArt.vue'
import gsap from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import StarField from './StarField.vue'
import PortfolioZoom from './PortfolioZoom.vue'
const nav=[['home','Home'],['about','About'],['work','Portfolio'],['contact','Contact']]
const files=[{id:'projects',label:'Projects'},{id:'certificates',label:'Certificates'}]
const active=ref('home'), stage=ref(2), busy=ref(false), menu=ref(false), folder=ref(''), category=ref('projects'), index=ref(0), atEnd=ref(false), carousel=ref(null), selected=ref(null), dialog=ref(null), portraitAlt=ref(false), portraitHover=ref(false), contactBusy=ref(false)
const gallery=ref(null), galleryProgress=ref(0), hero=ref(null), heroProgress=ref(0), portfolioReveal=ref(null), zoom=ref(null)
const items=computed(()=>profile[category.value]||[])
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const compact=ref(innerWidth<700)
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
const asset=p=>import.meta.env.BASE_URL+p
const stars=Array.from({length:38},(_,i)=>({x:(i*137.508)%100,y:(i*73.617+11)%100,size:i%8===0?4:2,delay:-(i%9)*.8}))
const petals=Array.from({length:18},(_,i)=>({x:(i*37+9)%100,size:8+i%5*3,delay:-(i*2.1)%14,duration:12+i%7}))
watch(lang,()=>nextTick(measure))
let frame, timer, observer, lastFocus, poll, lenis, ticker
const work=ref(null), pinned=ref(false), totalTravel=ref(0), tracks={}, travel={projects:0,certificates:0}
const hold=140, factor=1.05
function scrollTo(y){if(lenis)lenis.scrollTo(y,{duration:1.1});else window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'})}
function topOf(el){return el.getBoundingClientRect().top+scrollY}
function navigate(id){menu.value=false;active.value=id;const el=document.getElementById(id==='work'?'portfolio-reveal':id);if(el)scrollTo(Math.max(0,topOf(el)-(id==='about'||id==='contact'?90:0)))}

function measure(){pinned.value=innerHeight>=480&&!reduced.matches;nextTick(()=>{for(const f of files){const el=tracks[f.id];if(el)travel[f.id]=Math.max(0,el.scrollWidth-el.clientWidth)}totalTravel.value=travel[category.value]*factor+hold;schedule()})}
function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const h=innerHeight;let section='home';for(const [id] of nav){if(document.getElementById(id==='work'?'portfolio-reveal':id)?.getBoundingClientRect().top<=h*.38)section=id}active.value=section;if(hero.value)heroProgress.value=clamp(-hero.value.getBoundingClientRect().top/Math.max(1,hero.value.offsetHeight-h));if(gallery.value){const r=gallery.value.getBoundingClientRect();galleryProgress.value=clamp(-r.top/Math.max(1,r.height-h))}if(portfolioReveal.value){const r=portfolioReveal.value.getBoundingClientRect();if(r.top<h&&r.bottom>0)zoom.value?.draw(reduced.matches?0:clamp(-r.top/Math.max(1,r.height-h)))}if(pinned.value&&work.value){const r=work.value.getBoundingClientRect();const y=clamp(-r.top,0,totalTravel.value);if(r.top<=h*.1&&r.bottom>=h*.5){const id=category.value;const el=tracks[id];if(el){el.scrollLeft=clamp(y/factor,0,travel[id]);trackCarousel(id)}}}})}
const rootStyle=()=>document.documentElement
function pointer(e){if(reduced.matches)return;gsap.to(rootStyle(),{'--mx':((e.clientX/innerWidth-.5)*14)+'px','--my':((e.clientY/innerHeight-.5)*10)+'px',duration:.65,overwrite:'auto',ease:'power2.out'})}
function portraitMove(e){if(e.pointerType==='touch')return;const r=e.currentTarget.getBoundingClientRect();portraitHover.value=true;gsap.to(e.currentTarget,{'--px':(e.clientX-r.left)+'px','--py':(e.clientY-r.top)+'px',duration:.18,overwrite:'auto',ease:'power1.out'})}
function portraitLeave(){portraitHover.value=false;portraitAlt.value=false}
function portraitClick(e){const r=e.currentTarget.getBoundingClientRect();const y=(e.clientY-r.top)/r.height;if(e.detail===0||e.pointerType==='touch'||(y>.37&&y<.75)){portraitAlt.value=!portraitAlt.value}else{portraitMove(e);gsap.fromTo(e.currentTarget,{'--spot':'35px'},{'--spot':'75px',duration:.35,overwrite:true})}}
function resize(){compact.value=innerWidth<700;measure()}
function setCategory(id){const target=work.value?topOf(work.value):0;category.value=id;index.value=0;atEnd.value=false;if(pinned.value){totalTravel.value=travel[id]*factor+hold;nextTick(()=>{const el=tracks[id];if(el)el.scrollLeft=0;lenis?.resize();if(lenis)lenis.scrollTo(target,{immediate:true,force:true});else window.scrollTo(0,target);schedule()});return}nextTick(()=>{tracks[id]?.scrollTo({left:0,behavior:'instant'});trackCarousel(id)})}
function viewCollection(id){if(pinned.value)setCategory(id);else{setCategory(id);scrollTo(topOf(work.value)-90)}}
function slideTo(i){const id=category.value,el=tracks[id];if(!el)return;const cards=Array.from(el.children);const n=clamp(i,0,cards.length-1);const x=clamp(cards[n].offsetLeft,0,travel[id]||el.scrollWidth-el.clientWidth);if(pinned.value){scrollTo(topOf(work.value)+x*factor+1)}else el.scrollTo({left:x,behavior:reduced.matches?'instant':'smooth'})}
function trackCarousel(id=category.value){if(id!==category.value)return;const el=tracks[id];if(!el)return;let nearest=0,best=Infinity;Array.from(el.children).forEach((c,i)=>{const d=Math.abs(c.offsetLeft-el.scrollLeft);if(d<best){nearest=i;best=d}});index.value=nearest;atEnd.value=el.scrollLeft>=el.scrollWidth-el.clientWidth-3}
function safeLink(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?v:''}catch{return ''}}
function openItem(item,kind){lastFocus=document.activeElement;selected.value={...item,category:kind};nextTick(()=>dialog.value?.showModal())}
function closeItem(){dialog.value?.close()}
function afterClose(){selected.value=null;lastFocus?.focus({preventScroll:true})}
const photoPositions=[[-.55,-.36,-9],[.03,-.48,7],[.55,-.33,-5],[-.68,.11,7],[-.20,.13,-6],[.33,.09,8],[.70,.22,-7],[-.45,.53,-6],[.03,.49,5],[.49,.53,-4]]
function photoStyle(i){
 if(reduced.matches)return {}
 const p=galleryProgress.value,[x,y,r]=photoPositions[i%photoPositions.length]
 const direction=x<-.05?-1:x>.05?1:(i%2?1:-1)
 const delay=.015+(i%3)*.035+Math.floor(i/3)*.033
 const entry=smooth((p-delay)/.27)
 const t=smooth((p-.29)/.66), depth=1+1.25*t, scale=.48+1.25*t
 const targetX=50+x*36*depth, Y=50+y*37*depth
 const X=targetX+direction*(1-entry)*72
 const clearance=Math.min(targetX,100-targetX)-(compact.value?14:10)*scale-3, vertical=Math.min(Y,100-Y)-(compact.value?15:18.5)*scale-3
 const opacity=entry*(1-smooth((p-.73)/.27))*smooth(Math.min(clearance,vertical)/8)
 return {'--x':X+'%','--y':Y+'%','--s':scale,'--r':r*(1-.35*t)+'deg','--o':opacity,'--z':i+1}
}
const skillIcons={'HTML':'html','CSS':'css','JavaScript':'javascript','Vue.js':'vue','Figma':'figma','Teamwork':'teamwork'}
const skillSlugs={'draw.io':'diagramsdotnet','Jira':'jira','Python':'python','Flask':'flask','MySQL':'mysql','Postman':'postman','Flutter':'flutter','Dart':'dart','Java':'openjdk','Git':'git'}
const contact=ref({name:'',email:'',message:''})
const contactEndpoint=computed(()=>'https://api.web3forms.com/submit')
const sent=ref(''),contactError=ref(false),chat=ref(null)
async function sendContact(e){if(contactBusy.value)return;contactBusy.value=true;contactError.value=false;try{const r=await fetch(contactEndpoint.value,{method:'POST',headers:{Accept:'application/json'},body:new FormData(e.target),signal:AbortSignal.timeout(30000)});const data=await r.json();if(!r.ok||String(data.success)==='false')throw Error(data.message);sent.value=contact.value.name.trim();contact.value={name:'',email:'',message:''}}catch(err){console.error('Web3Forms:',err.message);contactError.value=true}finally{contactBusy.value=false}}
const guest=ref([]),guestName=ref(''),guestText=ref(''),guestStatus=ref(''),guestBusy=ref(false),guestAvailable=ref(false)
const bubbles=computed(()=>[...guest.value].reverse())
const animals=['🐰','🐱','🐶','🐻','🐼','🐨','🦊','🐹','🐭','🐥','🐣','🐤','🐧','🦉','🦄','🐯','🦁','🐮','🐷','🐸','🐵','🦋','🐝','🐞','🐢','🐳','🐬','🐠','🐙','🦭','🦦','🦔','🦥','🦩','🦢','🌸','🌷','🌻','🌼','🌹','🍀','🍓','🍒','🍑','🍉','🥑','🍰','🧁','🍩','🍪','🍭','🧋','🎀','🧸','🌙','⭐','🌈','☁️']
const hash=s=>[...s.toLowerCase()].reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7)
function when(g){const loc=lang.value==='id'?'id-ID':'en-GB',d=new Date(g.createdAt||g.date+'T00:00:00');const day=d.toLocaleDateString(loc,{day:'numeric',month:'short',year:'numeric'});return g.createdAt?day+' · '+d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'}):day}
watch(()=>guest.value[0]?.id,()=>nextTick(()=>{if(chat.value)chat.value.scrollTop=chat.value.scrollHeight}))
async function refreshGuest(){try{const r=await fetch('/api/guestbook');if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data))throw Error();guest.value=data;guestAvailable.value=true}catch{guestAvailable.value=false}}
async function addGuest(){if(guestBusy.value)return;guestBusy.value=true;guestStatus.value='';try{const r=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:guestName.value.trim(),text:guestText.value.trim()})});if(!r.ok)throw Error();guestName.value='';guestText.value='';await refreshGuest()}catch{guestStatus.value=t('Message not sent. Please try again later.','Pesan belum terkirim. Coba lagi nanti.')}finally{guestBusy.value=false}}
onMounted(()=>{
 document.documentElement.lang=lang.value
 document.documentElement.classList.remove('intro-locked');window.scrollTo({top:0,behavior:'instant'})
 if(!reduced.matches){lenis=new Lenis({lerp:.14,wheelMultiplier:1.15,smoothWheel:true,anchors:false});ticker=t=>lenis.raf(t*1000);gsap.ticker.add(ticker);lenis.on('scroll',schedule)}

 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',resize,{passive:true});window.addEventListener('pointermove',pointer,{passive:true});
 observer=new IntersectionObserver(entries=>entries.forEach(v=>{if(v.isIntersecting){v.target.classList.add('visible');if(!reduced.matches)gsap.fromTo(v.target,{opacity:0,y:20},{opacity:1,y:0,duration:.65,ease:'power2.out',clearProps:'transform'});observer.unobserve(v.target)}}),{threshold:.06});document.querySelectorAll('[data-reveal]').forEach(el=>observer.observe(el));
 measure();schedule();refreshGuest();poll=setInterval(refreshGuest,30000);window.addEventListener('pageshow',resetContact)
})
function resetContact(){contactBusy.value=false}
onUnmounted(()=>{document.documentElement.classList.remove('intro-locked');window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);window.removeEventListener('pageshow',resetContact);observer?.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);clearInterval(poll);if(ticker)gsap.ticker.remove(ticker);lenis?.destroy()})
</script>
<template>
<div class="site" :class="'intro-stage-'+stage">
 <StarField/>
 <Transition><header v-if="stage===2&&(heroProgress>.37||reduced.matches)" class="nav-shell">
  <a class="wordmark" href="#home" @click.prevent="navigate('home')">aini</a>
  <nav :class="{open:menu}" aria-label="Main navigation"><a v-for="[id,label] in nav" :key="id" :href="'#'+id" :class="{active:active===id}" :aria-current="active===id?'location':undefined" @click.prevent="navigate(id)">{{t(label,{Home:'Beranda',About:'Tentang',Portfolio:'Portofolio',Contact:'Kontak'}[label])}}</a></nav>
  <button class="menu-toggle" @click="menu=!menu" :aria-expanded="menu" aria-label="Menu">{{menu?'×':'☰'}}</button>
  <a class="nav-cta" href="#contact" @click.prevent="navigate('contact')">{{t("Let's talk",'Ngobrol yuk')}} <i class="link-mark"></i></a>
 </header></Transition>
 <main>
 <section id="home" ref="hero" class="hero" :style="{'--hero-p':heroProgress,'--wave-p':smooth(heroProgress/.43),'--title-p':smooth((heroProgress-.37)/.30)}">
  <div class="hero-stage">
   <div class="hero-scene" :style="{backgroundImage:'url('+asset('images/fotopertama.webp')+')'}"></div>
   <div class="hero-shade"></div>
   <div class="hero-copy" :class="{shown:stage===2}" :style="{opacity:reduced.matches?1:smooth((heroProgress-.37)/.30)}">
    <h1 :aria-label="t('Welcome to my portfolio','Selamat datang di portofolioku')"><span class="hero-word" style="--word:0">{{t('Welcome','Selamat')}}</span> <span class="hero-word" style="--word:1">{{t('to','datang')}}</span> <span class="hero-word" style="--word:2">{{t('my','di')}}</span><em><span class="hero-word" style="--word:3">{{t('portfolio','portofolioku')}}</span></em></h1>
   </div>
   <div class="hero-person" :style="{backgroundImage:'url('+asset('images/fotoperson.png')+')'}"></div>
   <div class="blooms" aria-hidden="true"><span v-for="i in 5" :key="i" :style="{'--b':i}"><i v-for="n in 5" :key="n" :style="{'--n':n}"></i><b></b></span></div><div class="petals" aria-hidden="true"><i v-for="(p,i) in petals" :key="i" :style="{left:p.x+'%',width:p.size+'px',height:p.size*1.5+'px',animationDelay:p.delay+'s',animationDuration:p.duration+'s'}"></i></div>
   <div class="wave left" :style="{backgroundImage:'url('+asset('images/kanankiri.webp')+')'}"></div><div class="wave right" :style="{backgroundImage:'url('+asset('images/kanankiri.webp')+')'}"></div>
   <div class="hero-fade"></div>
  </div>
 </section>
 <div :inert="stage<2">
 <section id="about" class="section about container">
  <div class="about-title" data-reveal><h2>{{t("Hi, I'm",'Halo, aku')}} <em>{{profile.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}}</em> <span class="lang-switch" role="group" aria-label="Language"><button type="button" :class="{on:lang==='id'}" :aria-pressed="lang==='id'" @click="setLang('id')" aria-label="Bahasa Indonesia"><svg viewBox="0 0 30 20"><path fill="#fff" d="M0 0h30v20H0z"/><path fill="#d8232a" d="M0 0h30v10H0z"/></svg></button><button type="button" :class="{on:lang==='en'}" :aria-pressed="lang==='en'" @click="setLang('en')" aria-label="English"><svg viewBox="0 0 60 40"><path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/></svg></button></span></h2><p class="role">{{tr(profile.role)}}</p><p class="bio">{{tr(profile.bio)}}</p></div>
  <div class="triptych">
   <section class="timeline" data-reveal><h3>{{t('Education','Pendidikan')}}</h3><div class="timeline-list" data-lenis-prevent><article v-for="entry in profile.education" :key="entry.title"><div class="entry-heading"><span v-if="entry.logo" class="org-logo university" :style="{backgroundImage:'url('+asset(entry.logo)+')'}" role="img" aria-label="President University logo"></span><div><time>{{tr(entry.time)}}</time><h4>{{entry.title}}</h4></div></div><strong>{{tr(entry.subtitle)}}</strong><p>{{tr(entry.description)}}</p></article></div></section>
   <figure class="portrait" data-reveal><button class="portrait-stage" :class="{alternate:portraitAlt,hovering:portraitHover}" @pointermove="portraitMove" @pointerleave="portraitLeave" @click="portraitClick" aria-label="Reveal alternate photo"><span class="portrait-layer primary"><img class="portrait-primary" :src="asset(profile.photo)" alt="Aini in university blazer"></span><span class="portrait-layer secondary"><img class="portrait-secondary" :src="asset(profile.photoBack)" alt="Aini in university blazer, alternate pose"></span></button><figcaption>{{profile.name}} <span>· {{profile.city}}</span></figcaption></figure>
   <section class="timeline" data-reveal><h3>{{t('Experience','Pengalaman')}}</h3><div class="timeline-list" data-lenis-prevent><article v-for="entry in profile.experience" :key="entry.title"><div class="entry-heading"><span v-if="entry.logo" class="org-logo puma" :style="{backgroundImage:'url('+asset(entry.logo)+')'}" role="img" aria-label="PUMA IS logo"></span><div><time>{{tr(entry.time)}}</time><h4>{{entry.title}}</h4></div></div><strong>{{tr(entry.subtitle)}}</strong><p>{{tr(entry.description)}}</p></article></div></section>
  </div>
  <div class="profile-bottom" data-reveal><ul class="interests"><li v-for="interest in profile.interest" :key="interest">{{tr(interest)}}</li></ul><div class="actions"><a class="solid" href="#work" @click.prevent="navigate('work')">{{t('View projects','Lihat proyek')}} <i class="link-mark"></i></a><a v-if="profile.cv" class="outline" :href="asset(profile.cv)" target="_blank" rel="noopener">{{t('View CV','Lihat CV')}} <i class="link-mark"></i></a></div></div>
  <section class="skills" data-reveal><h3>{{t('Skills & tools','Keahlian & alat')}}</h3><div class="skill-window"><div class="skill-belt"><div class="skill-group" v-for="g in 2" :key="g" :aria-hidden="g===2?'true':undefined"><div v-for="s in profile.skills" :key="s" class="skill-token" :title="s" :aria-label="s"><img v-if="skillIcons[s]" :src="asset('images/skills/'+skillIcons[s]+'.svg')" alt=""><img v-else-if="skillSlugs[s]" :src="asset('images/skills/'+skillSlugs[s]+'.svg')" alt="" @error="e=>e.target.style.display='none'"><span class="skill-label">{{s}}</span></div></div></div></div></section>
  <section class="archive" data-reveal><h3>{{t('My','Arsip')}} <em>{{t('archive','ku')}}</em></h3><div class="folders"><div v-for="file in files" :key="file.id" class="folder-unit" :class="{expanded:folder===file.id}"><button class="folder" @click="folder===file.id?viewCollection(file.id):folder=file.id" :aria-expanded="folder===file.id" :aria-label="'Open '+file.label"><span class="folder-back"></span><span class="papers"><span v-for="(item,i) in profile[file.id].slice(0,3)" :key="item.name" :style="{'--i':i}"><PreviewArt :item="item" :category="file.id"/></span></span><span class="folder-front"><b>{{t(file.label,file.id==='projects'?'Proyek':'Sertifikat')}}</b><small>{{profile[file.id].length}} {{t('items','item')}}</small></span></button></div></div></section>
 </section>
 <section id="portfolio-reveal" ref="portfolioReveal" class="portfolio-reveal" aria-hidden="true"><div class="portfolio-stage"><PortfolioZoom ref="zoom"/></div></section>
 <section id="work" ref="work" class="section work container" :class="{pinned}" :style="pinned?{height:'calc(100svh + '+totalTravel+'px)'}:{}">
  <div class="work-stage"><div class="work-head"><div class="tabs" role="tablist" aria-label="Portfolio category"><button v-for="f in files" :key="f.id" role="tab" :aria-selected="category===f.id" :class="{selected:category===f.id}" @click="setCategory(f.id)">{{t(f.label,f.id==='projects'?'Proyek':'Sertifikat')}} <small>{{profile[f.id].length}}</small></button></div></div>
  <div class="carousel-wrap"><button class="side-control previous" @click="slideTo(index-1)" :disabled="index===0" aria-label="Previous"><span class="chevron-trail" aria-hidden="true"><i v-for="n in 5" :key="n"></i></span></button><div class="tracks"><div v-for="f in files" :key="f.id" class="carousel" :class="{inactive:category!==f.id}" :ref="el=>{tracks[f.id]=el}" @scroll.passive="trackCarousel(f.id)" :tabindex="category===f.id?0:-1" :inert="category!==f.id" @keydown.left.prevent="slideTo(index-1)" @keydown.right.prevent="slideTo(index+1)" :aria-label="f.label"><article class="card" v-for="item in profile[f.id]" :key="item.id||item.name"><button class="card-image" @click="openItem(item,f.id)" :aria-label="'View '+item.name"><PreviewArt :item="item" :category="f.id"/></button><div class="card-body"><p class="card-meta">{{tr(item.type)||item.issuer}} <span v-if="item.year">· {{item.year}}</span></p><h3>{{item.name}}</h3><p>{{tr(item.description)}}</p><p v-if="item.detail" class="contribution">{{tr(item.detail)}}</p><ul v-if="item.tools" class="tool-tags"><li v-for="t in item.tools" :key="t">{{t}}</li></ul><div class="card-actions"><button class="outline" @click="openItem(item,f.id)">{{f.id==='projects'?t('View project','Lihat proyek'):t('View certificate','Lihat sertifikat')}} <i class="link-mark"></i></button></div></div></article></div></div><button class="side-control next" @click="slideTo(index+1)" :disabled="atEnd||index>=items.length-1" aria-label="Next"><span class="chevron-trail" aria-hidden="true"><i v-for="n in 5" :key="n"></i></span></button></div><div class="carousel-count">{{index+1}} / {{items.length}}</div></div>
 </section>
 <section id="events" ref="gallery" class="moments" :style="{'--heading-o':reduced.matches?1:1-smooth((galleryProgress-.72)/.23)}"><div class="moments-stage"><h2>{{t('Moments','Momen')}} <em>{{t('in between','di sela waktu')}}</em></h2><div class="gallery-world"><figure v-for="(event,i) in profile.events" :key="event.image" :style="photoStyle(i)"><img :src="asset(event.image)" :alt="'Moment '+(i+1)"></figure></div></div></section>
 <section id="contact" class="section contact container">
  <div class="contact-grid"><div data-reveal><h2>{{t("Let's",'Ngobrol')}} <em>{{t('talk','yuk')}}</em></h2><p class="lead">{{t('Have an idea, want to discuss something, or just say hi? I would love to hear from you.','Punya ide, ingin berdiskusi, atau sekadar menyapa? Aku senang mendengarnya.')}}</p><div class="socials"><a v-if="safeLink(profile.instagram)" :href="profile.instagram" target="_blank" rel="noopener"><img :src="asset('images/skills/instagram.svg')" alt=""> Instagram <i class="link-mark"></i></a><a v-if="safeLink(profile.linkedin)" :href="profile.linkedin" target="_blank" rel="noopener"><img :src="asset('images/skills/linkedin.svg')" alt=""> LinkedIn <i class="link-mark"></i></a><a v-if="safeLink(profile.github)" :href="profile.github" target="_blank" rel="noopener"><img :src="asset('images/skills/github.svg')" alt=""> GitHub <i class="link-mark"></i></a><a v-if="profile.email" :href="'mailto:'+profile.email"><span class="mail-symbol" aria-hidden="true">✉</span> Email <i class="link-mark"></i></a></div></div>
  <div class="contact-side"><form v-show="!sent" class="contact-form" @submit.prevent="sendContact"><input type="hidden" name="access_key" value="9025877b-766e-43b2-a1f1-1f4efe9e06ce"><input type="hidden" name="subject" value="New message from Aini's portfolio"><input type="checkbox" name="botcheck" class="honey" tabindex="-1" autocomplete="off"><label>{{t('Name','Nama')}}<input name="name" v-model="contact.name" required :placeholder="t('Your name','Nama kamu')" maxlength="80"></label><label>Email<input name="email" type="email" v-model="contact.email" required :placeholder="t('name@email.com','nama@email.com')"></label><label>{{t('Message','Pesan')}}<textarea name="message" v-model="contact.message" required rows="5" maxlength="1500" :placeholder="t('Write your message here...','Tulis pesanmu di sini...')"></textarea></label><p class="privacy-note">{{t('Your message is sent to Aini\'s email via Web3Forms.','Pesan dikirim ke email Aini melalui Web3Forms.')}}</p><p v-if="contactError" class="send-error" role="alert">{{t('Message not sent. Please try again in a moment.','Pesan belum terkirim. Coba lagi sebentar lagi.')}}</p><button class="solid" type="submit" :disabled="contactBusy">{{contactBusy?t('Sending…','Mengirim…'):t('Send message','Kirim pesan')}}<i class="link-mark"></i></button></form><Transition name="pop"><div v-if="sent" class="sent-card" role="status"><span class="sent-flower f1" aria-hidden="true">✿</span><span class="sent-flower f2" aria-hidden="true">✿</span><span class="sent-flower f3" aria-hidden="true">✿</span><span class="sent-icon" aria-hidden="true">✉</span><h3>{{t('Thank you','Makasih')}}, {{sent}}!</h3><p>{{t('Your message has landed in my inbox. I will get back to you soon.','Pesanmu sudah mendarat di emailku. Nanti aku balas, ya.')}}</p><button type="button" class="outline" @click="sent=''">{{t('Send another message','Kirim pesan lagi')}}</button></div></Transition></div></div>
  <section class="guestbook"><h3>{{t('Guestbook','Buku tamu')}} <span>({{guest.length}})</span></h3><p>{{t('Other visitors can see these messages.','Pesan ini dapat dilihat oleh pengunjung lain.')}}</p><form @submit.prevent="addGuest"><input v-model="guestName" required maxlength="40" :placeholder="t('Name','Nama')" :aria-label="t('Name','Nama')"><input v-model="guestText" required maxlength="180" :placeholder="t('Message','Pesan')" :aria-label="t('Message','Pesan')"><button class="solid" :disabled="guestBusy||!guestAvailable">{{t('Post comment','Kirim komentar')}}</button></form><p v-if="!guestAvailable" class="guest-empty">{{t('Public comments are not connected to the server yet.','Komentar publik belum terhubung ke server.')}}</p><p v-else-if="!guest.length" class="guest-empty">{{t('No comments yet. Be the first!','Belum ada komentar. Jadilah yang pertama!')}}</p><p v-if="guestStatus" role="status">{{guestStatus}}</p><div v-if="guest.length" ref="chat" class="chat" data-lenis-prevent><article v-for="(g,i) in bubbles" :key="g.id" class="bubble-row" :class="['tone'+(hash(g.name)%5),{right:i%2===1}]"><span class="avatar" aria-hidden="true">{{animals[hash(g.name)%animals.length]}}</span><div class="bubble"><b>{{g.name}}</b><p>{{g.text}}</p><time>{{when(g)}}</time></div></article></div></section>
 </section>
 <footer class="footer"><div class="container"><span>{{t('Until','Sampai')}} <em>{{t('next time','jumpa lagi')}}</em></span><p>© {{new Date().getFullYear()}} Aini</p></div></footer>
 </div>
 </main>
 <dialog ref="dialog" class="image-dialog" data-lenis-prevent @close="afterClose" @click.self="closeItem" aria-labelledby="dialog-title"><div v-if="selected" class="dialog-content"><div class="dialog-head"><h2 id="dialog-title">{{selected.name}}</h2><button class="close" @click="closeItem" aria-label="Close">×</button></div><img v-if="selected.image" :src="asset(selected.image)" :alt="selected.name"><p>{{tr(selected.detail||selected.description)}}</p><div class="actions"><a v-if="selected.image" class="outline" :href="asset(selected.image)" target="_blank" rel="noopener">{{t('Open full image','Buka gambar penuh')}} <i class="link-mark"></i></a><a v-if="safeLink(selected.url)" :href="selected.url" class="solid" target="_blank" rel="noopener">{{selected.category==='certificates'?t('View credential','Lihat kredensial'):selected.id==='racikrasa'?t('Download APK','Unduh APK'):t('Visit project','Kunjungi proyek')}} <i class="link-mark"></i></a></div></div></dialog>
</div>
</template>