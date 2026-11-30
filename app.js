(()=>{
/* ====== DATOS DEL NEGOCIO: edítalos aquí y se actualizan en todas las páginas ====== */
const CFG={nombre:'Polaris',whatsapp:'59100000000',email:'hola@tuagencia.com',tel:'+591 000 00000',dir:'Calle Ejemplo 123, tu ciudad',h1:'Lunes a viernes, 9:00 a 18:30',h2:'Sábados, 10:00 a 14:00'};
/* ================================================================================ */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const page=document.body.dataset.page;
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.classList.add('noimg')},true);

/* ---------- header, footer y panel de reservas ---------- */
const nav=[['index.html','home','Home'],['viajes.html','viajes','Viajes y reservas'],['contacto.html','contacto','Contacto']];
document.body.insertAdjacentHTML('afterbegin',`<header class="top"><a class="logo" href="index.html">${CFG.nombre}<b>.</b></a><nav class="nav" aria-label="Principal">${nav.map(([h,k,t])=>`<a href="${h}"${k===page?' aria-current="page"':''}>${t}</a>`).join('')}</nav><button class="cartbtn" id="cartbtn" aria-label="Abrir mis reservas"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg><span class="badge" id="badge" data-n="0">0</span></button></header>`);
document.body.insertAdjacentHTML('beforeend',`<footer class="foot"><div class="wrap"><div><a class="logo" href="index.html">${CFG.nombre}<b>.</b></a><p style="margin-top:10px;max-width:34ch">Viajes de Navidad y fin de año, organizados de principio a fin.</p></div><div><h4>Páginas</h4>${nav.map(([h,k,t])=>`<a href="${h}">${t}</a>`).join('')}</div><div><h4>Contacto</h4><a href="mailto:${CFG.email}">${CFG.email}</a><a href="tel:${CFG.tel.replace(/\s/g,'')}">${CFG.tel}</a><p>${CFG.dir}</p></div></div><p class="copy">© ${new Date().getFullYear()} ${CFG.nombre} Viajes. Todos los derechos reservados.</p></footer>
<div class="veil" id="veil"></div>
<aside class="drawer" id="drawer" aria-label="Mis reservas" aria-hidden="true"><header><h2>Mis reservas</h2><button class="x" id="close" aria-label="Cerrar">&times;</button></header><ul id="items"></ul><p class="empty" id="empty">Aún no agregaste viajes. Elige uno y aparecerá aquí.</p><div class="total"><span>Total por persona</span><strong><span class="cur">US$</span><span class="odo" id="total"></span></strong></div><form class="form" id="resform"><label>Tu nombre<input name="n" required autocomplete="name"></label><label>Cantidad de personas<input name="p" type="number" min="1" value="2" required></label><button class="btn gold" id="send" type="submit">Confirmar por WhatsApp</button></form></aside>`);

/* ---------- utilidades de animación ---------- */
function odo(el,n){
 const s=fmt(n);
 if(el._len!==s.length){el._len=s.length;el.innerHTML=[...s].map(c=>/\d/.test(c)?`<span class="col"><span class="rail">${'0123456789'.replace(/./g,d=>`<span>${d}</span>`)}</span></span>`:`<span class="sep">${c}</span>`).join('');el.offsetWidth}
 const rails=$$('.rail',el);let j=0;
 [...s].forEach(c=>{if(/\d/.test(c)){const r=rails[j];r.style.transitionDelay=(j*70)+'ms';r.style.transform=`translateY(${-c}em)`;j++}});
 el.setAttribute('role','text');el.setAttribute('aria-label',s);
}
function split(el,text){
 el.classList.remove('in');el.setAttribute('aria-label',text);
 el.innerHTML=text.split(' ').map((w,i)=>{const it=w.startsWith('*');w=w.replace(/\*/g,'');return `<span class="w" aria-hidden="true"><span style="--i:${i}">${it?`<em>${w}</em>`:w}</span></span>`}).join(' ');
 el.offsetWidth;requestAnimationFrame(()=>el.classList.add('in'));
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);
 if(t.classList.contains('sw'))split(t,t.dataset.text);
 if(t.classList.contains('odo')&&t.dataset.value)odo(t,+t.dataset.value)}),{threshold:.35});
$$('.sw').forEach(el=>{el.dataset.text=el.textContent.trim();if(el.id!=='title')io.observe(el)});
$$('.odo[data-value]').forEach(el=>io.observe(el));

