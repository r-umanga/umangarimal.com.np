import {portfolio,projects,contact} from './content.js?v=cosmic2026x';

const CONSTRUCTION_CONE_SVG=`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 36H30L26.2 12H21.8L18 36Z" stroke="#f8d754" stroke-width="2" stroke-linejoin="round"/><path d="M20.4 21H27.6M19.2 28.5H28.8" stroke="#f8d754" stroke-width="2" stroke-linecap="round"/><path d="M11 36H37" stroke="#f7f6ef" stroke-width="2.2" stroke-linecap="round"/></svg>`;

export function initPersonal(){
 const $=s=>document.querySelector(s);
 const list=$('.project-list');
 if(list){
  list.replaceChildren();
  for(const [projectIndex,project] of projects.entries()){
   if(!project.description&&!project.url)continue;
   const card=document.createElement('article');
   card.className=`project-card reveal${project.underConstruction?' project-card--wip':''}`;

   // Top browser preview mockup showing the project's live homepage
   const previewWrap=document.createElement(project.url?'a':'div');
   previewWrap.className='project-preview';
   if(project.url){
    previewWrap.href=project.url;
    previewWrap.setAttribute('aria-label',`${project.title} — ${project.linkLabel}`);
    if(!project.url.startsWith('#')){previewWrap.target='_blank';previewWrap.rel='noopener noreferrer';}
   }

   const chrome=document.createElement('div');
   chrome.className='project-browser-bar';
   const barRight=project.underConstruction
    ?`<span class="browser-status-badge"><i aria-hidden="true"></i>UNDER CONSTRUCTION</span>`
    :`<span class="browser-open" aria-hidden="true">↗</span>`;
   chrome.innerHTML=`<span class="browser-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="browser-domain">${project.domain||''}</span>${barRight}`;

   const viewport=document.createElement('div');
   viewport.className=`project-viewport${project.underConstruction?' has-construction-overlay':''}`;
   if(project.previewBg)viewport.style.background=project.previewBg;
   if(project.preview){
    const img=new Image();
    img.src=project.preview;
    img.alt=`${project.title} homepage preview`;
    img.loading='lazy';
    img.decoding='async';
    img.addEventListener('error',()=>{
     img.remove();
     viewport.classList.add('is-fallback');
     const fb=document.createElement('div');
     fb.className='project-viewport-fallback';
     fb.innerHTML=`<span class="meta">${project.domain||project.label}</span><strong>${project.title}</strong><small>${project.built||project.description}</small>`;
     viewport.append(fb);
    });
    viewport.append(img);
   }
   if(project.underConstruction){
    const overlay=document.createElement('div');
    overlay.className='construction-overlay';
    overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML=`
     <div class="construction-tape construction-tape--top"></div>
     <div class="construction-banner">
      <span class="construction-mini-icon">${CONSTRUCTION_CONE_SVG}</span>
      <span class="construction-pill">UNDER CONSTRUCTION</span>
      <span class="construction-progress"><i></i></span>
     </div>
     <div class="construction-tape construction-tape--bottom"></div>`;
    viewport.append(overlay);
   }
   previewWrap.append(chrome,viewport);

   const body=document.createElement('div');
   body.className='project-card-body';

   const topMeta=document.createElement('div');
   topMeta.className='project-card-meta';
   const num=document.createElement('span');
   num.className='project-number';
   num.textContent=String(projectIndex+1).padStart(2,'0');
   const label=document.createElement('span');
   label.className='meta';
   label.textContent=project.label;
   topMeta.append(num,label);

   const title=document.createElement('h3');
   title.textContent=project.title;

   const intro=document.createElement('p');
   intro.className='project-intro';
   intro.textContent=project.description;

   body.append(topMeta,title,intro);

   if(project.tools?.length){
    const tags=document.createElement('div');
    tags.className='project-tools';
    for(const t of project.tools){
     const chip=document.createElement('span');
     chip.textContent=t;
     tags.append(chip);
    }
    body.append(tags);
   }

   if(project.url){
    const link=document.createElement('a');
    link.href=project.url;
    link.className='project-visit-link';
    link.innerHTML=`<span>${project.linkLabel}</span><span aria-hidden="true">${project.url.startsWith('#')?'↑':'↗'}</span>`;
    if(!project.url.startsWith('#')){link.target='_blank';link.rel='noopener noreferrer';}
    body.append(link);
   }

   card.append(previewWrap,body);
   list.append(card);
  }

  // 4th slot: Under Construction visual card for 2x2 grid
  const upcoming=document.createElement('article');
  upcoming.className='project-card project-card--upcoming reveal';
  upcoming.innerHTML=`
   <div class="project-preview">
    <div class="project-browser-bar">
     <span class="browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
     <span class="browser-domain">under-construction.dev</span>
     <span class="browser-status-badge"><i aria-hidden="true"></i>BUILDING</span>
    </div>
    <div class="project-viewport project-viewport--construction">
     <div class="construction-tape construction-tape--top" aria-hidden="true"></div>
     <div class="construction-center">
      <div class="construction-icon" aria-hidden="true">${CONSTRUCTION_CONE_SVG}</div>
      <span class="construction-pill">UNDER CONSTRUCTION</span>
      <div class="construction-progress" aria-hidden="true"><i></i></div>
      <small>NEXT WEB BUILD · STAY TUNED</small>
     </div>
     <div class="construction-tape construction-tape--bottom" aria-hidden="true"></div>
    </div>
   </div>
   <div class="project-card-body">
    <div class="project-card-meta">
     <span class="project-number">04</span>
     <span class="meta">IN DEVELOPMENT</span>
    </div>
    <h3>Under construction.</h3>
    <p class="project-intro">Currently sketching, coding, and refining my next web project — launching in this slot soon.</p>
    <div class="project-tools"><span>Design</span><span>Development</span><span>Coming Soon</span></div>
   </div>`;
  list.append(upcoming);
 }

 const portrait=$('.portrait-column'),slot=$('#portrait-slot');
 if(portrait&&slot){
  if(portfolio.portrait){
   let img=slot.querySelector('img');
   if(!img){img=new Image();img.loading='lazy';img.decoding='async';img.src=portfolio.portrait;img.alt=portfolio.portraitAlt||'Umanga Rimal';slot.append(img);}
   img.addEventListener('load',()=>{portrait.hidden=false;$('.about-layout')?.classList.remove('without-portrait');});
   img.addEventListener('error',()=>{portrait.hidden=true;$('.about-layout')?.classList.add('without-portrait');});
   if(img.complete&&img.naturalWidth){portrait.hidden=false;$('.about-layout')?.classList.remove('without-portrait');}
  }else{portrait.hidden=true;$('.about-layout')?.classList.add('without-portrait');}
 }

 const videos=portfolio.videos||[],videoSection=$('#motion');
 if(videoSection){
  if(!videos.length){videoSection.hidden=true;}else{
   const modal=$('#video-modal');
   if(modal){
    const video=modal.querySelector('video');
    const modalTitle=$('#video-title');
    const modalDesc=$('#video-description')||modal.querySelector('p');
    const openVideo=(item)=>{
     if(!item||!video)return;
     if(modalTitle)modalTitle.textContent=item.title||'';
     if(modalDesc)modalDesc.textContent=item.description||'';
     modal.dataset.aspect=item.aspect||'landscape';
     video.poster=item.poster||'';
     video.src=item.src;
     video.currentTime=0;
     if(!modal.open)modal.showModal();
     document.body.classList.add('modal-open');
     const p=video.play();
     if(p&&typeof p.catch==='function')p.catch(()=>{});
    };
    const cleanup=()=>{
     if(video){video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load();}
     document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));
    };
    const close=()=>{
     cleanup();
     if(modal.open)modal.close();
     document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));
    };
    document.querySelectorAll('[data-play-video]').forEach(btn=>{
     btn.addEventListener('click',()=>{
      const id=btn.getAttribute('data-play-video');
      const item=videos.find(v=>v.id===id)||videos[0];
      openVideo(item);
     });
    });
    const legacyBtn=$('#play-reel')||$('#open-reel');
    if(legacyBtn&&!legacyBtn.hasAttribute('data-play-video')){
     legacyBtn.addEventListener('click',()=>openVideo(videos[0]));
    }
    modal.querySelector('.video-modal-header button, button')?.addEventListener('click',close);
    modal.addEventListener('close',cleanup);
    modal.addEventListener('click',e=>{if(e.target===modal)close();});
   }
  }
 }

 if(contact)initSocialLinks(contact);

 // Contact form message maker
 const form=$('#message-form');
 if(form){
  const text=$('#message-text'),result=$('#message-result'),status=$('#message-instructions'),copy=$('#message-copy');
  form.addEventListener('submit',e=>{
   e.preventDefault();
   const data=new FormData(form),name=data.get('name')?.toString().trim()||'',visitorEmail=data.get('email')?.toString().trim()||'',visitorMessage=data.get('message')?.toString().trim()||'';
   const targetEmail=contact?.email||'contact@umangarimal.com.np';
   const subject=`Portfolio Message from ${name}`;
   const compiled=`Hi Umanga,\n\n${visitorMessage}\n\n—\nFrom: ${name} (${visitorEmail})`;
   text.value=compiled;
   result.hidden=false;
   if(status)status.textContent='Your message is prepared below. You can copy it or send it directly.';
   const sendBtn=$('#message-send');
   if(sendBtn){
    sendBtn.onclick=()=>{
     window.location.href=`mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compiled)}`;
    };
   }
  });
  if(copy){
   copy.addEventListener('click',async()=>{
    try{
     await navigator.clipboard.writeText(text.value);
     copy.textContent='Copied!';
     setTimeout(()=>{copy.textContent='Copy message';},2000);
    }catch{
     text.select();
    }
   });
  }
  $('#message-edit')?.addEventListener('click',()=>{
   result.hidden=true;
   form.elements.namedItem('message')?.focus();
  });
  const submitBtn=form.querySelector('button[type=submit]');
  if(submitBtn)submitBtn.disabled=false;
 }
}

