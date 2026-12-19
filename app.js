// PROJECT SAIYAN — offline-first local database and app logic
"use strict";

const DB_NAME = "ProjectSaiyanDB";
const DB_VERSION = 1;
const STORES = ["workouts", "measurements", "nutrition", "hydration", "recovery", "settings"];
let db;

const muscleGroups = [
  ["chest","Chest"],["back","Back"],["shoulders","Shoulders"],["biceps","Biceps"],
  ["triceps","Triceps"],["forearms","Forearms"],["core","Core / Abs"],["glutes","Glutes"],
  ["quadriceps","Quadriceps"],["hamstrings","Hamstrings"],["calves","Calves"]
];

const rankTiers = [
  {min:1,max:5,classic:"Saiyan Initiate",rose:"Rising Saiyan",neutral:"Warrior Initiate"},
  {min:6,max:10,classic:"Saiyan Warrior",rose:"Radiant Warrior",neutral:"Warrior Adept"},
  {min:11,max:20,classic:"Elite Warrior",rose:"Super Saiyan Rose",neutral:"Elite Warrior"},
  {min:21,max:30,classic:"Super Saiyan",rose:"Rose Ascendant",neutral:"Ascendant Warrior"},
  {min:31,max:40,classic:"Super Saiyan 2",rose:"Eternal Radiance",neutral:"Ascended Warrior"},
  {min:41,max:50,classic:"Super Saiyan 3",rose:"Divine Radiance",neutral:"Master Warrior"},
  {min:51,max:75,classic:"God Ki",rose:"Divine Saiyan Rose",neutral:"God Ki"},
  {min:76,max:99,classic:"Super Saiyan Blue",rose:"Celestial Rose",neutral:"Azure Warrior"},
  {min:100,max:Infinity,classic:"Legendary Saiyan",rose:"Legendary Rose",neutral:"Legendary Warrior"}
];
const achievements = [
  {id:"first-workout",name:"First Battle",desc:"Complete your first workout",test:s=>s.workouts.length>=1},
  {id:"five-workouts",name:"Consistency Warrior",desc:"Complete five workouts",test:s=>s.workouts.length>=5},
  {id:"ten-workouts",name:"Limit Breaker",desc:"Complete ten workouts",test:s=>s.workouts.length>=10},
  {id:"hydration",name:"Hydration Master",desc:"Reach the daily water target",test:s=>s.water>=2500},
  {id:"recovery",name:"Recovery Protocol",desc:"Log a recovery session",test:s=>s.recovery.length>=1},
  {id:"check-in",name:"Self Knowledge",desc:"Save a progress check-in",test:s=>s.measurements.length>=1}
];

const plans = [
  {day:"Monday",name:"Push Day",subtitle:"Chest + Shoulders + Triceps",type:"Strength",groups:["chest","shoulders","triceps"],items:[["Machine chest press","2 × 8–12"],["Incline dumbbell press","2 × 8–12"],["Machine shoulder press","2 × 8–12"],["Lateral raise","2 × 12–15"],["Cable triceps pressdown","2 × 10–15"]]},
  {day:"Tuesday",name:"Zone 2 Conditioning",subtitle:"Easy cardio + mobility",type:"Cardio",groups:[],items:[["Swim, cycle or brisk walk","25–35 min easy pace"],["Gentle mobility","5–10 min optional"]]},
  {day:"Wednesday",name:"Lower Body + Core",subtitle:"Glutes + Quads + Hamstrings + Calves + Abs",type:"Strength",groups:["glutes","quadriceps","hamstrings","calves","core"],items:[["Leg press","2 × 8–12"],["Light Romanian deadlift","2 × 8–10"],["Hip thrust or glute bridge","2 × 10–12"],["Seated leg curl","2 × 10–15"],["Calf raise","2 × 10–15"],["Dead bug","2 × 8 each side"],["Plank","2 × 20–40 sec"]]},
  {day:"Thursday",name:"Active Recovery",subtitle:"Easy movement + mobility",type:"Recovery",groups:[],items:[["Easy swim or walk","20–30 min"],["Gentle mobility","5–10 min"]]},
  {day:"Friday",name:"Pull Day",subtitle:"Back + Biceps + Forearms",type:"Strength",groups:["back","biceps","forearms"],items:[["Lat pulldown","2 × 8–12"],["Seated cable row","2 × 8–12"],["Chest-supported row","2 × 8–12"],["Dumbbell or cable curl","2 × 10–12"],["Hammer curl","2 × 10–12"]]}
];