/* botón magnético */
$$('.mag').forEach(b=>{
 b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transition='transform .12s';b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`});
 b.addEventListener('pointerleave',()=>{b.style.transition='transform .6s cubic-bezier(.2,1.6,.4,1)';b.style.transform=''});
});
/* imagen que aparece al pasar el cursor */
$$('.rlist li').forEach(li=>{const p=$('.peek',li);if(!p)return;
 li.addEventListener('pointermove',e=>{let x=e.clientX+26;if(x+p.offsetWidth>innerWidth-10)x=e.clientX-p.offsetWidth-26;p.style.translate=`${x}px ${clamp(e.clientY-p.offsetHeight/2,10,innerHeight-p.offsetHeight-10)}px`});
});

/* ---------- reservas (carrito) ---------- */
let cart=[];try{cart=JSON.parse(localStorage.getItem('polaris_reservas')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('polaris_reservas',JSON.stringify(cart))}catch(e){}};
const dataOf=b=>b._data||b.dataset;
function render(){
 const ul=$('#items');
 ul.innerHTML=cart.map(i=>`<li class="ritem"><div class="th" style="background-image:url('${i.img}')"></div><div><b>${i.name}</b><small>US$ ${fmt(i.price)} por persona</small></div><button data-rm="${i.id}">Quitar</button></li>`).join('');
 $('#empty').hidden=cart.length>0;$('#send').disabled=!cart.length;
 odo($('#total'),cart.reduce((a,i)=>a+i.price,0));
 const b=$('#badge');b.textContent=cart.length;b.dataset.n=cart.length;
 $$('.add').forEach(a=>a.classList.toggle('added',cart.some(i=>i.id===dataOf(a).id)));
}
const drawer=$('#drawer'),veil=$('#veil');
const open=v=>{drawer.classList.toggle('open',v);veil.classList.toggle('open',v);drawer.setAttribute('aria-hidden',!v)};
$('#cartbtn').onclick=()=>open(true);$('#close').onclick=veil.onclick=()=>open(false);
addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
$('#items').addEventListener('click',e=>{const id=e.target.dataset.rm;if(!id)return;cart=cart.filter(i=>i.id!==id);save();render()});
const bump=()=>{const c=$('#cartbtn');c.classList.add('bump');setTimeout(()=>c.classList.remove('bump'),250)};

/* el objeto vuela hasta el icono de reservas */
function fly(src,btn,done){
 const cb=$('#cartbtn').getBoundingClientRect(),s=(src||btn).getBoundingClientRect(),S=84;
 const el=document.createElement('div');el.className='fly';
 if(src&&src.getAttribute('src')&&!src.classList.contains('noimg'))el.style.backgroundImage=`url("${src.getAttribute('src')}")`;
 document.body.append(el);
 const x0=s.left+s.width/2-S/2,y0=s.top+s.height/2-S/2,x1=cb.left+cb.width/2-S/2,y1=cb.top+cb.height/2-S/2;
 el.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`,offset:0},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-100}px) scale(.8)`,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(.18)`,opacity:.7,offset:1}],{duration:reduce?1:950,easing:'cubic-bezier(.5,0,.6,1)'}).onfinish=()=>{el.remove();done()};
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.add');if(!b)return;
 const d=dataOf(b);if(cart.some(i=>i.id===d.id)){open(true);return}
 const src=b._src||b.closest('.trip')?.querySelector('img');
 fly(src,b,()=>{cart.push({id:d.id,name:d.name,price:+d.price,img:d.img||src?.getAttribute('src')||''});save();render();bump()});
});
$('#resform').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target);
 const t=`Hola, quiero reservar:\n${cart.map(i=>`- ${i.name} (US$ ${fmt(i.price)} por persona)`).join('\n')}\nPersonas: ${f.get('p')}\nNombre: ${f.get('n')}`;
 open(false);window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(t)}`,'_blank');
});

/* ---------- datos del negocio en la página ---------- */
$$('[data-cfg]').forEach(e=>e.textContent=CFG[e.dataset.cfg]);
$$('[data-mail]').forEach(a=>a.href='mailto:'+CFG.email);
$$('[data-tel]').forEach(a=>a.href='tel:'+CFG.tel.replace(/\s/g,''));
$$('[data-wa]').forEach(a=>{a.href='https://wa.me/'+CFG.whatsapp;a.target='_blank'});
const cf=$('#contactform');
if(cf)cf.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(cf);
 const t=`Hola, soy ${f.get('n')}.\nCorreo: ${f.get('c')}\nMe interesa: ${f.get('d')}\n\n${f.get('m')}`;
 window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(t)}`,'_blank');$('#okmsg').hidden=false});

/* ---------- Home: la mesa gira cuando bajas ---------- */
const hero=$('.scrollhero');
if(hero){
 const orbs=$$('.orb',hero),mesa=$('#mesa'),n=orbs.length,step=360/n,dots=$('#dots'),btn=$('#heroadd');
 dots.innerHTML=orbs.map(()=>'<i></i>').join('');
 let act=-1;
 function setActive(i){
  act=i;const o=orbs[i],d=o.dataset;
  orbs.forEach((x,k)=>x.classList.toggle('on',k===i));$$('i',dots).forEach((x,k)=>x.classList.toggle('on',k===i));
  $('#when').textContent=`${d.nights}, ${d.date}`;$('#text').textContent=d.text;
  split($('#title'),d.name);odo($('#price'),+d.price);
  btn._data={id:d.id,name:d.name,price:d.price,img:$('img',o).getAttribute('src')};btn._src=$('img',o);render();
 }
 function tick(){
  const r=hero.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight),0,1),T=-p*step*(n-1);
  mesa.style.transform=`rotate(${T}deg)`;
  orbs.forEach((o,i)=>o.style.setProperty('--a',(-90+i*step+T)+'deg'));
  const a=Math.round(p*(n-1));if(a!==act)setActive(a);
 }
 let q=false;addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(()=>{tick();q=false})}},{passive:true});addEventListener('resize',tick);
 tick();
}
render();

/* ---------- nieve suave ---------- */
if(!reduce){const c=document.createElement('canvas');c.className='snow';c.setAttribute('aria-hidden','true');document.body.prepend(c);const x=c.getContext('2d');let W,H;const f=[];
 const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();addEventListener('resize',rs);
 for(let i=0;i<55;i++)f.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.6,v:Math.random()*.6+.25,d:Math.random()*6});
 (function t(){x.clearRect(0,0,W,H);x.fillStyle='rgba(245,241,232,.65)';f.forEach(p=>{p.y+=p.v;p.d+=.01;p.x+=Math.sin(p.d)*.35;if(p.y>H+5){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()});requestAnimationFrame(t)})();
}
})();
