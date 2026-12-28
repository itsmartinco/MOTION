const defaultRoutine=[
 {day:"LUNES",name:"Fuerza + calistenia A",desc:"Fuerza general y control corporal",exercises:[
  {name:"Dominadas pronas",type:"reps_weight",sets:4,reps:5,weight:0,unit:"kg"},
  {name:"Fondos en paralelas",type:"reps_weight",sets:3,reps:8,weight:0,unit:"kg"},
  {name:"Elevaciones de rodillas colgado",type:"reps",sets:3,reps:12},
  {name:"L-sit en paralelas",type:"seconds",sets:3,reps:20},
  {name:"Sentadillas",type:"reps_weight",sets:3,reps:8,weight:0,unit:"kg"},
  {name:"Peso muerto rumano",type:"reps_weight",sets:3,reps:10,weight:0,unit:"kg"},
  {name:"Bulgarian split squat",type:"reps_weight",sets:2,reps:8,weight:0,unit:"kg"},
  {name:"Gemelos",type:"reps",sets:3,reps:15},{name:"Tibialis raises",type:"reps",sets:2,reps:15}]},
 {day:"MARTES",name:"Running Z2",desc:"Base aeróbica a intensidad conversacional",run:true,runType:"Z2"},
 {day:"JUEVES",name:"Calistenia + fuerza atlética B",desc:"Habilidades, potencia y control",exercises:[
  {name:"Handstand en pared",type:"seconds",sets:3,reps:30},{name:"Tuck front lever",type:"seconds",sets:4,reps:10},
  {name:"Dominadas explosivas",type:"reps",sets:3,reps:3},{name:"Pike push-ups",type:"reps",sets:3,reps:8},
  {name:"L-sit",type:"seconds",sets:3,reps:15},{name:"Step-down",type:"reps",sets:3,reps:10}]},
 {day:"SÁBADO",name:"Running Z2",desc:"Resistencia aeróbica y continuidad",run:true,runType:"Z2"}
];
let state=JSON.parse(localStorage.getItem("motionState")||"null")||{routine:defaultRoutine,goals:[
 {name:"Dominadas estrictas",current:6,target:15,unit:"reps",deadline:"2027-06-01"},
 {name:"Dominadas lastradas",current:5,target:10,unit:"reps",weight:4,targetWeight:5,deadline:"2027-06-01"},
 {name:"5 km",current:25.5,target:22,unit:"min",deadline:"2027-06-01"},
 {name:"Peso corporal",current:72,target:80,unit:"kg",deadline:"2027-12-01"},
 {name:"Front lever",current:0,target:1,unit:"skill",deadline:"2027-12-01"}],
 challenges:[{name:"100 flexiones",target:100,unit:"reps",daily:30,done:0,active:true,when:"Al despertar"}],sessions:[],profile:{}};
function save(){localStorage.setItem("motionState",JSON.stringify(state));render()}