const meals = [
  [
    ["Breakfast","Oats, plain yogurt, banana and eggs","Oats 60 g, yogurt 200 g, 1 banana, 2 eggs"],
    ["Lunch","Chicken, rice and mixed vegetables","Chicken 180 g cooked, rice 150 g cooked, vegetables 200 g"],
    ["Snack","Tuna and wholegrain toast","1 tin tuna, 2 slices toast, fruit"],
    ["Dinner","Bean and lean beef chilli with potatoes","Lean beef 150 g, beans 150 g, potatoes 250 g"]
  ],
  [
    ["Breakfast","Greek-style yogurt, oats and apple","Yogurt 250 g, oats 60 g, 1 apple"],
    ["Lunch","Chicken and lentil bowl","Chicken 150 g, lentils 150 g cooked, vegetables"],
    ["Snack","Boiled eggs and fruit","2 eggs, 1 piece seasonal fruit"],
    ["Dinner","Sardines, potatoes and salad","1 tin sardines, potatoes 300 g, salad"]
  ],
  [
    ["Breakfast","Egg and cheese omelette with toast","3 eggs, modest cheese portion, 2 slices toast"],
    ["Lunch","Turkey or chicken pasta","Chicken 170 g, pasta 160 g cooked, tomato sauce"],
    ["Snack","Plain yogurt and banana","Yogurt 200 g, 1 banana"],
    ["Dinner","Beef, beans and sweet potato","Lean beef 150 g, beans 120 g, sweet potato 250 g"]
  ],
  [
    ["Breakfast","Overnight oats with yogurt","Oats 70 g, yogurt 200 g, seasonal fruit"],
    ["Lunch","Tuna and chickpea rice bowl","Tuna 1 tin, chickpeas 120 g, rice 130 g cooked"],
    ["Snack","Cottage cheese or yogurt and fruit","200 g dairy option, 1 fruit"],
    ["Dinner","Chicken, lentils and pasta","Chicken 150 g, lentils 120 g cooked, pasta 120 g cooked"]
  ]
];

