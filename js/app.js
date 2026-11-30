const $=id=>document.getElementById(id);
const engine=new GestureModel();
const names=['Piedra','Papel','Tijera'], symbols={piedra:'✊',papel:'✋',tijera:'✌️'};
let active=false, frame=0, best=null, scores=[0,0,0], generation=0;
function renderBars(predictions=[]){
  $('bars').replaceChildren();
  for(const name of names){
    const p=predictions.find(x=>x.className.trim().toLowerCase()===name.toLowerCase());
    const value=p?p.probability*100:0;
    const row=document.createElement('div');row.className='bar-row';
    const label=document.createElement('div');label.className='bar-label';
    const a=document.createElement('span'),b=document.createElement('span');a.textContent=name;b.textContent=value.toFixed(1)+'%';label.append(a,b);
    const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.className='fill';fill.style.width=value+'%';track.append(fill);row.append(label,track);$('bars').append(row);
  }
}
renderBars();
async function loop(token){
  if(!active||token!==generation)return;
  try{
    const predictions=await engine.predict();
    if(!active||token!==generation)return;
    best=predictions.reduce((a,b)=>a.probability>b.probability?a:b);
    const name=best.className.trim().toLowerCase();
    $('gesture').textContent=best.probability>=.8?symbols[name]+' '+best.className:'—';
    $('confidence').textContent=(best.probability*100).toFixed(1)+'% · '+(best.probability>=.8?'Confianza del modelo':'Confianza insuficiente');
    $('play').disabled=best.probability<.8;renderBars(predictions);
    frame=requestAnimationFrame(()=>loop(token));
  }catch(e){if(token===generation){stop();$('error').textContent=e.message;}}
}
function stop(){active=false;generation++;cancelAnimationFrame(frame);engine.stop();best=null;$('camera').replaceChildren();const p=document.createElement('div');p.id='placeholder';p.textContent='◎ Cámara detenida';$('camera').append(p);$('status').textContent='En espera';$('gesture').textContent='—';$('confidence').textContent='Sin predicciones';$('start').disabled=false;$('stop').disabled=true;$('play').disabled=true;renderBars();}
$('start').onclick=async()=>{if(active)return;$('start').disabled=true;$('error').textContent='';$('status').textContent='Cargando…';try{await engine.load($('source').value);const canvas=await engine.start();$('camera').replaceChildren(canvas);active=true;$('status').textContent='En vivo';$('stop').disabled=false;loop(++generation);}catch(e){stop();$('error').textContent='No se pudo iniciar. Comprueba el modelo y los permisos de cámara. '+e.message;}};
$('stop').onclick=stop;
function score(){['wins','draws','losses'].forEach((id,i)=>$(id).textContent=scores[i]);}
$('play').onclick=()=>{if(!active||!best||best.probability<.8)return;const player=best.className.trim().toLowerCase();const cpu=names[Math.floor(Math.random()*3)].toLowerCase();const won={piedra:'tijera',papel:'piedra',tijera:'papel'};const outcome=player===cpu?1:won[player]===cpu?0:2;scores[outcome]++;score();$('result').textContent='Tú: '+symbols[player]+' · Máquina: '+symbols[cpu]+' — '+['¡Ganaste!','Empate','Perdiste'][outcome];};
$('reset').onclick=()=>{scores=[0,0,0];score();$('result').textContent='Marcador reiniciado.';};
window.addEventListener('pagehide',()=>{engine.stop();});