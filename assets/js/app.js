(() => {
"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const WORDS = "agora ainda algum alto aprender ambiente antes apenas apoio aqui assim atenção atividade através bastante cada caminho capacidade casa cidade claro código começar comunidade conhecimento construir contexto continuar controle correto criatividade dados depois desafio desenvolver diferente digital direção disciplina descobrir eficiência energia escrever espaço experiência fazer foco forma funcionar futuro ganhar habilidade hoje ideia importante informação iniciar juntos leitura linguagem liberdade melhor mesmo método momento movimento mundo necessário novo objetivo observar oportunidade organização palavra pensamento pessoa prática precisão primeiro processo projeto qualidade quando rapidez realmente resultado rotina saber segurança sempre simples sistema solução sucesso tecnologia tempo trabalho transformar usar velocidade verdadeiro vida usuário servidor rede pacote sistema memória teclado função variável objeto método classe arquivo rotina comando terminal janela processo acesso banco consulta serviço máquina aplicação endereço recurso resposta teste programa interface desenvolver estudar aprender resolver criar revisar analisar configurar instalar integrar manter melhorar desempenho conexão controle ambiente plataforma usuário público documento serviço recurso original".split(" ");
const QUOTES = [
"A prática constante transforma pequenas ações em grandes resultados.",
"A melhor maneira de aprender é construir, testar e melhorar.",
"A tecnologia ganha valor quando resolve problemas reais das pessoas.",
"Grandes projetos começam com curiosidade, foco e vontade de evoluir.",
"Precisão e consistência constroem velocidade de forma sustentável.",
"Aprender algo novo exige paciência, curiosidade e prática diária."
];
const SNIPPETS = {
  "javascript": [
    "const greet = (name) => { return `Olá, ${name}!`; };",
    "function sum(a, b) { return a + b; }",
    "const users = items.filter((item) => item.active);",
    "for (let index = 0; index < 10; index++) { console.log(index); }",
    "const response = await fetch('/api/v1/status');",
    "if (isReady && hasPermission) { startService(); }"
  ],
  "typescript": [
    "interface User { id: number; name: string; active: boolean; }",
    "type Status = 'pending' | 'active' | 'done';",
    "function identity<T>(value: T): T { return value; }",
    "const total: number = items.reduce((sum, item) => sum + item.price, 0);",
    "async function loadUser(id: number): Promise<User> { return api.get(id); }"
  ],
  "python": [
    "def greet(name):\n    return f'Olá, {name}!'",
    "users = [user for user in records if user.active]",
    "for index, item in enumerate(items):\n    print(index, item)",
    "class User:\n    def __init__(self, name):\n        self.name = name",
    "response = requests.get('/api/v1/status', timeout=10)"
  ],
  "java": [
    "public int sum(int left, int right) { return left + right; }",
    "List<String> names = users.stream().map(User::name).toList();"
  ],
  "php": [
    "function greet(string $name): string { return \"Olá, {$name}!\"; }",
    "$activeUsers = array_filter($users, fn($user) => $user['active']);"
  ],
  "c": [
    "int sum(int left, int right) { return left + right; }",
    "for (int index = 0; index < count; index++) { printf(\"%d\\n\", index); }"
  ],
  "cpp": [
    "auto sum = [](int left, int right) { return left + right; };",
    "std::vector<int> active; for (const auto& item : items) { active.push_back(item.id); }"
  ],
  "csharp": [
    "public static int Sum(int left, int right) => left + right;",
    "var activeUsers = users.Where(user => user.IsActive).ToList();"
  ],
  "html": [
    "<main class=\"container\">\n  <h1>Olá, mundo!</h1>\n</main>",
    "<button type=\"button\" aria-label=\"Salvar\">Salvar</button>",
    "<form action=\"/login\" method=\"post\">\n  <input name=\"email\" type=\"email\">\n</form>"
  ],
  "css": [
    ".card { display: flex; gap: 1rem; border-radius: 12px; }",
    "@media (max-width: 768px) { .layout { grid-template-columns: 1fr; } }"
  ],
  "sql": [
    "SELECT name, email FROM users WHERE active = TRUE ORDER BY name;",
    "UPDATE typing_results SET verified = TRUE WHERE id = $1;"
  ],
  "bash": [
    "for file in *.txt; do printf '%s\\n' \"$file\"; done",
    "grep -R \"TODO\" ./src --include='*.js'"
  ],
  "powershell": [
    "Get-ChildItem -Filter '*.txt' | ForEach-Object { $_.Name }",
    "Get-Process | Where-Object { $_.CPU -gt 10 }"
  ],
  "json": [
    "{\"name\":\"Typeflow\",\"active\":true,\"languages\":[\"pt-BR\",\"en\"]}",
    "{\"result\":{\"wpm\":72,\"accuracy\":98.5},\"verified\":false}"
  ]
};
let mode="time", target="", started=false, finished=false, startAt=0, timerId=null, samples=[], lastSecond=0, sampleCounts={typed:0,correct:0}, remaining=30, customText="", tabArmed=false;
const input=$("#typingInput"), display=$("#typingText");
const engine=window.TypeflowEngine;
const pick=(list)=>list[Math.floor(Math.random()*list.length)];
const escapeHtml=(value)=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
function makeWords(count){
 let result=Array.from({length:count},()=>pick(WORDS));
 if($("#punctuation").checked) result=result.map((word,i)=>i%8===6?word+",":word);
 if($("#numbers").checked) result=result.map((word,i)=>i>0&&i%10===0?word+" "+String(10+Math.floor(Math.random()*990)):word);
 if(result.length) result[result.length-1]+=".";
 return result.join(" ");
}
function buildTarget(){
 if(mode==="words"){
  const selected=$("#wordCount").value;
  const custom=Math.floor(Number($("#customWordCount").value));
  const count=selected==="custom"?Math.max(1,Math.min(1000,custom||150)):Number(selected);
  if(selected==="custom")$("#customWordCount").value=String(count);
  return makeWords(count);
 }
 if(mode==="quote") return pick(QUOTES);
 if(mode==="code") return pick(SNIPPETS[$("#codeLanguage").value]||SNIPPETS.javascript);
 if(mode==="custom") return customText;
 if(mode==="zen") return makeWords(1200);
 return makeWords(1200);
}
function renderTarget(){
 display.innerHTML="";
 Array.from(target).forEach((character,index)=>{const span=document.createElement("span");span.textContent=character;span.dataset.index=String(index);display.appendChild(span);});
 updateStartOverlay();
}
function updateStartOverlay(){ $("#typingArea").classList.toggle("started",input.value.length>0); }
function elapsedSeconds(){return started||finished?Math.max(0,(Date.now()-startAt)/1000):0;}
function counts(){return engine.count(target,input.value);}
function wpmStats(){
 return engine.rates(counts(),elapsedSeconds());
}
function updateMetrics(){
 const c=counts(),w=wpmStats();
 $("#liveWpm").textContent=started?w.net:"0";
 $("#liveRaw").textContent=started?w.raw:"0";
 $("#liveAccuracy").innerHTML=Math.round(c.accuracy)+'<small>%</small>';
 $("#liveTimer").innerHTML=mode==="time"?Math.max(0,Math.ceil(remaining))+"<small>s</small>":(started?Math.floor(elapsedSeconds())+"<small>s</small>":"∞");
}
function paintInput(){
 const value=input.value;
 const characters=Array.from(value),targetCharacters=Array.from(target);
 [...display.children].forEach((span,index)=>{
  span.className="";
  if(index<characters.length) span.classList.add(characters[index]===targetCharacters[index]?"correct":"incorrect");
  if(index===characters.length) span.classList.add("current");
 });
 updateStartOverlay();updateMetrics();
}
function restart(){
 clearInterval(timerId);timerId=null;started=false;finished=false;tabArmed=false;samples=[];lastSecond=0;sampleCounts={typed:0,correct:0};remaining=Number($("#duration").value);
 target=buildTarget();input.value="";input.disabled=mode==="custom"&&!target;input.maxLength=target.length;
 $("#resultPanel").classList.add("hidden");renderTarget();updateMetrics();
 $("#modeHint").textContent=mode==="time"?"O cronômetro começa na primeira tecla":mode==="zen"?"Sem cronômetro · esc encerra a sessão":mode==="custom"?"Texto personalizado · fora de rankings":"O teste termina quando o texto for concluído";
 if(!input.disabled)input.focus();
}
function start(){
 if(started||finished)return;
 if(!target)return;
 started=true;startAt=Date.now();lastSecond=0;sampleCounts={typed:0,correct:0};
 timerId=setInterval(tick,100);
}
function tick(){
 if(!started||finished)return;
 const elapsed=elapsedSeconds();
 const currentSecond=Math.floor(elapsed);
 if(currentSecond>lastSecond){
  const current=counts();
  recordSample(current,currentSecond-lastSecond);
  lastSecond=currentSecond;
 }
 if(mode==="time")remaining=Math.max(0,Number($("#duration").value)-elapsed);
 updateMetrics();
 if(mode==="time"&&remaining<=0) finish();
 if(mode==="zen"&&input.value.length>=target.length-100)extendZenTarget();
}
function recordSample(current,seconds){
 if(seconds<=0)return;
 const typed=current.typed-sampleCounts.typed,correct=current.correct-sampleCounts.correct;
 samples.push({second:lastSecond+seconds,wpm:engine.rates({typed,correct,accuracy:0},seconds).net});
 sampleCounts={typed:current.typed,correct:current.correct};
}
function extendZenTarget(){
 target+=" "+makeWords(1200);
 const previousLength=display.childElementCount;
 Array.from(target).slice(previousLength).forEach((character,index)=>{
  const span=document.createElement("span");span.textContent=character;span.dataset.index=String(previousLength+index);display.appendChild(span);
 });
 input.maxLength=target.length;
}
function finish(){
 if(finished)return;
 if(!started){showToast("Digite pelo menos um caractere para concluir o teste.");return;}
 const seconds=Math.max(elapsedSeconds(),0.1);
 const finalCounts=counts();
 const tail=seconds-lastSecond;
 if(tail>0.05)recordSample(finalCounts,tail);
 finished=true;started=false;clearInterval(timerId);timerId=null;input.disabled=true;
 const c=counts(),finalRates=engine.rates(c,seconds),raw=finalRates.raw,net=finalRates.net;
 const summary=engine.summarize(samples),peak=summary.peak||net,consistency=summary.consistency;
 $("#resultWpm").textContent=String(net);$("#resultAccuracy").textContent=Math.round(c.accuracy)+"%";$("#resultConsistency").textContent=consistency+"%";$("#resultPeak").textContent=String(peak);
 $("#resultCorrect").textContent=String(c.correct);$("#resultErrors").textContent=String(c.errors);$("#resultChars").textContent=String(c.typed);$("#resultTime").textContent=seconds.toFixed(1)+" s";$("#resultRaw").textContent=String(raw);
 renderWeakKeys(c.weak);$("#resultPanel").classList.remove("hidden");drawChart();saveResult({date:new Date().toISOString(),mode,wpm:net,raw,accuracy:Math.round(c.accuracy),consistency,peak,correct:c.correct,errors:c.errors,chars:c.typed,seconds:Number(seconds.toFixed(1))});
 const scrollBehavior=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
 $("#resultPanel").scrollIntoView({behavior:scrollBehavior,block:"nearest"});renderHistory();
}
function renderWeakKeys(weak){
 const list=Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,8);
 $("#weakKeys").innerHTML=list.length?list.map(([key,count])=>'<span class="key-chip">'+escapeHtml(key)+'<b>'+count+'</b></span>').join(""):'<span class="muted">Nenhum erro nesta sessão. Excelente!</span>';
}
function drawChart(){
 const canvas=$("#wpmChart"),ctx=canvas.getContext("2d"),ratio=window.devicePixelRatio||1,width=Math.max(280,canvas.clientWidth),height=175;
 canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
 const series=samples.length?samples:[{second:0,wpm:0}],max=Math.max(20,...series.map(p=>p.wpm))*1.2;
 const color=getComputedStyle(document.body).getPropertyValue("--accent").trim(),grid=getComputedStyle(document.body).getPropertyValue("--line").trim(),muted=getComputedStyle(document.body).getPropertyValue("--muted").trim();
 ctx.strokeStyle=grid;ctx.lineWidth=1;
 for(let i=1;i<=4;i++){const y=height-i*height/5;ctx.beginPath();ctx.moveTo(24,y);ctx.lineTo(width-5,y);ctx.stroke();}
 ctx.fillStyle=muted;ctx.font='9px "DM Mono"';ctx.fillText("WPM",1,11);
 const points=series.map((p,i)=>({x:24+(series.length===1?0:i/(series.length-1)*(width-34)),y:height-14-(p.wpm/max)*(height-32)}));
 if(points.length){
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
  points.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();});
 }
}
function getHistory(){
 try{
  const val=JSON.parse(localStorage.getItem("typeflow-history")||"[]");
  return Array.isArray(val)?val.filter((entry)=>entry&&typeof entry==="object"&&Number.isFinite(Number(entry.wpm))&&Number.isFinite(Number(entry.accuracy))&&typeof entry.date==="string").slice(0,100):[];
 }catch{return[];}
}
function saveResult(entry){const list=getHistory();list.unshift(entry);try{localStorage.setItem("typeflow-history",JSON.stringify(list.slice(0,100)));}catch{showToast("Não foi possível salvar o histórico neste navegador.");}}
function renderHistory(){
 const list=getHistory(),summary=$("#historySummary"),container=$("#historyList");
 const average=list.length?Math.round(list.reduce((s,x)=>s+(Number(x.wpm)||0),0)/list.length):0,best=list.length?Math.max(...list.map(x=>Number(x.wpm)||0)):0,tests=list.length;
 summary.innerHTML=[["SESSÕES",tests],["MÉDIA WPM",average],["MELHOR WPM",best]].map(([label,value])=>'<div class="history-stat"><span>'+label+'</span><strong>'+value+'</strong></div>').join("");
 if(!list.length){container.innerHTML='<div class="empty-history">Faça seu primeiro teste para começar a construir seu histórico.</div>';return;}
 container.innerHTML=list.slice(0,12).map(item=>{
  const date=new Date(item.date).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
  return '<div class="history-row"><div><strong>'+escapeHtml(item.wpm)+' WPM</strong><small>'+escapeHtml(date)+'</small></div><div><strong>'+escapeHtml(item.accuracy)+'%</strong><small>Precisão</small></div><div><strong>'+escapeHtml(item.consistency||0)+'%</strong><small>Consistência</small></div><div><strong>'+escapeHtml(item.mode||"")+'</strong><small>Modo</small></div><div><strong>'+escapeHtml(item.seconds||0)+' s</strong><small>Duração</small></div></div>';
 }).join("");
}
function showToast(message){const node=$("#toast");node.textContent=message;node.classList.add("show");clearTimeout(showToast.timeout);showToast.timeout=setTimeout(()=>node.classList.remove("show"),2300);}
function setMode(next){
 mode=next;$$(".mode-button").forEach(button=>button.classList.toggle("active",button.dataset.mode===mode));
 $(".time-setting").classList.toggle("hidden",mode!=="time");$(".words-setting").classList.toggle("hidden",mode!=="words");$(".code-setting").classList.toggle("hidden",mode!=="code");
 $("#customWordSetting").classList.toggle("hidden",mode!=="words"||$("#wordCount").value!=="custom");
 $("#customPanel").classList.toggle("hidden",mode!=="custom");
 restart();
}
input.addEventListener("input",()=>{
 if(finished)return;
 if(Array.from(input.value).length&&!started)start();
 paintInput();
 if(mode==="zen"&&input.value.length>=target.length-100)extendZenTarget();
 if(mode!=="zen"&&Array.from(input.value).length>=Array.from(target).length)finish();
});
input.addEventListener("paste",(event)=>{
 if(mode!=="custom"){event.preventDefault();showToast("Cole textos somente no modo Personalizado.");}
});
input.addEventListener("beforeinput",(event)=>{
 if(mode!=="custom"&&event.inputType==="insertFromPaste")event.preventDefault();
});
$("#typingArea").addEventListener("click",()=>input.focus());
$("#restartButton").addEventListener("click",restart);$("#againButton").addEventListener("click",restart);
$$(".mode-button").forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.mode)));
$$("[data-launch-mode]").forEach(button=>button.addEventListener("click",()=>{setMode(button.dataset.launchMode);const behavior=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";$("#teste").scrollIntoView({behavior});}));
$("#duration").addEventListener("change",restart);$("#wordCount").addEventListener("change",()=>{setMode(mode);});$("#customWordCount").addEventListener("change",restart);$("#codeLanguage").addEventListener("change",restart);
$("#punctuation").addEventListener("change",restart);$("#numbers").addEventListener("change",restart);
$("#applyCustom").addEventListener("click",()=>{
 const value=$("#customText").value.trim();
 if(value.length<10){showToast("Insira um texto com pelo menos 10 caracteres.");return;}
 customText=value;setMode("custom");showToast("Seu texto está pronto para praticar.");
});
$("#closeCustom").addEventListener("click",()=>{setMode("time");});
$("#themeSelect").addEventListener("change",()=>{
 document.body.classList.remove("theme-paper","theme-ocean","theme-sakura");
 const theme=$("#themeSelect").value;if(theme!=="dark")document.body.classList.add("theme-"+theme);
 try{localStorage.setItem("typeflow-theme",theme);}catch{}
 if(!$("#resultPanel").classList.contains("hidden"))drawChart();
});
const savedTheme=(()=>{try{return localStorage.getItem("typeflow-theme")||"dark";}catch{return"dark";}})();
$("#themeSelect").value=["dark","paper","ocean","sakura"].includes(savedTheme)?savedTheme:"dark";
if(savedTheme!=="dark")document.body.classList.add("theme-"+savedTheme);
$("#clearHistory").addEventListener("click",()=>{
 if(!getHistory().length)return;
 if(confirm("Deseja apagar o histórico salvo neste navegador?")){localStorage.removeItem("typeflow-history");renderHistory();showToast("Histórico apagado.");}
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&started){finish();return;}
 if(event.key==="Tab"&&document.activeElement===input){event.preventDefault();tabArmed=true;return;}
 if(tabArmed){tabArmed=false;if(event.key==="Enter"){event.preventDefault();restart();}}
});
window.addEventListener("resize",()=>{if(!$("#resultPanel").classList.contains("hidden"))drawChart();});
$("#year").textContent=String(new Date().getFullYear());
renderHistory();setMode("time");
})();