const themes={sand:{name:"Arena",color:"#a66b43"},olive:{name:"Oliva",color:"#68754a"},forest:{name:"Bosque",color:"#34745b"},terracotta:{name:"Terracota",color:"#b85f43"},ocean:{name:"Azul piedra",color:"#52788b"},burgundy:{name:"Granate",color:"#873f50"}};
function applyTheme(){const t=themes[state.theme]||{name:"Personalizado",color:state.customAccent||"#68754a"};document.documentElement.style.setProperty("--accent",t.color);document.documentElement.style.setProperty("--accent-soft",hexRgba(t.color,.13));document.documentElement.style.setProperty("--accent-ink",contrastInk(t.color));const n=el("themeName");if(n)n.textContent=t.name;const p=el("customAccent");if(p&&state.customAccent)p.value=state.customAccent;document.querySelectorAll(".theme-option").forEach(b=>b.classList.toggle("selected",b.dataset.theme===state.theme))}
function hexRgba(h,a){let n=parseInt(h.replace("#",""),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function contrastInk(h){let n=parseInt(h.replace("#",""),16),r=n>>16,g=n>>8&255,b=n&255;return (.299*r+.587*g+.114*b)>165?"#252720":"#fffdf8"}
function setTheme(k){state.theme=k;state.customAccent=null;applyTheme();save()}
function setCustomTheme(c){state.theme="custom";state.customAccent=c;applyTheme();save()}

function navigate(p){document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));document.getElementById(p).classList.add("active");document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.page===p));render()}
function el(id){return document.getElementById(id)}
function pct(a,b){if(!Number.isFinite(+a)||!Number.isFinite(+b)||+b<=0)return 0;return Math.max(0,Math.min(100,Math.round(+a/+b*100)))}
function card(title,sub,percent,right=""){return `<article class="item-card"><div class="row"><strong>${title}</strong><span class="pill">${right||percent+"%"}</span></div><div class="small">${sub}</div><div class="progress"><i style="width:${percent}%"></i></div></article>`}
function render(){
 el("weekSessions").textContent=state.sessions.length;el("activeChallenges").textContent=state.challenges.filter(c=>c.active).length;
 el("totalSessions").textContent=state.sessions.length;
 const maxPull=state.sessions.flatMap(s=>s.exercises||[]).filter(e=>e.name.toLowerCase().includes("dominada")).reduce((m,e)=>Math.max(m,...(e.actual||[]).map(x=>+x.reps||0)),0);
 el("bestMark").textContent=maxPull||"—";
 el("routineList").innerHTML=state.routine.map((r,i)=>`<article class="item-card"><div class="row"><span class="tag">${r.day}</span><span class="pill">${r.run?"RUNNING":"FUERZA"}</span></div><h3>${r.name}</h3><p class="muted">${r.desc}</p><button class="secondary full" onclick="startWorkout(${i})">VER SESIÓN →</button></article>`).join("");
 el("homeChallenges").innerHTML=state.challenges.map((c,i)=>({c,i})).filter(x=>x.c.active).slice(0,2).map(({c,i})=>`<article class="item-card"><div class="row"><strong>${c.name}</strong><span class="pill lime">${c.daily}/día</span></div><div class="small">${c.when||"Cuando quieras"} · ${c.done||0}/${c.target} acumuladas</div><button class="secondary full" onclick="logChallenge(${i})">＋ REGISTRAR AVANCE</button></article>`).join("")||'<p class="muted">Todavía no tienes retos activos.</p>';
 el("homeGoals").innerHTML=state.goals.slice(0,3).map(g=>card(g.name,`Actual: ${g.current} ${g.unit} · Objetivo: ${g.target} ${g.unit}`,pct(g.current,g.target))).join("");
 el("goalsList").innerHTML=state.goals.map((g,i)=>`<article class="item-card"><div class="row"><strong>${g.name}</strong><span class="pill">${g.deadline||"Sin fecha"}</span></div><div class="small">Actual: ${g.current} ${g.unit}${g.weight!==undefined?" · +"+g.weight+" kg":""} &nbsp; / &nbsp; Objetivo: ${g.target} ${g.unit}${g.targetWeight!==undefined?" · +"+g.targetWeight+" kg":""}</div><div class="progress"><i style="width:${pct(g.current,g.target)}%"></i></div><button class="text-btn" onclick="editGoal(${i})">EDITAR OBJETIVO</button></article>`).join("");
 el("challengeList").innerHTML=state.challenges.map((c,i)=>`<article class="item-card"><div class="row"><strong>${c.name}</strong><span class="pill ${c.active?"lime":""}">${c.active?"ACTIVO":"PAUSADO"}</span></div><p class="muted">Objetivo ${c.target} ${c.unit} · Plan diario ${c.daily} · ${c.when||"Horario libre"}</p><div class="progress"><i style="width:${pct(c.done||0,c.target)}%"></i></div><div class="row"><span class="small">Acumulado: ${c.done||0}/${c.target}</span><button class="text-btn" onclick="logChallenge(${i})">REGISTRAR +</button></div></article>`).join("");
 el("progressGoals").innerHTML=el("homeGoals").innerHTML;
 el("history").innerHTML=state.sessions.slice(-8).reverse().map(s=>`<article class="item-card"><div class="row"><strong>${s.name}</strong><span class="small">${new Date(s.date).toLocaleDateString("es-ES")}</span></div><p class="muted">${s.summary}</p></article>`).join("")||'<p class="muted">Tus sesiones guardadas aparecerán aquí.</p>';
 el("coachReview").innerHTML=`<article class="item-card"><strong>${state.sessions.length?"Hay datos para revisar":"Tu punto de partida"}</strong><p class="muted">${state.sessions.length?"Revisa las sesiones completadas. Aumenta solo cuando cumplas el plan con buena técnica y sin molestias.":"Registra varias sesiones para que MOTION pueda detectar tendencias. Los valores iniciales son editables y no representan mediciones tuyas."}</p></article>`;
}
let currentIndex=null,currentSession=null;
function openWorkout(){navigate("training")}
function startWorkout(i){currentIndex=i;let r=state.routine[i];currentSession={name:r.name,date:new Date().toISOString(),exercises:[]};el("sessionTitle").textContent=r.name;
 if(r.run){el("exerciseList").innerHTML=`<article class="exercise"><div class="tag">RUNNING · ${r.runType}</div><h3>Registro de carrera</h3><label>Tipo<select id="runType"><option>Z1 recuperación</option><option selected>Z2 resistencia</option><option>Tempo</option><option>Intervalos</option><option>Fartlek</option><option>Tirada larga</option><option>Test</option></select></label><div class="set-row"><div></div><label>Distancia km<input id="runDist" type="number" step=".1" placeholder="5.0"></label><label>Tiempo min<input id="runTime" type="number" step=".1" placeholder="30"></label><div></div></div><div class="set-row"><div></div><label>FC media<input id="runHr" type="number" placeholder="145"></label><label>RPE 1–10<input id="runRpe" type="number" min="1" max="10" placeholder="6"></label><div></div></div></article>`}
 else {el("exerciseList").innerHTML=r.exercises.map((x,j)=>exerciseHTML(x,j)).join("")}
 navigate("session")}
