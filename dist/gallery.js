import {initOrbit} from './orbit-gallery.js?v=cosmic2027a';
import {initFlipbook} from './flipbook.js?v=cosmic2027a';
import {photoStories} from './content.js?v=cosmic2027a';
export function initGallery({photos,cursor,hideCursor=()=>{}}){
 const $=s=>document.querySelector(s),grid=$('#photo-grid'),dialog=$('#lightbox');
 const image=dialog.querySelector('.lightbox-photo img'),count=$('#lightbox-count'),zoomBtn=dialog.querySelector('[data-lightbox-zoom]'),shareBtn=dialog.querySelector('[data-lightbox-share]'),surface=dialog.querySelector('.lightbox-photo');
  let filtered=photos.map((_,i)=>i),order=[],collection=photos,active=0,lastFocus=null,touch=null,zoomed=false;
  function setZoom(next,clientX=null,clientY=null){
   zoomed=Boolean(next);
   surface.classList.toggle('is-zoomed',zoomed);
   if(zoomBtn){zoomBtn.setAttribute('aria-pressed',String(zoomed));zoomBtn.textContent=zoomed?'Reset zoom':'Zoom 100%';}
   if(zoomed&&clientX!==null&&clientY!==null){
    updateZoomOrigin(clientX,clientY);
   }else if(!zoomed){
    image.style.transformOrigin='';
   }
  }
  function updateZoomOrigin(clientX,clientY){
   const r=image.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const x=Math.max(0,Math.min(100,((clientX-r.left)/r.width)*100));
   const y=Math.max(0,Math.min(100,((clientY-r.top)/r.height)*100));
   image.style.transformOrigin=`${x.toFixed(1)}% ${y.toFixed(1)}%`;
  }
 const buttons=[...document.querySelectorAll('[data-filter]')];
 // Category filters removed: show all photos in one unified gallery.
 photos.forEach((photo,index)=>{
  const card=document.createElement('article');card.id='frame-'+photo.id;card.className='photo-card';card.dataset.category=photo.category;card.dataset.number=String(index+1).padStart(2,'0');
  const button=document.createElement('button');button.type='button';button.className='photo-button';button.setAttribute('aria-label',`Open ${photo.title}`);
  const frame=document.createElement('div');frame.className='photo-image';const img=new Image();img.dataset.src=`photos/gallery/orbit/${photo.id}.webp`;img.alt=photo.alt||photo.title;img.loading='lazy';img.decoding='async';img.width=photo.thumbWidth||photo.width||720;img.height=photo.thumbHeight||photo.height||900;
  let recovery=0;img.addEventListener('error',()=>{if(recovery===0){recovery++;img.src=photo.thumb||photo.src;}else if(recovery===1){recovery++;img.src=photo.src;}});img.addEventListener('load',()=>card.classList.add('image-ready'));
  const icon=document.createElement('span');icon.className='open-photo';icon.textContent='+';icon.setAttribute('aria-hidden','true');frame.append(img,icon);button.append(frame);
  const caption=document.createElement('div');caption.className='photo-caption';const copy=document.createElement('div'),title=document.createElement('h3'),label=document.createElement('p');title.textContent=photo.title;label.textContent=photo.categoryLabel||photo.category;copy.append(title,label);const number=document.createElement('span');number.className='frame-number';number.textContent=String(index+1).padStart(2,'0');caption.append(copy,number);card.append(button,caption);grid.append(card);
 });
 const orbit=initOrbit({grid,photos,onOpen:openPhoto});
 initFlipbook({photos,onOpen:(index,list)=>openPhoto(index,[...list])});
 function filter(category){
  filtered=photos.map((_,i)=>i).filter(i=>category==='all'||photos[i].category===category);
  // No filter buttons.
  if($('.archive-total'))$('.archive-total').textContent=String(filtered.length).padStart(2,'0');
  if($('.gallery-count'))$('.gallery-count').textContent=`${filtered.length} photographs in this collection`;
  if($('.archive-bar>.meta'))$('.archive-bar>.meta').textContent=`${String(filtered.length).padStart(2,'0')} FRAMES`;
  orbit.filter(filtered);
 }
 filter('all');
 function show(index){
  const photo=collection[index];if(!photo)return;active=index;setZoom(false);image.alt=photo.alt||photo.title;image.src=photo.src;
  const entry=photoStories?.[photo.id];
  const metaLine=[entry?.camera||photo.note,photo.categoryLabel].filter(Boolean).join(' · ');
  $('#lightbox-title').textContent=photo.title;$('#lightbox-note').textContent=metaLine;
  const storyEl=$('#lightbox-story');
  if(storyEl){storyEl.textContent=entry?.story||photo.alt||'';storyEl.hidden=!storyEl.textContent;}
  count.textContent=`${order.indexOf(index)+1} / ${order.length}`;
  if(shareBtn){shareBtn.textContent='Copy link';shareBtn.dataset.photoId=photo.id||'';}
  dialog.querySelectorAll('.prev-photo,.next-photo').forEach(b=>{b.disabled=order.length<2;});
 }
 function openPhoto(index,list=photos){
  if(!list.length)return;collection=list;order=list===photos?[...filtered]:list.map((_,i)=>i);if(!order.includes(index))return;
  lastFocus=document.activeElement;show(index);if(cursor)dialog.append(cursor);dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector('.close-lightbox').focus();
 }
 function step(direction){if(order.length)show(order[(order.indexOf(active)+direction+order.length)%order.length]);}
 dialog.querySelector('.close-lightbox').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.prev-photo').addEventListener('click',()=>step(-1));dialog.querySelector('.next-photo').addEventListener('click',()=>step(1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}if(e.key==='Escape'){e.preventDefault();dialog.close();}});
 dialog.addEventListener('close',()=>{setZoom(false);document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));if(cursor)document.body.append(cursor);hideCursor();lastFocus?.focus();touch=null;});
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
 image.addEventListener('click',e=>{setZoom(!zoomed,e.clientX,e.clientY);});
 zoomBtn?.addEventListener('click',()=>{setZoom(!zoomed);});
 shareBtn?.addEventListener('click',async()=>{
  const id=shareBtn.dataset.photoId||collection[active]?.id;
  if(!id)return;
  const shareUrl=`${location.origin}${location.pathname}?photo=${encodeURIComponent(id)}`;
  try{
   await navigator.clipboard.writeText(shareUrl);
   shareBtn.textContent='Copied!';
   setTimeout(()=>{if(shareBtn.textContent==='Copied!')shareBtn.textContent='Copy link';},2000);
  }catch{
   window.prompt('Copy link to this photograph:',shareUrl);
  }
 });
 surface.addEventListener('pointermove',e=>{if(zoomed&&e.pointerType!=='touch')updateZoomOrigin(e.clientX,e.clientY);},{passive:true});
 surface.addEventListener('touchstart',e=>{if(zoomed){touch=null;return;}touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
 surface.addEventListener('touchmove',e=>{if(zoomed&&e.touches.length===1){updateZoomOrigin(e.touches[0].clientX,e.touches[0].clientY);return;}if(e.touches.length!==1)touch=null;},{passive:true});
 surface.addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);},{passive:true});
 surface.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
 const initialPhotoId=new URLSearchParams(location.search).get('photo');
 if(initialPhotoId){
  const idx=photos.findIndex(p=>p.id===initialPhotoId);
  if(idx>=0)setTimeout(()=>openPhoto(idx,photos),50);
 }
 return {openPhoto,filter};
}
