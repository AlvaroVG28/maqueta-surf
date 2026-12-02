const sessions = [
 {name:'Primera espuma',level:'Iniciación',img:'inicio',alt:'Surfistas con sus tablas en la playa',time:'2 HORAS',place:'Playa Guachalito',description:'Descubre el equilibrio sobre la tabla y aprende a levantarte en la espuma. La sesión comienza en la arena, con tiempo para practicar la postura antes de entrar al agua.'},
 {name:'Sobre la pared',level:'Intermedio',img:'ola',alt:'Surfista recorriendo la pared de una ola',time:'3 HORAS',place:'Costa de Nuquí',description:'Una sesión pensada para quienes ya se ponen de pie. Explora la lectura de la rompiente, la entrada en diagonal y los primeros giros sobre la pared de la ola.'},
 {name:'Rumbo a Cabo Corrientes',level:'Aventura',img:'costa',alt:'Costa selvática junto al océano Pacífico',time:'DÍA COMPLETO',place:'Cabo Corrientes',description:'Imagina una jornada entre playas de selva y pequeñas ensenadas. El recorrido alterna exploración de costa, pausas en la arena y surf según las condiciones del mar.'}
];
const qs = selector => document.querySelector(selector);
const dialog = qs('#detail');
const content = qs('#dialog-content');
qs('#ticker').innerHTML = Array.from({length:6},()=>'<span>SURF DEL PACÍFICO <b>✳</b> NUQUÍ, COLOMBIA <b>✳</b> SAL EN LA PIEL <b>✳</b></span>').join('');
qs('#cards').innerHTML = sessions.map((s,i)=>`<button class="card" data-session="${i}"><div class="frame"><img src="assets/${s.img}.webp" alt="${s.alt}"><span class="level">${s.level.toUpperCase()}</span></div><div class="card-info"><span class="meta">${s.time}</span><h3>${s.name}</h3><p>${s.place}</p></div></button>`).join('');
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',item===b));
 document.querySelectorAll('.card').forEach((c,i)=>{c.hidden=b.dataset.filter!=='Todas' && sessions[i].level!==b.dataset.filter});
});
function show(label,title,body,img){
 content.innerHTML=(img?`<img class="modal-img" alt="" src="assets/${img}.webp">`:'')+`<div class="modal-body"><div class="kicker"><i></i>${label}</div><h2 class="modal-title">${title}</h2>${body}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function sessionDetail(i){
 const s=sessions[i];show(s.level.toUpperCase(),s.name,`<p class="meta">${s.time} · ${s.place}</p><p>${s.description}</p><button class="primary" id="choose">Planear esta sesión</button>`,s.img);
 qs('#choose').onclick=()=>plan(i);
}
function plan(index=0){
 const date=new Date(), localDay=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
 let saved;try{saved=JSON.parse(localStorage.getItem('marea-plan'))}catch{}
 show('TU VISITA','Planea tu sesión',`<p>Arma un plan personal para tu próxima escapada. Se guarda en este dispositivo.</p><form><label for="session">Sesión</label><select id="session">${sessions.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('')}</select><label for="date">Fecha ideal</label><input type="date" id="date" min="${localDay}" required><button class="primary">Guardar mi plan</button></form>`);
 qs('#session').value=index??(sessions[saved?.index]?saved.index:0);
 qs('#date').value=saved?.date>=localDay?saved.date:localDay;
 qs('form').onsubmit=e=>{
  e.preventDefault();const i=Number(qs('#session').value),day=qs('#date').value,s=sessions[i];
  let stored=true;try{localStorage.setItem('marea-plan',JSON.stringify({index:i,date:day}))}catch{stored=false}
  show('TU PLAN PERSONAL',stored?'Plan guardado':'Tu sesión',`<p><strong>${s.name}</strong><br>${new Intl.DateTimeFormat('es-CO',{dateStyle:'long'}).format(new Date(day+'T12:00:00'))} · ${s.place}</p><p>${stored?'Puedes volver a editarlo desde «Planea tu sesión».':'Tu navegador permite consultar el plan durante esta visita.'} Este itinerario es ilustrativo.</p><button class="primary" id="done">Listo</button>`,s.img);qs('#done').onclick=()=>dialog.close();
 };
}
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>plan(null));
document.querySelectorAll('[data-session]').forEach(b=>b.onclick=()=>sessionDetail(Number(b.dataset.session)));
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
 if(b.dataset.page==='club')show('EL CLUB','Entre selva y mar', '<p>Marea Brava es un club imaginario inspirado en Nuquí, en el Chocó colombiano. Su punto de encuentro es la orilla, donde se dejan las tablas, se mira el oleaje y se decide el ritmo del día.</p><p>Las sesiones y la fotografía recrean ese encuentro con el Pacífico.</p>', 'inicio');
 else show('BITÁCORA','Notas de la orilla','<details open><summary>Antes de entrar al agua</summary><p>Observa dónde rompen las series y conversa con un guía local sobre las corrientes y la marea. En una costa nueva, la primera lectura se hace desde la arena.</p></details><details><summary>Qué llevar a la playa</summary><p>Una camiseta de manga larga para el agua, protección solar, agua potable y una bolsa seca para proteger tus cosas de la lluvia.</p></details><details><summary>Cuando baja la marea</summary><p>Camina por la arena húmeda y mira los dibujos que dejan los canales de agua. Deja conchas, piedras y animales donde los encuentres.</p></details>','costa');
});
qs('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
let ocean;
qs('#sound').onclick=async function(){
 this.disabled=true;
 try {
  if(ocean){await ocean.close();ocean=null;this.setAttribute('aria-pressed','false');this.lastElementChild.textContent='Sonido del mar';return}
  ocean=new AudioContext();await ocean.resume();
  const n=ocean.sampleRate*6,buffer=ocean.createBuffer(1,n,ocean.sampleRate),samples=buffer.getChannelData(0);
  let last=0;for(let i=0;i<n;i++){last=(last+.04*(Math.random()*2-1))/1.02;samples[i]=last*3}
  const src=ocean.createBufferSource(),gain=ocean.createGain(),lfo=ocean.createOscillator(),depth=ocean.createGain();
  src.buffer=buffer;src.loop=true;gain.gain.value=.35;lfo.frequency.value=.12;depth.gain.value=.25;lfo.connect(depth).connect(gain.gain);src.connect(gain).connect(ocean.destination);src.start();lfo.start();
  this.setAttribute('aria-pressed','true');this.lastElementChild.textContent='Silenciar mar';
 }catch{if(ocean)await ocean.close().catch(()=>{});ocean=null;this.lastElementChild.textContent='Audio no disponible'}finally{this.disabled=false}
};