const $ = (id) => document.getElementById(id);
const today = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0,10);
};
const dateLabel = (value) => new Date(value).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
const safeText = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function openDatabase() {
  return new Promise((resolve,reject) => {
    if (!("indexedDB" in window)) return reject(new Error("This browser does not support IndexedDB."));
    const request = indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      STORES.forEach(name => {
        if (!database.objectStoreNames.contains(name)) {
          const store = database.createObjectStore(name,{keyPath:"id",autoIncrement:true});
          store.createIndex("date","date",{unique:false});
        }
      });
    };
    request.onsuccess = () => { db=request.result; db.onversionchange=()=>db.close(); resolve(db); };
    request.onerror = () => reject(request.error);
  });
}
function saveRecord(storeName,data) {
  return new Promise((resolve,reject) => {
    if (!db || !STORES.includes(storeName)) return reject(new Error("Database is not ready."));
    const tx=db.transaction(storeName,"readwrite");
    const req=tx.objectStore(storeName).add(data);
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
function getRecords(storeName) {
  return new Promise((resolve,reject) => {
    if (!db || !STORES.includes(storeName)) return reject(new Error("Database is not ready."));
    const req=db.transaction(storeName,"readonly").objectStore(storeName).getAll();
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
function deleteRecord(storeName,id) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(storeName,"readwrite"); tx.objectStore(storeName).delete(id);
    tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error);
  });
}
async function setSetting(key,value) {
  const all=await getRecords("settings");
  const existing=all.find(x=>x.key===key);
  if(existing) {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction("settings","readwrite");
      tx.objectStore("settings").put({...existing,value});
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
    });
  } else await saveRecord("settings",{key,value});
}
async function getSetting(key,fallback=null) {
  return (await getRecords("settings")).find(x=>x.key===key)?.value ?? fallback;
}
async function awardXP(amount,reason) {
  const key=`xp-${today()}`;
  const awarded=await getSetting(key,[]);
  if(awarded.includes(reason)) return;
  awarded.push(reason);
  await setSetting(key,awarded);
  const total=Number(await getSetting("totalXP",0))+amount;
  await setSetting("totalXP",total);
  updateXP(total);
  renderJourney(total).catch(error=>console.warn("Journey display unavailable:",error));
}
function updateXP(total) {
  const level=Math.floor(total/100)+1;
  $("levelLabel").textContent=`LEVEL ${level}`;
  $("xpLabel").textContent=`${total} XP`;
}
function currentRank(level,theme="classic") {
  const tier=rankTiers.find(x=>level>=x.min && level<=x.max)||rankTiers[rankTiers.length-1];
  return tier[theme]||tier.classic;
}
async function renderJourney(total=null) {
  if(!$("rankTitle")) return;
  if(total===null) total=Number(await getSetting("totalXP",0));
  const level=Math.floor(total/100)+1, within=total%100;
  const theme=await getSetting("theme","classic");
  const [workouts,recovery,measurements,water]=await Promise.all([
    getRecords("workouts"),getRecords("recovery"),getRecords("measurements"),getRecords("hydration")
  ]);
  const todayWater=water.filter(x=>x.date===today()).reduce((sum,x)=>sum+(Number(x.ml)||0),0);
  const state={workouts,recovery,measurements,water:todayWater};
  const power=Math.max(0,Math.round(total+workouts.length*25+recovery.length*5));
  $("rankTitle").textContent=currentRank(level,theme);
  $("rankDescription").textContent=`Level ${level} · ${total} total XP. Keep training, recovering and showing up.`;
  $("powerLevel").textContent=`POWER LEVEL ${power.toLocaleString()}`;
  $("rankProgress").style.width=`${within}%`;
  $("rankCurrent").textContent=`LEVEL ${level}`;
  $("rankNext").textContent=`${100-within} XP to next level`;
  $("questBoard").innerHTML=`
    <div class="quest"><div><strong>Daily · Hydration Protocol</strong><small>${Math.min(todayWater,2500).toLocaleString()} / 2,500 ml</small></div><div class="quest-mini-track"><span style="width:${Math.min(100,todayWater/2500*100)}%"></span></div></div>
    <div class="quest"><div><strong>Weekly · Strength Training</strong><small>${workouts.filter(x=>x.completed&&x.type==="Strength"&&isThisWeek(x.date)).length} / 3 sessions</small></div><div class="quest-mini-track"><span style="width:${Math.min(100,workouts.filter(x=>x.completed&&x.type==="Strength"&&isThisWeek(x.date)).length/3*100)}%"></span></div></div>`;
  $("achievementStrip").innerHTML=achievements.map(a=>`<span class="achievement ${a.test(state)?"unlocked":""}" title="${a.desc}">${a.test(state)?"★":"◇"} ${a.name}</span>`).join("");
  if($("rankRoadmap")) $("rankRoadmap").innerHTML=rankTiers.map(t=>`<div class="rank-item ${level>=t.min&&level<=t.max?"current":""}"><span>${t[theme]||t.classic}</span><small>Lv. ${t.min}${Number.isFinite(t.max)?`–${t.max}`:"+"}</small></div>`).join("");
}
async function applyProfileGreeting() {
  const profile=await getSetting("profile",{});
  const name=(profile.name||"").trim();
  $("greeting").textContent=name?`Welcome back, ${name}. Ready to get stronger?`:"Your mission starts here.";
  const weight=Number(profile.weight)||null;
  if(weight && !((await getRecords("measurements")).length)) $("weightStat").textContent=`${weight} kg`;
  const goal=profile.goal||"recomposition";
  const calories=goal==="fat-loss"?2400:goal==="muscle"?2800:goal==="fitness"?2500:2600;
  const protein=goal==="muscle"?190:goal==="fat-loss"?185:190;
  $("targetCalories").textContent=`~${calories.toLocaleString()} kcal`;
  $("targetProtein").textContent=`~${protein} g`;
}
function showOnboarding(show=true) { $("onboarding").hidden=!show; }
async function finishOnboarding() {
  const age=Number($("onboardAge").value)||null, height=Number($("onboardHeight").value)||null;
  if(age!==null&&(age<13||age>100)){alert("Enter an age between 13 and 100, or leave it blank.");return;}
  if(height!==null&&(height<100||height>230)){alert("Enter a height between 100 and 230 cm, or leave it blank.");return;}
  const theme=document.querySelector('input[name="onboardTheme"]:checked')?.value||"classic";
  await setSetting("profile",{name:$("onboardName").value.trim(),age,height,weight:null,activity:"low",goal:$("onboardGoal").value,experience:$("onboardExperience").value,units:"metric",bodyType:$("onboardBodyType")?.value||"masculine"});
  await setSetting("theme",theme); await setSetting("animationIntensity",$("onboardIntensity").value);
  await setSetting("soundEffects",$("onboardSound").checked); await setSetting("reduceMotion",window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false);
  await setSetting("onboardingComplete",true); await applyAppearance(); await loadProfile(); await applyProfileGreeting(); showOnboarding(false);
}
async function previewTransformation(effect) {
  const labels={ssj:["SUPER SAIYAN","Golden aura awakened."],ssj2:["SUPER SAIYAN 2","Lightning surges through your aura."],rose:["SAIYAN ROSE","Divine rose energy unleashed."],level:["LEVEL UP!","Your power has increased."],achievement:["ACHIEVEMENT UNLOCKED","A new milestone is yours."],quest:["QUEST COMPLETE","Mission accomplished."]};
  const [title,caption]=labels[effect]||["BASE FORM","Ready when you are."];
  const box=$("transformationPreview"); box.className=`transformation-preview effect-${effect}`;
  $("previewTitle").textContent=title; $("previewCaption").textContent=caption;
  const intensity=await getSetting("animationIntensity","normal");
  if(intensity==="off"||intensity==="reduced"||await getSetting("reduceMotion",false)) box.classList.add("no-flash");
  if(await getSetting("soundEffects",false)) playPreviewTone(effect);
}
function playPreviewTone(effect) {
  try { const Ctx=window.AudioContext||window.webkitAudioContext; if(!Ctx)return; const ctx=new Ctx(); const osc=ctx.createOscillator(),gain=ctx.createGain(); osc.type="sine"; osc.frequency.value=effect==="rose"?660:effect==="ssj2"?520:440; gain.gain.setValueAtTime(.0001,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.045,ctx.currentTime+.03); gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.22); osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.23);osc.onended=()=>ctx.close(); } catch(e) { console.warn("Audio preview unavailable",e); }
}
function applyBodyType(type="masculine") {
  const value=["masculine","feminine","neutral"].includes(type)?type:"masculine";
  const tracker=document.querySelector(".body-tracker");
  if(tracker) tracker.dataset.bodyType=value;
  const choice=$("bodyTypeChoice"); if(choice) choice.value=value;
  ["Front","Back"].forEach(side=>{
    const image=$("body"+side+"Image");
    if(image) image.src=`./images/${value}-${side.toLowerCase()}.jpg`;
  });
}
async function applyAppearance() {
  const theme=await getSetting("theme","classic");
  document.body.dataset.theme=["classic","rose","neutral"].includes(theme)?theme:"classic";
  const profile=await getSetting("profile",{}); applyBodyType(profile.bodyType||"masculine");
  const reduce=Boolean(await getSetting("reduceMotion",false));
  document.body.classList.toggle("reduce-motion",reduce);
  const choice=document.querySelector(`input[name="themeChoice"][value="${theme}"]`);
  if(choice) choice.checked=true;
  if($("reduceMotion")) $("reduceMotion").checked=reduce;
  if($("animationIntensity")) $("animationIntensity").value=await getSetting("animationIntensity","normal");
  if($("soundEffects")) $("soundEffects").checked=Boolean(await getSetting("soundEffects",false));
}
async function loadProfile() {
  const profile=await getSetting("profile",{});
  $("profileName").value=profile.name||"";
  $("profileAge").value=profile.age||"";
  $("profileWeight").value=profile.weight||"";
  $("profileExperience").value=profile.experience||"beginner";
  $("profileUnits").value=profile.units||"metric";
  $("profileHeight").value=profile.height||"";
  $("profileActivity").value=profile.activity||"low";
  $("profileGoal").value=profile.goal||"recomposition";
  if($("profileBodyType")) $("profileBodyType").value=profile.bodyType||"masculine";
  await applyAppearance();
  await renderJourney();
  await applyProfileGreeting();
}
async function refreshHome() {
  const [water,workouts,measurements,xp]=await Promise.all([getRecords("hydration"),getRecords("workouts"),getRecords("measurements"),getSetting("totalXP",0)]);
  const todayWater=water.filter(x=>x.date===today()).reduce((sum,x)=>sum+x.ml,0);
  $("waterStat").textContent=`${todayWater.toLocaleString()} ml`;
  $("waterBar").style.width=`${Math.min(100,todayWater/2500*100)}%`;
  $("workoutStat").textContent=workouts.length;
  const latest=measurements.sort((a,b)=>b.date.localeCompare(a.date))[0];
  $("weightStat").textContent=latest?`${latest.weight} kg`:"—";
  $("todayText").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
  updateXP(xp);
  const day=new Date().getDay();
  const planIndex=day===0?0:Math.min(day-1,4);
  $("nextWorkoutTitle").textContent=plans[planIndex].name;
  $("nextWorkoutText").textContent=plans[planIndex].type==="Strength"?"Focus on smooth reps and leave 2–3 reps in reserve.":"Keep the pace comfortable; you should be able to talk.";
}
async function renderMuscleTracker() {
  const workouts=(await getRecords("workouts")).filter(x=>x.date && isThisWeek(x.date));
  const trained=new Set(workouts.flatMap(x=>x.muscleGroups||[]));
  $("muscleCoverage").textContent=`${trained.size} / 11 trained`;
  document.querySelectorAll(".body-zone").forEach(zone=>zone.classList.toggle("trained",trained.has(zone.dataset.muscle)));
  $("muscleLegend").innerHTML=muscleGroups.map(([key,label])=>`<div class="muscle-chip ${trained.has(key)?"trained":""}"><span class="muscle-dot"></span>${label}</div>`).join("");
}
function isThisWeek(dateString) {
  const d=new Date(`${dateString}T12:00:00`);
  const start=new Date(); start.setHours(0,0,0,0);
  start.setDate(start.getDate()-((start.getDay()+6)%7));
  const end=new Date(start); end.setDate(start.getDate()+7);
  return d>=start && d<end;
}
async function renderTraining() {
  const host=$("trainingContent");
  const savedToday = await getRecords("workouts");
  const completedPlans = new Set(savedToday.filter(x=>x.date===today() && x.completed).map(x=>x.plan));
  host.innerHTML=plans.map((plan,index)=>{ 
    const alreadyDone = completedPlans.has(plan.name);
    return `
    <article class="panel exercise-day">
      <h3>${plan.day} · ${plan.name} <span class="tag">${plan.type}</span></h3>
      <p class="session-summary">${plan.subtitle}</p>
      ${plan.groups.length?`<div class="session-groups">${plan.groups.map(group=>`<span>${muscleGroups.find(x=>x[0]===group)[1]}</span>`).join("")}</div>`:""}
      ${plan.items.map((item,i)=>`
        <div class="exercise">
          <div class="exercise-top"><span class="exercise-name">${item[0]}</span><span class="exercise-prescription">${item[1]}</span></div>
          <div class="exercise-inputs">
            <label>Sets<input type="number" min="1" max="10" value="2" data-ex="${index}-${i}" data-field="sets"></label>
            <label>Reps<input type="text" value="${item[1].split("×")[1]?.trim() || "—"}" data-ex="${index}-${i}" data-field="reps"></label>
            <label>Weight kg<input type="number" min="0" step="0.5" placeholder="0" data-ex="${index}-${i}" data-field="weight"></label>
          </div>
        </div>`).join("")}
      <label>Session notes<input id="notes-${index}" type="text" placeholder="How did the session feel?"></label>
      <button class="primary complete-workout" data-plan="${index}" ${alreadyDone?"disabled":""}>${alreadyDone?"Completed today ✓":`Save ${plan.name}${plan.groups.length?" · +50 XP":""}`}</button>
    </article>`;
  }).join("");
  host.querySelectorAll(".complete-workout:not(:disabled)").forEach(button=>button.addEventListener("click",()=>completeWorkout(Number(button.dataset.plan),button)));
  await renderMuscleTracker();
}
async function renderTrainingHistory() {
  const host=$("trainingHistory");
  const sessions=(await getRecords("workouts")).sort((a,b)=>{
    const dateCompare=(b.date||"").localeCompare(a.date||"");
    return dateCompare || (b.id||0)-(a.id||0);
  });
  $("historySessionCount").textContent=`${sessions.length} session${sessions.length===1?"":"s"}`;
  if(!sessions.length) {
    host.innerHTML="<p class='muted'>No saved workouts yet. Once you complete your first session, it will appear here permanently.</p>";
    return;
  }

  // Group sessions into Monday–Sunday calendar weeks.
  const groups=new Map();
  sessions.forEach(session=>{
    const d=new Date(`${session.date}T12:00:00`);
    const monday=new Date(d); monday.setDate(d.getDate()-((d.getDay()+6)%7));
    const key=monday.toISOString().slice(0,10);
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(session);
  });

  const weekLabel=(mondayKey)=>{
    const start=new Date(`${mondayKey}T12:00:00`);
    const end=new Date(start); end.setDate(start.getDate()+6);
    return `${dateLabel(start)} – ${end.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}`;
  };

  // Best logged working weight per exercise, based on numeric weight entries.
  const bestByExercise=new Map();
  sessions.forEach(session=>(session.exercises||[]).forEach(ex=>{
    const weight=Number(ex.weight);
    if(ex.name && Number.isFinite(weight) && weight>0) {
      const current=bestByExercise.get(ex.name);
      if(!current || weight>current.weight) bestByExercise.set(ex.name,{weight,date:session.date,plan:session.plan});
    }
  }));

  const weekHtml=[...groups.entries()].map(([week,sessionsInWeek])=>`
    <section class="history-week">
      <div class="history-week-head"><strong>Week of ${weekLabel(week)}</strong><span>${sessionsInWeek.length} session${sessionsInWeek.length===1?"":"s"}</span></div>
      ${sessionsInWeek.map(session=>`
        <details class="history-session">
          <summary>
            <span><strong>${safeText(session.plan||"Training session")}</strong><small>${dateLabel(session.date)} · ${(session.muscleGroups||[]).map(key=>muscleGroups.find(x=>x[0]===key)?.[1]||key).join(", ")||safeText(session.type||"Activity")}</small></span>
            <span class="history-chevron">＋</span>
          </summary>
          <div class="history-session-body">
            ${(session.exercises||[]).map(ex=>{
              const best=bestByExercise.get(ex.name);
              const weight=Number(ex.weight);
              const isBest=best && weight>0 && weight===best.weight && best.date===session.date;
              return `<div class="history-exercise">
                <div><strong>${safeText(ex.name)}</strong><small>${safeText(ex.sets||"—")} sets · ${safeText(ex.reps||"—")} reps</small></div>
                <div class="history-weight">${weight>0?`${weight} kg`:"Weight not logged"}${isBest?` <span class="best-mark">BEST</span>`:""}</div>
              </div>`;
            }).join("")}
            ${session.notes?`<p class="history-note">Note: ${safeText(session.notes)}</p>`:""}
          </div>
        </details>`).join("")}
    </section>`).join("");

  const progression=[...bestByExercise.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
  const progressionHtml=progression.length?`
    <div class="progression-block">
      <div class="section-head"><div><p class="eyebrow">PERSONAL BESTS</p><h4>Exercise progression</h4></div><span class="tag">${progression.length} exercises</span></div>
      <div class="history-best-grid">
        ${progression.map(([name,best])=>`<div class="history-best"><span>${safeText(name)}</span><strong>${best.weight} kg</strong><small>Logged ${dateLabel(best.date)}</small></div>`).join("")}
      </div>
      <p class="tiny muted">Personal bests use the highest numeric working weight you've logged for each exercise. Compare like-for-like equipment and technique.</p>
    </div>`:"<p class='muted tiny'>Log a working weight for an exercise to start building personal bests.</p>";

  host.innerHTML=progressionHtml+weekHtml;
}
async function completeWorkout(index,button) {
  button.disabled=true;
  try {
    // Re-check the database at click time as well, so a second tap or reload
    // cannot create another record for the same scheduled plan on the same day.
    const existing = await getRecords("workouts");
    if(existing.some(x=>x.date===today() && x.plan===plans[index].name && x.completed)) {
      button.textContent="Completed today ✓";
      await renderTraining();
      return;
    }
    const exercises=plans[index].items.map((item,i)=>{
      const get=(field)=>document.querySelector(`[data-ex="${index}-${i}"][data-field="${field}"]`)?.value ?? "";
      return {name:item[0],prescription:item[1],sets:get("sets"),reps:get("reps"),weight:get("weight")};
    });
    await saveRecord("workouts",{date:today(),plan:plans[index].name,type:plans[index].type,muscleGroups:plans[index].groups,exercises,notes:$(`notes-${index}`).value,completed:true});
    if(plans[index].type==="Strength") await awardXP(50,`workout-${index}`);
    button.textContent="Completed today ✓";
    await refreshHome(); await renderTraining(); await renderMuscleTracker(); await renderTrainingHistory();
  } catch(error) { alert(`Couldn't save workout: ${error.message}`); button.disabled=false; }
}
async function addWater(ml) {
  const total=(await getRecords("hydration")).filter(x=>x.date===today()).reduce((s,x)=>s+x.ml,0);
  if(total>=2500) return;
  await saveRecord("hydration",{date:today(),ml:Math.min(ml,2500-total)});
  const newTotal=total+Math.min(ml,2500-total);
  if(newTotal>=2500) await awardXP(10,"hydration-goal");
  await refreshHome();
}
function renderMeals() {
  const week=Number($("mealWeek").value);
  $("mealContent").innerHTML=meals[week].map((meal,i)=>`
    <article class="panel meal-card"><p class="eyebrow">MEAL ${i+1}</p><h4>${meal[0]}</h4><strong>${meal[1]}</strong><p class="meal-meta">${meal[2]}</p></article>`).join("");
}
async function renderRecoveryHistory() {
  const items=(await getRecords("recovery")).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,8);
  $("recoveryHistory").innerHTML=items.length?items.map(x=>`<div class="history-row"><div><strong>${safeText(x.activity)}</strong><small>${dateLabel(x.date)} · ${safeText(x.notes||"")}</small></div><strong>${x.minutes?`${x.minutes} min`:"—"}</strong></div>`).join(""):"<p class='muted'>No recovery sessions logged yet.</p>";
}
async function renderProgress() {
  const items=(await getRecords("measurements")).sort((a,b)=>b.date.localeCompare(a.date));
  const latest=items[0];
  $("latestWeight").textContent=latest?`${latest.weight} kg`:"—";
  $("latestWaist").textContent=latest?.waist?`Waist: ${latest.waist} cm`:"No waist measurement yet";
  $("weightHistory").innerHTML=items.length?items.slice(0,12).map(x=>`<div class="history-row"><div><strong>${x.weight} kg ${x.waist?`· ${x.waist} cm waist`:""}</strong><small>${dateLabel(x.date)} ${safeText(x.note||"")}</small></div></div>`).join(""):"<p class='muted'>No check-ins yet. Add your first measurement above.</p>";
}
async function exportBackup() {
  const backup={app:"PROJECT SAIYAN",version:1,exportedAt:new Date().toISOString(),data:{}};
  for(const name of STORES) backup.data[name]=await getRecords(name);
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a");
  a.href=url; a.download=`project-saiyan-backup-${today()}.json`; a.click(); URL.revokeObjectURL(url);
}
async function importBackup(file) {
  const parsed=JSON.parse(await file.text());
  if(parsed.app!=="PROJECT SAIYAN" || !parsed.data) throw new Error("This doesn't look like a PROJECT SAIYAN backup.");
  for(const name of STORES) if(!Array.isArray(parsed.data[name])) throw new Error(`Backup is missing ${name}.`);
  if(!confirm("Import this backup? Existing records in this app will be replaced.")) return;
  for(const name of STORES) {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(name,"readwrite"); tx.objectStore(name).clear();
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
    });
    for(const record of parsed.data[name]) {
      const copy={...record}; delete copy.id;
      await saveRecord(name,copy);
    }
  }
  await refreshAll();
  $("backupFeedback").textContent="Backup imported successfully.";
}
async function clearAllAppData() {
  const approved = confirm("This will permanently delete ALL PROJECT SAIYAN data on this device: workouts, measurements, nutrition, hydration, recovery and XP/settings. Export a backup first if you may want it later. Continue?");
  if(!approved) return;
  const confirmation = prompt('To confirm the complete reset, type DELETE');
  if(confirmation !== "DELETE") {
    $("backupFeedback").textContent = "Reset cancelled. No data was deleted.";
    return;
  }
  for(const name of STORES) {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(name,"readwrite");
      tx.objectStore(name).clear();
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error);
    });
  }
  await refreshAll();
  await renderTraining();
  $("backupFeedback").textContent = "All PROJECT SAIYAN data on this device has been cleared.";
}
async function refreshAll() {
  await refreshHome(); await renderProgress(); await renderRecoveryHistory(); await renderMuscleTracker(); await renderTrainingHistory();
}
function showTab(name) {
  document.querySelectorAll(".page").forEach(page=>page.classList.toggle("active",page.id===name));
  document.querySelectorAll(".tab").forEach(tab=>tab.classList.toggle("active",tab.dataset.tab===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
function bindEvents() {
  document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>showTab(tab.dataset.tab)));
  document.querySelectorAll("[data-goto]").forEach(button=>button.addEventListener("click",()=>showTab(button.dataset.goto)));
  $("addWater").addEventListener("click",()=>addWater(250));
  $("undoWater").addEventListener("click",async()=>{
    const entries=(await getRecords("hydration")).filter(x=>x.date===today()).sort((a,b)=>b.id-a.id);
    if(entries[0]) await deleteRecord("hydration",entries[0].id);
    await refreshHome();
  });
  $("mealWeek").addEventListener("change",renderMeals);
  $("saveNutrition").addEventListener("click",async()=>{
    const calories=Number($("caloriesInput").value),protein=Number($("proteinInput").value);
    if(!calories&&!protein){$("nutritionFeedback").textContent="Enter calories or protein first.";return;}
    await saveRecord("nutrition",{date:today(),calories:calories||0,protein:protein||0});
    $("nutritionFeedback").textContent="Today's nutrition totals saved.";
    await awardXP(5,"nutrition-log"); 
  });
  $("saveRecovery").addEventListener("click",async()=>{
    const minutes=Number($("recoveryMinutes").value)||0;
    await saveRecord("recovery",{date:today(),createdAt:new Date().toISOString(),activity:$("recoveryType").value,minutes,notes:$("recoveryNotes").value});
    $("recoveryFeedback").textContent="Recovery session saved.";
    $("recoveryMinutes").value=""; $("recoveryNotes").value="";
    await renderRecoveryHistory();
  });
  $("saveSleep").addEventListener("click",async()=>{
    const hours=Number($("sleepHours").value);
    if(!hours||hours>24){$("sleepFeedback").textContent="Enter a valid sleep duration.";return;}
    await saveRecord("recovery",{date:today(),createdAt:new Date().toISOString(),activity:"Sleep",minutes:Math.round(hours*60),notes:`${hours} hours`});
    $("sleepFeedback").textContent="Sleep logged.";
    await renderRecoveryHistory();
  });
  $("saveMeasurement").addEventListener("click",async()=>{
    const weight=Number($("weightInput").value),waist=Number($("waistInput").value)||null;
    if(!weight||weight<1){$("measurementFeedback").textContent="Enter a valid body weight.";return;}
    await saveRecord("measurements",{date:today(),weight,waist,note:$("measurementNote").value});
    $("measurementFeedback").textContent="Check-in saved.";
    $("weightInput").value="";$("waistInput").value="";$("measurementNote").value="";
    await awardXP(10,"measurement-log"); await renderProgress(); await refreshHome();
  });
  $("exportData").addEventListener("click",()=>exportBackup().catch(e=>alert(e.message)));
  $("resetData").addEventListener("click",()=>clearAllAppData().catch(e=>alert(`Couldn't reset data: ${e.message}`)));
  $("importData").addEventListener("change",async(event)=>{
    const file=event.target.files[0]; if(!file)return;
    try{await importBackup(file);}catch(error){$("backupFeedback").textContent=error.message;}
    event.target.value="";
  });
  $("bodyTypeChoice").addEventListener("change",async e=>{
    const value=e.target.value;
    const profile=await getSetting("profile",{});
    profile.bodyType=value;
    await setSetting("profile",profile);
    if($("profileBodyType")) $("profileBodyType").value=value;
    applyBodyType(value);
  });
  $("saveProfile").addEventListener("click",async()=>{
    const age=Number($("profileAge").value)||null, height=Number($("profileHeight").value)||null;
    if(age!==null&&(age<13||age>100)){ $("profileFeedback").textContent="Enter an age between 13 and 100."; return; }
    if(height!==null&&(height<100||height>230)){ $("profileFeedback").textContent="Enter a height between 100 and 230 cm."; return; }
    await setSetting("profile",{...(await getSetting("profile",{})),name:$("profileName").value.trim(),age,height,weight:Number($("profileWeight").value)||null,experience:$("profileExperience").value,units:$("profileUnits").value,activity:$("profileActivity").value,goal:$("profileGoal").value,bodyType:$("profileBodyType")?.value||"masculine"});
    applyBodyType($("profileBodyType")?.value||"masculine");
    await applyProfileGreeting();
    $("profileFeedback").textContent="Profile saved on this device."; applyBodyType($("profileBodyType")?.value||"masculine");
  });
  $("saveAppearance").addEventListener("click",async()=>{
    const theme=document.querySelector('input[name="themeChoice"]:checked')?.value||"classic";
    await setSetting("theme",theme);
    await setSetting("reduceMotion",$("reduceMotion").checked);
    await setSetting("animationIntensity",$("animationIntensity").value);
    await setSetting("soundEffects",$("soundEffects").checked);
    await applyAppearance(); await renderJourney();
    $("appearanceFeedback").textContent="Transformation settings saved.";
  });
  $("finishOnboarding").addEventListener("click",()=>finishOnboarding().catch(e=>alert(`Couldn't save profile: ${e.message}`)));
  document.querySelectorAll(".preview-effect").forEach(button=>button.addEventListener("click",()=>previewTransformation(button.dataset.effect)));
}
async function init() {
  try {
    await openDatabase();
  } catch(error) {
    document.body.insertAdjacentHTML("afterbegin",`<div style="padding:12px;background:#552b25;color:white">Database couldn't start: ${safeText(error.message)}. Open the app through VS Code Live Server (localhost) or an HTTPS address, not by opening the file directly.</div>`);
    console.error("IndexedDB startup failed:",error);
    return;
  }
  try {
    bindEvents();
    await loadProfile();
    await renderTraining();
    renderMeals();
    await refreshAll();
    if(!(await getSetting("onboardingComplete",false))) showOnboarding(true);
    if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")) {
      navigator.serviceWorker.register("./sw.js").catch(error=>console.warn("Offline setup unavailable:",error));
    }
  } catch(error) {
    document.body.insertAdjacentHTML("afterbegin",`<div style="padding:12px;background:#552b25;color:white">App setup error: ${safeText(error.message)}. The database opened, but part of the interface failed to load. Check the browser console for details.</div>`);
    console.error("App interface startup failed:",error);
  }
}
document.addEventListener("DOMContentLoaded",init);
