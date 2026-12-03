(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const WORDS = "ainda agora algum alto aprender ambiente antes apenas apoio aqui assim atenção atividade através bastante cada caminho capacidade casa cidade claro código começar comunidade conhecimento construir contexto continuar controle correto criatividade dados depois desafio desenvolver diferente digital direção disciplina descobrir eficiência energia escrever espaço experiência fazer foco forma funcionar futuro ganhar habilidade hoje ideia importante informação iniciar juntos leitura linguagem liberdade melhor mesmo método momento movimento mundo necessário novo objetivo observar oportunidade organização palavra pensamento pessoa prática precisão primeiro processo projeto qualidade quando rapidez realmente resultado rotina saber segurança sempre simples sistema solução sucesso tecnologia tempo trabalho transformar usar velocidade verdadeiro vida".split(" ");
  const QUOTES = [
    "A prática constante transforma pequenas ações em grandes resultados.",
    "A melhor maneira de aprender é construir, testar e melhorar.",
    "A tecnologia ganha valor quando resolve problemas reais das pessoas.",
    "Grandes projetos começam com curiosidade, foco e vontade de evoluir."
  ];
  const CODE = [
    "const greet = (name) => { return `Olá, ${name}!`; };",
    "function sum(a, b) { return a + b; }",
    "const users = items.filter((item) => item.active);",
    "for (let index = 0; index < 10; index++) { console.log(index); }"
  ];
  let mode="time", target="", started=false, finished=false, startAt=0, timerId=null, samples=[], errors=0, correct=0, lastSample=0, toastId;
  let remaining=30, customValue="", currentTheme="dark";
  const input=$("#typingInput"), text=$("#typingText");
  const random=(arr)=>arr[Math.floor(Math.random()*arr.length)];
  const makeWords=(count)=>{
    let list=Array.from({length:count},()=>random(WORDS));
    if($("#punctuation").checked) list=list.map((w,i)=>i%7===5?w+",":w).map((w,i)=>i===count-1?w+".":w);
    if($("#numbers").checked) list=list.map((w,i)=>i>0&&i%11===0?w+ " "+Math.floor(10+Math.random()*990):w);
    return list.join(" ");
  };
  function buildTarget(){
    if(mode==="custom") return customValue || "Digite seu próprio texto no campo abaixo e aplique para começar.";
    if(mode==="zen") return makeWords(180);
    if(mode==="words") return makeWords(Number($("#wordCount").value));
    return makeWords(100);
  }
  function setText(){
    text.innerHTML="";
    [...target].forEach((char,i)=>{const span=document.createElement("span");span.textContent=char;span.dataset.index=i;text.appendChild(span);});
    updateOverlay();
  }
  function updateOverlay(){ $("#typingWrap").classList.toggle("started",input.value.length>0); }
  function reset(){
    clearInterval(timerId); timerId=null; started=false;finished=false;errors=0;correct=0;samples=[];lastSample=0;
    remaining=mode==="time"?Number($("#duration").value):0;
    target=buildTarget();input.value="";input.disabled=false;input.maxLength=target.length;
    $("#typingWrap").classList.remove("started");setText();$("#resultPanel").classList.add("hidden");
    $("#liveWpm").textContent="0";$("#liveAccuracy").innerHTML='100<span class="unit">%</span>';
    $("#liveTimer").innerHTML=mode==="time"?remaining+'<span class="unit">s</span>':"∞";
    $("#liveChars").textContent="0/0";input.focus();
  }
  function begin(){
    if(started||finished)return;
    started=true;startAt=Date.now();lastSample=0;
    if(mode==="time") timerId=setInterval(tick,100);
  }
  function tick(){
    if(!started||finished)return;
    const elapsed=(Date.now()-startAt)/1000;
    remaining=Math.max(0,Number($("#duration").value)-elapsed);
    $("#liveTimer").innerHTML=Math.ceil(remaining)+'<span class="unit">s</span>';
    updateStats();
    const second=Math.floor(elapsed);
    if(second>lastSample){samples.push({t:second,wpm:calcWpm()});lastSample=second;}
    if(remaining<=0) finish();
  }
  function calcWpm(){const elapsed=Math.max((Date.now()-startAt)/60000,1/60);return Math.round((correct/5)/elapsed);}
  function updateStats(){
    const typed=input.value;let good=0,bad=0;
    for(let i=0;i<typed.length;i++){if(typed[i]===target[i])good++;else bad++;}
    correct=good;errors=bad;
    const accuracy=typed.length?Math.round(good/typed.length*100):100;
    $("#liveWpm").textContent=started?calcWpm():0;
    $("#liveAccuracy").innerHTML=accuracy+'<span class="unit">%</span>';
    $("#liveChars").textContent=good+"/"+bad;
  }
  function paint(){
    const typed=input.value;
    [...text.children].forEach((span,i)=>{
      span.className="";
      if(i<typed.length)span.classList.add(typed[i]===target[i]?"correct":"incorrect");
      if(i===typed.length)span.classList.add("current");
    });
    updateOverlay();
  }
  function finish(){
    if(finished)return;finished=true;started=false;clearInterval(timerId);timerId=null;input.disabled=true;
    const elapsed=Math.max((Date.now()-startAt)/1000,1), typed=input.value;
    const raw=Math.round((typed.length/5)/(elapsed/60)), accuracy=typed.length?Math.round(correct/typed.length*100):0;
    const wpm=Math.round((correct/5)/(elapsed/60));
    $("#resultWpm").textContent=wpm;$("#resultAccuracy").textContent=accuracy+"%";$("#resultRaw").textContent=raw;$("#resultChars").textContent=typed.length;
    $("#resultPanel").classList.remove("hidden");$("#resultPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
    const history=readHistory();history.unshift({date:new Date().toISOString(),wpm,raw,accuracy,chars:typed.length,mode,seconds:Math.round(elapsed)});
    localStorage.setItem("typeflow-history",JSON.stringify(history.slice(0,100)));
    drawChart();renderHistory();
  }
  function drawChart(){
    const canvas=$("#wpmChart"),ctx=canvas.getContext("2d"),ratio=window.devicePixelRatio||1,w=canvas.clientWidth,h=150;
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio);ctx.clearRect(0,0,w,h);
    const points=samples.length?samples:[{t:0,wpm:calcWpm()}];const max=Math.max(20,...points.map(p=>p.wpm))*1.2;
    ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue("--line");ctx.lineWidth=1;
    for(let i=1;i<=3;i++){const y=h-(i/4)*h;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,getComputedStyle(document.body).getPropertyValue("--accent"));grad.addColorStop(1,"transparent");
    ctx.beginPath();points.forEach((p,i)=>{const x=points.length===1?w/2:i/(points.length-1)*w,y=h-12-(p.wpm/max)*(h-24);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    ctx.beginPath();points.forEach((p,i)=>{const x=points.length===1?w/2:i/(points.length-1)*w,y=h-12-(p.wpm/max)*(h-24);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue("--accent");ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
  }
  function readHistory(){try{return JSON.parse(localStorage.getItem("typeflow-history")||"[]");}catch{return[];}}
  function renderHistory(){
    const data=readHistory(),summary=$("#historySummary"),list=$("#historyList");
    const avg=data.length?Math.round(data.reduce((a,b)=>a+b.wpm,0)/data.length):0,best=data.length?Math.max(...data.map(x=>x.wpm)):0,accuracy=data.length?Math.round(data.reduce((a,b)=>a+b.accuracy,0)/data.length):0;
    summary.innerHTML=[["SESSÕES",data.length],["MÉDIA WPM",avg],["MELHOR WPM",best]].map(([label,val])=>'<div class="summary-card"><span>'+label+'</span><strong>'+val+'</strong></div>').join("");
    if(!data.length){list.innerHTML='<div class="empty-state">Seu histórico aparecerá aqui depois do primeiro teste.</div>';return;}
    list.innerHTML=data.map(item=>'<div class="history-row"><div><strong>'+item.wpm+'</strong><small>'+new Date(item.date).toLocaleString("pt-BR")+'</small></div><div><strong>'+item.accuracy+'%</strong><small>Precisão</small></div><div><strong>'+item.raw+'</strong><small>Raw WPM</small></div><div><strong>'+item.chars+'</strong><small>Caracteres</small></div></div>').join("");
  }
  function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove("show"),2200);}
  function setMode(next){mode=next;$$(".mode-btn").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));$("#customBox").classList.toggle("hidden",mode!=="custom");$("#duration").closest(".setting-select").classList.toggle("hidden",mode!=="time");$("#wordCount").closest(".setting-select").classList.toggle("hidden",mode!=="words");reset();}
  input.addEventListener("input",()=>{
    if(finished)return;if(input.value.length>0)begin();
    if(mode==="zen"&&input.value.length>=target.length){target+= " "+makeWords(80);input.maxLength=target.length;[...target].slice(text.children.length).forEach((c,i)=>{const s=document.createElement("span");s.textContent=c;s.dataset.index=text.children.length;text.appendChild(s);});}
    paint();updateStats();
    if(mode!=="time"&&input.value.length>=target.length)finish();
    if(mode==="time"&&input.value.length>=target.length)finish();
  });
  $("#typingWrap").addEventListener("click",()=>input.focus());
  $("#restartBtn").addEventListener("click",reset);$("#resultAgain").addEventListener("click",reset);
  $$(".mode-btn").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
  $("#duration").addEventListener("change",reset);$("#wordCount").addEventListener("change",reset);
  $("#punctuation").addEventListener("change",reset);$("#numbers").addEventListener("change",reset);
  $("#applyCustom").addEventListener("click",()=>{customValue=$("#customText").value.trim();if(!customValue){showToast("Digite um texto antes de aplicar.");return;}setMode("custom");showToast("Texto personalizado aplicado.");});
  $("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");currentTheme=document.body.classList.contains("light")?"light":"dark";localStorage.setItem("typeflow-theme",currentTheme);if(!$("#resultPanel").classList.contains("hidden"))drawChart();});
  const savedTheme=localStorage.getItem("typeflow-theme");if(savedTheme==="light")document.body.classList.add("light");
  $$(".nav-link").forEach(btn=>btn.addEventListener("click",()=>{$$(".nav-link").forEach(b=>b.classList.toggle("active",b===btn));$("#testView").classList.toggle("hidden",btn.dataset.view!=="test");$("#historyView").classList.toggle("hidden",btn.dataset.view!=="history");if(btn.dataset.view==="history")renderHistory();}));
  $("#clearHistory").addEventListener("click",()=>{if(!readHistory().length)return; if(confirm("Deseja apagar todo o histórico deste navegador?")){localStorage.removeItem("typeflow-history");renderHistory();showToast("Histórico apagado.");}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&started){finish();}if(e.key==="Tab"&&document.activeElement===input){e.preventDefault();reset();}});
  window.addEventListener("resize",()=>{if(!$("#resultPanel").classList.contains("hidden"))drawChart();});
  renderHistory();setMode("time");
})();