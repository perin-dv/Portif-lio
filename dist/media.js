const dialog=document.getElementById('media-player-dialog');
const player=document.getElementById('media-player');
const embed=document.getElementById('media-embed');
const heading=document.getElementById('media-player-title');
const fallback=document.getElementById('media-player-fallback');

const resetMedia=()=>{
  if(player){
    player.pause();
    player.removeAttribute('src');
    player.removeAttribute('poster');
    player.hidden=false;
    player.load();
  }
  if(embed){
    embed.removeAttribute('src');
    embed.hidden=true;
  }
  if(fallback){
    fallback.hidden=true;
    fallback.removeAttribute('href');
  }
};

document.querySelectorAll('.media-watch').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;

    const videoUrl=link.dataset.video||'';
    const embedUrl=link.dataset.embed||'';
    const externalUrl=link.getAttribute('href');

    if(!dialog||typeof dialog.showModal!=='function'){
      return;
    }

    event.preventDefault();
    resetMedia();

    if(heading) heading.textContent=link.dataset.title||'Trabalho audiovisual';

    if(fallback&&externalUrl){
      fallback.href=externalUrl;
      fallback.hidden=false;
    }

    if(embedUrl&&embed){
      if(player) player.hidden=true;
      embed.hidden=false;
      embed.src=embedUrl;
    }else if(videoUrl&&player){
      player.hidden=false;
      player.poster=link.dataset.poster||'';
      player.src=videoUrl;
      player.load();
      const attempt=player.play();
      if(attempt&&typeof attempt.catch==='function') attempt.catch(()=>{});
    }else if(externalUrl){
      window.open(externalUrl,'_blank','noopener');
      return;
    }

    if(!dialog.open) dialog.showModal();
  });
});

if(dialog){
  const close=()=>{
    if(dialog.open) dialog.close();
  };

  dialog.querySelector('.media-close')?.addEventListener('click',close);

  player?.addEventListener('error',()=>{
    if(fallback) fallback.hidden=false;
  });

  dialog.addEventListener('close',resetMedia);

  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)close();
  });
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems=[...document.querySelectorAll('[data-reveal]')];
if(reduced){
  revealItems.forEach(el=>el.classList.add('is-visible'));
}else if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:'0px 0px -40px'});
  revealItems.forEach((el,index)=>{
    el.style.transitionDelay=Math.min(index%4,3)*55+'ms';
    observer.observe(el);
  });
}else{
  revealItems.forEach(el=>el.classList.add('is-visible'));
}

document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.addEventListener('click',()=>{
    const href=link.getAttribute('href');
    if(!href||href==='#')return;
    const target=document.querySelector(href);
    if(target) target.setAttribute('tabindex','-1');
  });
});


/* Restore original media if a deploy or browser cache misses an asset.
   Never replace real project imagery with stock photographs. */
const originalWeddingCovers={"assets/cleverson-nara-cover.svg":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjgwIDcyMCI+PGRlZnM+PHJhZGlhbEdyYWRpZW50IGlkPSJnIiBjeD0iNzAlIiBjeT0iMjAlIiByPSI5MCUiPjxzdG9wIHN0b3AtY29sb3I9IiM0OTMwMjQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxMDBjMGEiLz48L3JhZGlhbEdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTI4MCIgaGVpZ2h0PSI3MjAiIGZpbGw9InVybCgjZykiLz48cmVjdCB4PSIzNCIgeT0iMzQiIHdpZHRoPSIxMjEyIiBoZWlnaHQ9IjY1MiIgcng9IjgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2E5ODM2MiIgc3Ryb2tlLW9wYWNpdHk9Ii41NSIvPjxwYXRoIGQ9Ik01NTAgMjUyaDE4ME01NTAgNDY4aDE4MCIgc3Ryb2tlPSIjYjY5YjdlIiBzdHJva2Utb3BhY2l0eT0iLjciLz48dGV4dCB4PSI2NDAiIHk9IjMyNCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2U0YzhhYSIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iNDgiPkMgJmFtcDsgTjwvdGV4dD48dGV4dCB4PSI2NDAiIHk9IjM4NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2VlZTFkMyIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiPkNsZXZlcnNvbiAmYW1wOyBOYXJhPC90ZXh0Pjx0ZXh0IHg9IjY0MCIgeT0iNDI1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjYmJhMThiIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgbGV0dGVyLXNwYWNpbmc9IjUiPldFRERJTkcgRklMTTwvdGV4dD48L3N2Zz4="};
const trackedMediaBase='https://raw.githubusercontent.com/perin-dv/Portif-lio/feat/commercial-portfolio/dist/';
function recoverImage(img){
  if(!(img instanceof HTMLImageElement))return;
  if(img.dataset.perinFallback==='2')return;
  let src=img.getAttribute('src')||'';
  if(img.dataset.perinFallback==='1'){
    img.dataset.perinFallback='2';
    const alt=img.getAttribute('alt')||'';
    const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const label=alt||({pt:'Imagem indisponível',en:'Image unavailable',ja:'画像を表示できません'}[document.documentElement.lang.slice(0,2)]||'Image unavailable');
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#111827"/><text x="400" y="230" fill="#b7c3d1" text-anchor="middle" font-size="22" font-family="sans-serif">'+esc(label)+'</text></svg>');
    return;
  }
  const match=src.match(/(?:^|\/)assets\/[^?#]+/);
  if(!match||src.startsWith('data:'))return;
  const asset=match[0].replace(/^\//,'');
  img.dataset.perinFallback='1';
  img.src=originalWeddingCovers[asset]||trackedMediaBase+asset;
}
document.addEventListener('error',e=>recoverImage(e.target),true);
document.querySelectorAll('img[src]').forEach(img=>{if(img.complete&&!img.naturalWidth)recoverImage(img)});
