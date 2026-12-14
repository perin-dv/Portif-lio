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
const originalWeddingCovers={"assets/julia-mayke.webp":"data:image/webp;base64,UklGRjoFAABXRUJQVlA4IC4FAADQNgCdASpAAaAAP0WWwlgwP7+0KfGb4/AoiWUHFKP4LbMK6yNxWbrzZMkO2J30wOHZ5haeV43Mim3q8sdBmLGtV0o/pwHCBpl3EA09+mL0GLAvvJQmQ7JZrtLk/VJ97ZV1EaKHTwk2ZVVnU1kq4ZSABNQPAezvaQlcbjOmRuMRrCUH4TABxzBjroQFYX3TcYaZQKno9y6FhHkRoPEzkohvtS2Dn9aLmaz2M8H8dzxm12ANF+dnG4VUpFPjm3DbAoEsKD3DhRn42qhkKGUieph4lzIIqyMwjY23TKoHWUEqQ8fCuVB0Z3Ikqs34TqcNadyab3MgVTFDxCCu3rSoLlUGBWMrG9pKI5f+Vr64u1NRfCNjaFQMfQcnCasC+nb913HJmBKY3BHyAeV2zHYKl3PO93SfXFPZDxiZk1c1gbU9YQIN6nwsIbCCRSjLO581mUBpmxKTGQqSzOhw68miX6neuI00Br7lu1tPWpoGqOPXcj/Np8u9l/4LdieW5SLyPr8jKHFACBQ+jAxH9P/RzBTZZwQbTdmOdwygPwSdsSXQliqo2axG61aOPnbl6zqUfH+tIUGF+6aWCP0S/wTJpwAA/iWZ8TloKJOvF8brVygNhWawPVmn1bHY2vSr86EbW2DHNp/wL6jkpHlmOzqDRlvxHhJAoON3ZlkRr3QLSsTK1cruo0X/j8uUuEyt3D49E38kROu33P3+D8oVw2+dXr2r6h4U0u3n+D9K3Swlmu+aM4tK/0QcQrlAcR6uRpENheh+i4l2Kk5TDXc897iqCLXTGvM1vDuaxbMpvYXOc3zhuebB+HoD6AZ8OAaFWL5ToGl2VQcY5ElOg3FPTLNIefH3zB9P3cYebC7Qf2Zx0gmeHVo0S+zPZzWaSWQlbL1PHA0uMr30CMY8kYvHiGmg2B+KoFZpcy8vuv06jzaODM1RJSjgnAFYtS111DWK1XUv4Wq6vnWhl6rxAfDU6ietaYyS03khbnRbTEqUBQPtFP+oENz1N8Gxr2eaYXHDmp5aEzqwu1l9c4+0DzAH/7U9TOSOrfABt+DBbnBtdCuC5ejZXeCm4JzZXOhGPj2ehLKKGNLa7+I73Ojb4iDsHeLRY1H2kLMbCNomq1174JlQq/nwG9trZwBaVCG2TidmVruATSrD782ScLIr4JkFkwwLRkYack4JTRY6oBtUv/snjj5rYaCTZN499yKwD1ZEqr9ZTM78M4ytmK+GyYMBnN8/otXZdFY4ftZhSm6Vb26nn3Z0lCxi71D7sn9Wy+n9cKPRfllQ79fqZSDRzxczRhs9IqVmn79K8RBxcNZsB9wgSsHP/xtBmPIovlBBqHgerqkN0IxBjvV5WEM79fnmolbTa84wIsBYiRe3zW26vlQ4GDNWhbtY3WzUAJVjSjHWQnq1lSa7y3Rpvd8c3LUdCpWmDPp5+QfShnPpcib3P5j54/WKb+gKG3dkbWTNQerTvUy/AGVt+fFUL1vXjc5g98h5qeGKprZLfnjFZ2slB6w9/rrxSjSkWRiIexH62J85BtVaoO6+zUoWdc4LO14TlskGBG0bOlwt1GtlR8biWp0qvWEPOCFvWm/qX19IqqCV8CdRddc1DCZRaFYRLlmvbqZpTyE8FotIlDp9n9qoHMOmTDuYwj26ulgOGDEWiaNFuEw2l3rq28HYzsAD8GMs1VqQyPMadlb4OMq4BSPX6FUE8/eA6JzbtH+vuEJh6yrUpODRYK/fcCMUL5Vo/+QIe+4ZSi0cji802ezLTjBoe3sgAAA=","assets/julia-ayalla.webp":"data:image/webp;base64,UklGRr4EAABXRUJQVlA4ILIEAAAwLwCdASrwAHgAP4Gs0GI2Kyk4pnIM+xAwCWUA0YAQDttQXIcH39ySEFXNVfzb++XpM05qFkGnA/jBViIV0G+zEsc5dgNee4iY//k5H8gI/kGlQbFg0XVsSmqua7MQPwe0w6Y4kFgBKnWBPjo3KxBytzco4LLIvMBATvRxJo2EDysnixQJi4R9u7RXgRR+UImsl5lcay8RE2wE5//gUoxZv6iY1WYKFLW0UhEUUjyn3eM5LZOo/+J2Djf8LEWu4c+A8VAh6QySlGNROWZaLWVCx7eWmNALldNPvX9i3FSd6axnz80jMjqPEpqkXruWUm1Nu2Xpqi9aULSA0LDCJkt3+ehc7VZMvhK7VBrhkEs9UT5sIfBIWjgaklnDx4JEg26B9Filz7d0a8fFwUKmx6hRJ08m0hBshwBUMw8RmMYNxh9QBvm6fgjoTjEP/DPD6+ccDrDKfRnuXJWB6wRgehqG/bLWY9MygIhMWS6XTLnIc3RhaL2cE72KUNvSaTYPL+qOuAD8jHd6Mf/lGN+hDmV9VnUKUwHaQGfX8i+Wl1rAWvsWSAcn3cwALtCTHP0IiUU/UVoIk6og5cB5X1EbJpKNx0DROiLDSFqKtlUZ9Ugq1oPxI8a8dnmWPWITmjZPprp3lfkvLPwwqLFZjz+XM+Zt13L86pfX0EGYaCTVwwNrPeP1rhpC4gJvITPLLCtqt1YMD3O67c/N1K23D8vbaa9SAJRKYYdlSuocrRKlr/z3R5eLc5cp5ugJpPBaOIep1bRkztXSxvGCfItl+BiG2vCmojEdZj51UoU2TC5olDEk6UbqY5drUE3USSokZ9aXBld9++jQecQJBdCzh8/I/btltRksmqGrIw8hPd4BA5Kr3S2y73EAXJen4YXLGBwaClxgaVwZvS7eiLyCkgsUYWA6P+bcL/kKyVcrEa8BzQq0EshXoJL5XYCBMDQ5eElVVih6gVlrkbeWa2IMLsPzNQbTAudrGVMOKEzwJQnFkzMOxwrZqbzE9yctY3kNy7OWSz65m0O3lWIFcEchAeOLxCLjG5CYVu1+YLidqMaIg+ivP32Mvmpwaj3qMiPlSfD7kaeqb+jrgwwAtDdKb+E8S2rPbVILZ/uuaeQWMh0Vw5j4bLEC4qAcDagE/6YbFgkkbQGa3l53S4KuO9zQf74Uqq4Xap9i7a70wpYSr797dQ9YfYauoOI7+9nIZflpNa7FdtqdOV6xaWq/24aIopZTiUMtJoUT1FhkwM2RgDrUuYd5RKqoAEGQeYj8z3WKfrfBS6HijaCHIenAlac2tvmJlSR002L4zYhHbFcm0C5mJx+75jzfke+kBAL6N0CM59HiDncJ89gfaSPgTGGq/QLo3kqpzXiQep17t2Zba7NVJMNLlZmt6caSbNwH4WYZoBCbUAdkVhUX7PFp7gTeSbmQXE8jLXtWQSCHRI+TzQ4oFepN+BNOdU3w8UF6GTQWsSd1EQojqaqY5btODQmh/uUePAgmvkP3Yhe+akxPENNpfZK6ZGc76D69i1iZKVPu9/Mu0bZV8z64YKpOMPcfDXHyO3WflC248PC0cAPrN9V1EBc6A5fjMNWV7xOeY1g5mAR+sAAAAA==","assets/vanessa-pablo.webp":"data:image/webp;base64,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","assets/nainara-nicole.webp":"data:image/webp;base64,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","assets/cleverson-nara-cover.svg":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjgwIDcyMCI+PGRlZnM+PHJhZGlhbEdyYWRpZW50IGlkPSJnIiBjeD0iNzAlIiBjeT0iMjAlIiByPSI5MCUiPjxzdG9wIHN0b3AtY29sb3I9IiM0OTMwMjQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxMDBjMGEiLz48L3JhZGlhbEdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTI4MCIgaGVpZ2h0PSI3MjAiIGZpbGw9InVybCgjZykiLz48cmVjdCB4PSIzNCIgeT0iMzQiIHdpZHRoPSIxMjEyIiBoZWlnaHQ9IjY1MiIgcng9IjgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2E5ODM2MiIgc3Ryb2tlLW9wYWNpdHk9Ii41NSIvPjxwYXRoIGQ9Ik01NTAgMjUyaDE4ME01NTAgNDY4aDE4MCIgc3Ryb2tlPSIjYjY5YjdlIiBzdHJva2Utb3BhY2l0eT0iLjciLz48dGV4dCB4PSI2NDAiIHk9IjMyNCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2U0YzhhYSIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iNDgiPkMgJmFtcDsgTjwvdGV4dD48dGV4dCB4PSI2NDAiIHk9IjM4NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2VlZTFkMyIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiPkNsZXZlcnNvbiAmYW1wOyBOYXJhPC90ZXh0Pjx0ZXh0IHg9IjY0MCIgeT0iNDI1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjYmJhMThiIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgbGV0dGVyLXNwYWNpbmc9IjUiPldFRERJTkcgRklMTTwvdGV4dD48L3N2Zz4="};
const trackedMediaBase='https://raw.githubusercontent.com/perin-dv/Portif-lio/9e2e6029d84b7886fae449947df49b2d58e48cec/dist/';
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