function exerciseHTML(x,j){let last=state.sessions.slice().reverse().flatMap(s=>s.exercises||[]).find(e=>e.name===x.name);let rows=Array.from({length:x.sets},(_,k)=>{let prev=last?.actual?.[k];return `<div class="set-row"><div class="small">S${k+1}</div><label>${x.type==="seconds"?"Seg.":"Reps"}<input type="number" id="r${j}_${k}" value="${prev?.reps??x.reps}"></label>${x.type==="reps_weight"?`<label>Kg<input type="number" step=".5" id="w${j}_${k}" value="${prev?.weight??x.weight}"></label>`:`<label>${x.type==="seconds"?"Tiempo":" "}<input type="text" value="${x.type==="seconds"?"segundos":"—"}" disabled></label>`}<button class="check" onclick="this.classList.toggle('done');this.textContent=this.classList.contains('done')?'✓':'○'">○</button></div>`}).join("");
 return `<article class="exercise" data-ex="${j}"><div class="exercise-head"><div><div class="tag">EJERCICIO ${j+1}</div><h3>${x.name}</h3><div class="small">Previsto: ${x.sets} × ${x.reps}${x.type==="seconds"?" seg":""}${x.type==="reps_weight"?" · "+x.weight+" kg":""}</div></div><span class="pill">ÚLTIMA SESIÓN</span></div>${rows}</article>`}
function finishWorkout(){let r=state.routine[currentIndex];let summary="",exs=[];
 if(r.run){let d=+el("runDist").value||0,t=+el("runTime").value||0,hr=+el("runHr").value||0;summary=`${el("runType").value} · ${d} km · ${t} min · ${hr?hr+" ppm":"FC no indicada"}`;exs=[{name:"Running",actual:[{reps:d,weight:t}]}]}
 else {r.exercises.forEach((x,j)=>{let actual=[];for(let k=0;k<x.sets;k++)actual.push({reps:+el(`r${j}_${k}`).value||0,weight:x.type==="reps_weight"?(+el(`w${j}_${k}`).value||0):null});exs.push({name:x.name,actual})});summary=exs.map(e=>e.name+": "+e.actual.map(a=>a.reps+(a.weight!==null?"×"+a.weight+"kg":"")).join("/")).join(" · ")}
 state.sessions.push({name:r.name,date:new Date().toISOString(),summary,exercises:exs});save();navigate("progress")}