function initSocialLinks(contact){
 const paths={
  email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none"/>',
  linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m4 0v-7m0 3c0-4 6-4 6 0v4"/><circle cx="7" cy="7" r=".7" fill="currentColor"/>',
  github:'<path d="M9 19c-4 1-4-2-5-2m10 5v-4c0-1-.3-1.7-1-2 3-.3 6-1.4 6-6 0-1.3-.5-2.3-1.2-3.2.1-.3.5-1.6-.1-3.2 0 0-1-.3-3.3 1.2a11 11 0 0 0-6 0C6.1 3.3 5.1 3.6 5.1 3.6c-.6 1.6-.2 2.9-.1 3.2C4.3 7.7 3.8 8.7 3.8 10c0 4.6 3 5.7 6 6-.7.3-1 1-1 2v4"/>'
 };
 const target=document.querySelector('.contact-links');
 if(!target)return;
 const existingNav=target.querySelector('.social-links');
 if(existingNav)return;
 const nav=document.createElement('nav');nav.className='social-links';nav.setAttribute('aria-label','Social profiles and email');
 for(const [key,label]of [['email','Email'],['instagram','Instagram'],['linkedin','LinkedIn'],['github','GitHub']]){
  if(!contact[key])continue;
  const a=document.createElement('a');
  a.href=key==='email'?'mailto:'+contact[key]:contact[key];
  a.setAttribute('aria-label',key==='email'?'Email Umanga':`Umanga on ${label}`);
  if(key!=='email'){a.target='_blank';a.rel='noopener noreferrer';}
  a.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg><span>${label}</span>`;
  nav.append(a);
 }
 target.append(nav);
}

// -------------------------------------------------------------
// Script Cycling for Hero Title
// -------------------------------------------------------------
export function initScriptCycling(){
 const h1=document.getElementById('hero-title');
 const firstEl=document.getElementById('hero-name-first');
 const lastEl=document.getElementById('hero-name-last');
 if(!firstEl||!lastEl)return;

 const variants=[
  {first:'Umanga',last:'Rimal.',nonLatin:false,dir:'ltr'},
  {first:'उमंग',last:'रिमाल.',nonLatin:true,dir:'ltr'},
  {first:'ウマンガ',last:'リマル.',nonLatin:true,dir:'ltr'},
  {first:'Уманга',last:'Римал.',nonLatin:false,dir:'ltr'},
  {first:'উমঙ্গ',last:'রিমাল.',nonLatin:true,dir:'ltr'},
  {first:'உமங்கா',last:'ரிமால்.',nonLatin:true,dir:'ltr'},
  {first:'أومانغا',last:'ريمال.',nonLatin:true,dir:'rtl'}
 ];

 let idx=0;
 setInterval(()=>{
  firstEl.classList.add('script-fade');
  lastEl.classList.add('script-fade');
  setTimeout(()=>{
   idx=(idx+1)%variants.length;
   const v=variants[idx];
   firstEl.textContent=v.first;
   lastEl.textContent=v.last;
   if(h1){
    h1.classList.toggle('is-nonlatin',!!v.nonLatin);
    h1.setAttribute('dir',v.dir);
   }
   firstEl.classList.remove('script-fade');
   lastEl.classList.remove('script-fade');
  },280);
 },2600);
}

// -------------------------------------------------------------
// 3-Step "Work With Me" Modal
// -------------------------------------------------------------
export function initBookingModal(){
 const modal=document.getElementById('booking-modal');
 if(!modal)return;

 const cursor=document.querySelector('.custom-cursor');
 const closeBtn=modal.querySelector('[data-booking-close]');

 // Step Panels & Indicators
 const panel1=document.getElementById('booking-panel-1');
 const panel2=document.getElementById('booking-panel-2');
 const panel3=document.getElementById('booking-panel-3');
 const dots=modal.querySelectorAll('.booking-step-dot');

 // Step 1 Elements
 const serviceCards=modal.querySelectorAll('.booking-service-card');
 const subcatsWrapper=document.getElementById('booking-subcats-wrapper');
 const btnStep1Continue=document.getElementById('btn-step1-continue');

 // Step 2 Elements
 const step2Title=document.getElementById('step2-selected-services-title');
 const inputName=document.getElementById('booking-name');
 const inputTimeline=document.getElementById('booking-timeline-input');
 const selectBudget=document.getElementById('booking-budget-select');
 const webDetailsSection=document.getElementById('booking-web-details');
 const inputDetails=document.getElementById('booking-details-textarea');
 const inputEmail=document.getElementById('booking-email-input');
 const btnStep2Back=document.getElementById('btn-step2-back');
 const btnStep2Review=document.getElementById('btn-step2-review');

 // Step 3 Elements
 const previewBox=document.getElementById('booking-preview-box');
 const btnWhatsappGo=document.getElementById('btn-booking-whatsapp-go');
 const btnCopyMessage=document.getElementById('btn-booking-copy');
 const btnStep3Back=document.getElementById('btn-step3-back');

 // State
 const state={
  services:new Set(),      // Set of service IDs ('photo-video', 'video-edit', etc.)
  subcategories:new Set(), // Set of specific chips
  name:'',
  timeline:'',
  budget:'',
  web:{
   domain:'',
   hosting:'',
   cms:'',
   maintenance:''
  },
  details:'',
  email:''
 };

 const SERVICE_LABELS={
  'photo-video':'Photography & Videography',
  'video-edit':'Video Editing',
  'graphic-design':'Graphic Design',
  'web-dev':'Web Development'
 };

 function setStep(stepNum){
  panel1.classList.toggle('active',stepNum===1);
  panel2.classList.toggle('active',stepNum===2);
  panel3.classList.toggle('active',stepNum===3);

  dots.forEach((dot,i)=>{
   const num=i+1;
   dot.classList.toggle('active',num===stepNum);
   dot.classList.toggle('done',num<stepNum);
  });

  const card=modal.querySelector('.booking-dialog-card');
  if(card)card.scrollTop=0;

  if(stepNum===2){
   // Update Step 2 title and web details visibility
   const names=[...state.services].map(id=>SERVICE_LABELS[id]||id).join(' & ');
   if(step2Title)step2Title.textContent=names||'Tell me about the project';
   if(webDetailsSection){
    webDetailsSection.style.display=state.services.has('web-dev')?'block':'none';
   }
   inputName?.focus({preventScroll:true});
  }else if(stepNum===3){
   renderMessagePreview();
  }
 }

 function syncBookingServices(){
  serviceCards.forEach(c=>{
   c.classList.toggle('selected',state.services.has(c.dataset.service));
  });
  let anyVisible=false;
  ['photo-video','video-edit','graphic-design','web-dev'].forEach(id=>{
   const g=document.getElementById(`subcat-group-${id}`);
   if(g){
    const show=state.services.has(id);
    g.style.display=show?'block':'none';
    if(show)anyVisible=true;
   }
  });
  if(subcatsWrapper){
   subcatsWrapper.classList.toggle('visible',anyVisible);
  }
  if(btnStep1Continue){
   btnStep1Continue.disabled=(state.services.size===0);
  }
 }

 // Service selection in Step 1
 serviceCards.forEach(card=>{
  card.addEventListener('click',()=>{
   const svcId=card.dataset.service;
   const group=document.getElementById(`subcat-group-${svcId}`);
   if(state.services.has(svcId)){
    state.services.delete(svcId);
   }else{
    state.services.add(svcId);
    if(group&&subcatsWrapper)subcatsWrapper.append(group);
   }
   syncBookingServices();
  });
 });

 // Subcategory chips in Step 1
 modal.querySelectorAll('.booking-chip-grid .chip-btn').forEach(chip=>{
  chip.addEventListener('click',()=>{
   const text=chip.dataset.sub||chip.textContent.trim();
   if(state.subcategories.has(text)){
    state.subcategories.delete(text);
    chip.classList.remove('selected');
    chip.classList.remove('active');
   }else{
    state.subcategories.add(text);
    chip.classList.add('selected');
    chip.classList.add('active');
   }
  });
 });

 // Step 1 Continue
 btnStep1Continue?.addEventListener('click',()=>{
  if(state.services.size>0)setStep(2);
 });

 // Step 2 Back
 btnStep2Back?.addEventListener('click',()=>{
  setStep(1);
 });

 // Step 2 Review
 btnStep2Review?.addEventListener('click',()=>{
  const name=inputName?.value.trim();
  const details=inputDetails?.value.trim();

  if(!name){
   alert('Please enter your name or company.');
   inputName?.focus();
   return;
  }
  if(!details){
   alert('Please provide some project details.');
   inputDetails?.focus();
   return;
  }

  state.name=name;
  state.timeline=inputTimeline?.value.trim()||'Flexible / Not specified';
  state.budget=selectBudget?.value||'Not specified';
  state.details=details;
  state.email=inputEmail?.value.trim()||'';

  if(state.services.has('web-dev')){
   state.web.domain=document.getElementById('web-opt-domain')?.value||'Not specified';
   state.web.hosting=document.getElementById('web-opt-hosting')?.value||'Not specified';
   state.web.cms=document.getElementById('web-opt-cms')?.value||'Not specified';
   state.web.maintenance=document.getElementById('web-opt-maintenance')?.value||'Not specified';
  }

  setStep(3);
 });

 // Step 3 Back
 btnStep3Back?.addEventListener('click',()=>{
  setStep(2);
 });

 function compileMessage(){
  const serviceList=[...state.services].map(id=>SERVICE_LABELS[id]||id).join(', ');
  const subList=[...state.subcategories].join(', ');

  let msg=`Hi Umanga! I'd like to work with you.\n\n`;
  msg+=`Name: ${state.name}\n`;
  msg+=`Service: ${serviceList}\n`;
  if(subList){
   msg+=`Specifics: ${subList}\n`;
  }
  if(state.timeline&&state.timeline!=='Flexible / Not specified'){
   msg+=`Timeline: ${state.timeline}\n`;
  }
  if(state.budget&&state.budget!=='Not specified'){
   msg+=`Budget: ${state.budget}\n`;
  }

  if(state.services.has('web-dev')){
   msg+=`Domain: ${state.web.domain}\n`;
   msg+=`Hosting: ${state.web.hosting}\n`;
   msg+=`CMS / Admin: ${state.web.cms}\n`;
   msg+=`Maintenance: ${state.web.maintenance}\n`;
  }

  msg+=`\nHere's a little about the project:\n${state.details}\n`;
  if(state.email){
   msg+=`\nContact Email: ${state.email}\n`;
  }
  msg+=`\nI'd like to discuss the requirements, pricing, timeline, and process with you.`;
  return msg;
 }

 function renderMessagePreview(){
  const msg=compileMessage();
  if(previewBox)previewBox.textContent=msg;
  const whatsappUrl=`https://wa.me/9779712065867?text=${encodeURIComponent(msg)}`;
  if(btnWhatsappGo)btnWhatsappGo.href=whatsappUrl;
 }

 // Copy button in Step 3
 btnCopyMessage?.addEventListener('click',async()=>{
  const msg=compileMessage();
  try{
   await navigator.clipboard.writeText(msg);
   btnCopyMessage.textContent='Copied!';
   setTimeout(()=>{btnCopyMessage.textContent='Copy the message';},2200);
  }catch{
   alert('Copied to clipboard!');
  }
 });

 // Open / Close Modal
 function openModal(preselectServices=[]){
  if(Array.isArray(preselectServices)&&preselectServices.length){
   state.services.clear();
   for(const svcId of preselectServices){
    if(SERVICE_LABELS[svcId]){
     state.services.add(svcId);
     const g=document.getElementById(`subcat-group-${svcId}`);
     if(g&&subcatsWrapper)subcatsWrapper.append(g);
    }
   }
   syncBookingServices();
  }
  setStep(1);
  if(cursor)modal.append(cursor);
  modal.showModal();
  document.body.classList.add('modal-open');
 }

 function closeModal(){
  modal.close();
  document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));
  if(cursor)document.body.append(cursor);
 }

 closeBtn?.addEventListener('click',closeModal);
 modal.addEventListener('click',e=>{
  if(e.target===modal)closeModal();
 });
 modal.addEventListener('close',()=>{
  document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));
  if(cursor)document.body.append(cursor);
 });

 // Attach to all buttons requesting booking (supports optional data-booking-service="photo-video,video-edit")
 document.querySelectorAll('[data-open-booking-modal]').forEach(btn=>{
  btn.addEventListener('click',()=>{
   const raw=btn.dataset.bookingService||'';
   const list=raw.split(',').map(s=>s.trim()).filter(Boolean);
   openModal(list);
  });
 });
}