function modal(html){el("modalContent").innerHTML=html;el("modal").classList.remove("hidden")}function closeModal(){el("modal").classList.add("hidden")}
function addGoal(){modal(`<h2>Nuevo objetivo</h2><label>Nombre<input id="gName" placeholder="Ej. 20 fondos"></label><label>Valor actual<input id="gCurrent" type="number" step=".1"></label><label>Objetivo<input id="gTarget" type="number" step=".1"></label><label>Unidad<input id="gUnit" placeholder="reps, kg, min, segundos"></label><label>Fecha objetivo<input id="gDate" type="date"></label><button class="primary full" onclick="saveGoal()">CREAR OBJETIVO</button>`)}
function saveGoal(){state.goals.push({name:el("gName").value,current:+el("gCurrent").value,target:+el("gTarget").value,unit:el("gUnit").value||"reps",deadline:el("gDate").value});closeModal();save()}
function editGoal(i){let g=state.goals[i];modal(`<h2>Editar ${g.name}</h2><label>Valor actual<input id="gCurrent" type="number" value="${g.current}"></label><label>Objetivo<input id="gTarget" type="number" value="${g.target}"></label><label>Fecha objetivo<input id="gDate" type="date" value="${g.deadline||""}"></label><button class="primary full" onclick="state.goals[${i}].current=+el('gCurrent').value;state.goals[${i}].target=+el('gTarget').value;state.goals[${i}].deadline=el('gDate').value;closeModal();save()">GUARDAR CAMBIOS</button>`)}
function addChallenge(){modal(`<h2>Crear reto</h2><label>Nombre<input id="cName" placeholder="Ej. 100 flexiones"></label><label>Objetivo total<input id="cTarget" type="number" placeholder="100"></label><label>Unidad<input id="cUnit" placeholder="reps, km, minutos..."></label><label>Plan diario inicial<input id="cDaily" type="number" placeholder="30"></label><label>¿Cuándo?<input id="cWhen" placeholder="Al despertar, después del trabajo..."></label><button class="primary full" onclick="saveChallenge()">CREAR RETO</button>`)}
function saveChallenge(){state.challenges.push({name:el("cName").value,target:+el("cTarget").value,unit:el("cUnit").value||"reps",daily:+el("cDaily").value||0,done:0,active:true,when:el("cWhen").value});closeModal();save()}
function logChallenge(i){let c=state.challenges[i];modal(`<h2>${c.name}</h2><p class="muted">Plan de hoy: ${c.daily} ${c.unit}. Acumulado: ${c.done}/${c.target}.</p><label>¿Cuánto has hecho ahora?<input id="cAdd" type="number" min="0" placeholder="${c.daily}"></label><button class="primary full" onclick="state.challenges[${i}].done+=Math.max(0,+el('cAdd').value||0);closeModal();save()">GUARDAR AVANCE</button>`)}
function weeklyReview(){let n=state.sessions.length;modal(`<h2>Revisión de progreso</h2><p class="muted">Sesiones registradas: ${n}. ${n<4?"Aún hay pocos datos para ajustar cargas con fiabilidad. Sigue registrando tus resultados.":"Ya tienes un historial inicial. Compara cumplimiento, esfuerzo y molestias antes de subir cargas."}</p><p class="muted">Regla recomendada: aumenta solo una variable cada vez y de forma pequeña cuando completes todas las series con buena técnica y sin dolor. Si no alcanzas el objetivo, conserva la carga o reduce el volumen y vuelve a evaluar.</p><button class="primary full" onclick="closeModal()">ENTENDIDO</button>`)}
function saveProfile(){state.profile={weight:el("bodyWeight").value,targetWeight:el("targetWeight").value};save();alert("Perfil guardado")}
function exportData(){let a=document.createElement("a"),b=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});a.href=URL.createObjectURL(b);a.download="motion-backup.json";a.click();URL.revokeObjectURL(a.href)}
function resetData(){if(confirm("¿Borrar todos los datos de MOTION de este dispositivo?")){localStorage.removeItem("motionState");location.reload()}}
if(!state.theme)state.theme="olive";render();applyTheme();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js"));