export function initSiteNavigation(){
 // Mobile Drawer
 const toggleBtn=document.querySelector('[data-mobile-menu-toggle]');
 const drawer=document.getElementById('mobile-nav-drawer');
 const closeDrawerBtn=drawer?.querySelector('[data-mobile-menu-close]');

 function setDrawerOpen(open){
  if(!drawer||!toggleBtn)return;
  drawer.hidden=!open;
  drawer.classList.toggle('is-open',open);
  toggleBtn.setAttribute('aria-expanded',String(open));
  document.body.classList.toggle('drawer-open',open);
 }

 toggleBtn?.addEventListener('click',()=>{
  const isOpen=toggleBtn.getAttribute('aria-expanded')==='true';
  setDrawerOpen(!isOpen);
 });
 closeDrawerBtn?.addEventListener('click',()=>setDrawerOpen(false));
 drawer?.addEventListener('click',e=>{
  if(e.target===drawer||e.target.closest('a, [data-open-booking-modal]')){
   setDrawerOpen(false);
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&drawer&&!drawer.hidden)setDrawerOpen(false);
 });

 // Desktop section scroll-spy (only on homepage hash links)
 const navLinks=[...document.querySelectorAll('header nav a[href^="#"]')];
 if(navLinks.length&&'IntersectionObserver' in window){
  const sections=navLinks
   .map(link=>({link,target:document.querySelector(link.getAttribute('href'))}))
   .filter(item=>item.target);

  if(sections.length){
   const io=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
    if(!visible.length)return;
    const activeId='#'+visible[0].target.id;
    sections.forEach(({link})=>{
     link.classList.toggle('nav-active',link.getAttribute('href')===activeId);
    });
   },{rootMargin:'-25% 0px -55% 0px',threshold:[0.05,0.25,0.5]});
   sections.forEach(({target})=>io.observe(target));
  }
 }
}
