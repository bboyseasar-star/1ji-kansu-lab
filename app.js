"use strict";

/* =========================================================
   1次関数ラボ  app.js
   - Grapher: 数学座標 ⇔ ピクセルのマッピング & 描画ユーティリティ
   - 各モジュール（lab / rate / find / system / apply / quiz）
   ========================================================= */

const COL = {
  axis:"#5a6890", grid:"#1f2742", grid2:"#161d33",
  ink:"#eaf0ff", blue:"#4d8dff", red:"#ff5d73",
  green:"#3ddc97", amber:"#ffc24b", purple:"#b07cff", muted:"#9aa7c7"
};

/* ---------- 共通グラフ描画クラス ---------- */
class Grapher{
  constructor(canvas, range=10){
    this.cv = canvas;
    this.ctx = canvas.getContext("2d");
    this.range = range;           // 表示範囲 ±range
    this.W = canvas.width;
    this.H = canvas.height;
    this.pad = 6;
  }
  // 数学座標→ピクセル
  px(x){ const s=(this.W-2*this.pad)/(2*this.range); return this.pad + (x+this.range)*s; }
  py(y){ const s=(this.H-2*this.pad)/(2*this.range); return this.pad + (this.range-y)*s; }

  clear(){ this.ctx.clearRect(0,0,this.W,this.H); }

  grid(){
    const c=this.ctx;
    c.lineWidth=1;
    for(let i=-this.range;i<=this.range;i++){
      c.strokeStyle = (i%5===0)?COL.grid:COL.grid2;
      c.beginPath(); c.moveTo(this.px(i),this.py(-this.range)); c.lineTo(this.px(i),this.py(this.range)); c.stroke();
      c.beginPath(); c.moveTo(this.px(-this.range),this.py(i)); c.lineTo(this.px(this.range),this.py(i)); c.stroke();
    }
    // 軸
    c.strokeStyle=COL.axis; c.lineWidth=2;
    c.beginPath(); c.moveTo(this.px(-this.range),this.py(0)); c.lineTo(this.px(this.range),this.py(0)); c.stroke();
    c.beginPath(); c.moveTo(this.px(0),this.py(-this.range)); c.lineTo(this.px(0),this.py(this.range)); c.stroke();
    // 原点・目盛り
    c.fillStyle=COL.muted; c.font="11px system-ui"; c.textAlign="center";
    const step = this.range>10?5:(this.range>6?2:1);
    for(let i=-this.range;i<=this.range;i+=step){
      if(i===0) continue;
      c.fillText(i, this.px(i), this.py(0)+14);
      c.textAlign="right";
      c.fillText(i, this.px(0)-6, this.py(i)+4);
      c.textAlign="center";
    }
    c.fillStyle=COL.muted; c.fillText("O", this.px(0)-10, this.py(0)+15);
    c.fillStyle=COL.muted; c.textAlign="left";
    c.fillText("x", this.px(this.range)-12, this.py(0)-8);
    c.fillText("y", this.px(0)+8, this.py(this.range)+14);
  }

  // y = a x + b の直線
  line(a,b,color,width=3,dash=null){
    const c=this.ctx;
    c.save();
    c.strokeStyle=color; c.lineWidth=width;
    if(dash) c.setLineDash(dash);
    const x1=-this.range, x2=this.range;
    c.beginPath();
    c.moveTo(this.px(x1), this.py(a*x1+b));
    c.lineTo(this.px(x2), this.py(a*x2+b));
    c.stroke();
    c.restore();
  }
  // 縦線 x = h
  vline(h,color,width=3){
    const c=this.ctx; c.strokeStyle=color; c.lineWidth=width;
    c.beginPath(); c.moveTo(this.px(h),this.py(-this.range)); c.lineTo(this.px(h),this.py(this.range)); c.stroke();
  }
  point(x,y,color,r=5,label=null){
    const c=this.ctx;
    c.fillStyle=color;
    c.beginPath(); c.arc(this.px(x),this.py(y),r,0,7); c.fill();
    c.strokeStyle="#0b0f1c"; c.lineWidth=2; c.stroke();
    if(label){
      c.fillStyle=COL.ink; c.font="bold 13px system-ui"; c.textAlign="left";
      c.fillText(label, this.px(x)+9, this.py(y)-9);
    }
  }
  // 傾きの三角形（x0 から横1, 縦a）
  slopeTri(a,b,x0){
    const c=this.ctx;
    const y0=a*x0+b, x1=x0+1, y1=a*x1+b;
    c.save();
    c.strokeStyle=COL.amber; c.lineWidth=2; c.setLineDash([5,4]);
    c.beginPath();
    c.moveTo(this.px(x0),this.py(y0));
    c.lineTo(this.px(x1),this.py(y0));
    c.lineTo(this.px(x1),this.py(y1));
    c.stroke();
    c.setLineDash([]);
    c.fillStyle=COL.amber; c.font="bold 12px system-ui"; c.textAlign="center";
    c.fillText("1", this.px(x0+0.5), this.py(y0)+(a>=0?15:-7));
    c.textAlign="left";
    c.fillText(fmtNum(a), this.px(x1)+5, this.py((y0+y1)/2)+4);
    c.restore();
  }
}

/* ---------- 数値整形 ---------- */
function fmtNum(n){
  if(Number.isInteger(n)) return ""+n;
  // 分数化を試みる（分母 1〜12）
  for(let d=2; d<=12; d++){
    const v=n*d;
    if(Math.abs(v-Math.round(v))<1e-9){
      const num=Math.round(v);
      const g=gcd(Math.abs(num),d);
      return (num<0?"-":"")+Math.abs(num)/g+"/"+d/g;
    }
  }
  return n.toFixed(2);
}
function gcd(a,b){ return b?gcd(b,a%b):a; }
function parseStrictFraction(s){
  s=(s||"").trim().replace(/[−－]/g,"-");
  if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) return Number(s);
  if(!/^[+-]?\d+\/[+-]?\d+$/.test(s)) return NaN;

  const [p,q]=s.split("/").map(Number);
  if(q===0 || Math.abs(q)===1 || gcd(Math.abs(p),Math.abs(q))!==1) return NaN;
  return p/q;
}
function fmtEq(a,b){
  let s="y = ";
  if(a===0) s+="0";
  else if(a===1) s+="x";
  else if(a===-1) s+="−x";
  else s+=fmtNum(a)+"x";
  if(b>0) s+=" + "+fmtNum(b);
  else if(b<0) s+=" − "+fmtNum(Math.abs(b));
  return s;
}

/* ---------- タブ切り替え ---------- */
const views = {};
document.querySelectorAll(".view").forEach(v=>views[v.id.replace("view-","")]=v);
function showView(name){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.querySelectorAll(".tabs button").forEach(b=>b.classList.remove("active"));
  views[name].classList.add("active");
  document.querySelector(`.tabs button[data-view="${name}"]`).classList.add("active");
  if(redraw[name]) redraw[name]();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.getElementById("tabs").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(b) showView(b.dataset.view);
});
document.querySelectorAll("[data-go]").forEach(el=>{
  el.addEventListener("click",()=>showView(el.dataset.go));
});

const redraw={};

/* =========================================================
   1) グラフ実験室
   ========================================================= */
(function labModule(){
  const g = new Grapher(document.getElementById("labCanvas"),10);
  const aS=document.getElementById("aSlider"), bS=document.getElementById("bSlider");
  const aO=document.getElementById("aOut"), bO=document.getElementById("bOut");
  const showTri=document.getElementById("showTri"), showBase=document.getElementById("showBase");
  const formula=document.getElementById("labFormula");
  const readout=document.getElementById("labReadout");
  const table=document.getElementById("labTable");
  const hint=document.getElementById("labHint");

  function draw(){
    const a=parseFloat(aS.value), b=parseFloat(bS.value);
    aO.textContent=fmtNum(a); bO.textContent=b;
    g.clear(); g.grid();
    if(showBase.checked) g.line(a,0,COL.muted,2,[6,5]);
    g.line(a,b,COL.blue,3);
    g.point(0,b,COL.amber,5);                 // 切片
    if(showTri.checked && a!==0) g.slopeTri(a,b,0);
    formula.textContent=fmtEq(a,b).replace("−","-");

    const dir = a>0?"右上がり（増加）":a<0?"右下がり（減少）":"水平（変化なし）";
    readout.innerHTML=`傾き <b>a=${fmtNum(a)}</b>　切片 <b>b=${b}</b><br>
      グラフは <b>${dir}</b>。xが1増えるとyは <b>${fmtNum(a)}</b> 変化。`;

    // 表（x=-2〜2）
    let r1="<tr><td>x</td>", r2="<tr><td>y</td>";
    for(let x=-2;x<=2;x++){ r1+=`<td>${x}</td>`; r2+=`<td>${fmtNum(a*x+b)}</td>`; }
    table.innerHTML=r1+"</tr>"+r2+"</tr>";

    hint.textContent = a===0
      ? "a=0 のときは定数関数。1次関数とは呼ばないよ。"
      : b===0 ? "b=0 のときは比例 y=ax。1次関数の特別な場合だね。"
      : "切片bを変えると、グラフが上下に平行移動するよ。";
  }
  aS.oninput=bS.oninput=showTri.onchange=showBase.onchange=draw;
  redraw.lab=draw;
  draw();
})();

/* =========================================================
   2) 変化の割合トレーナー
   ========================================================= */
(function rateModule(){
  const g=new Grapher(document.getElementById("rateCanvas"),10);
  let a,b,x1,x2;
  const fEl=document.getElementById("rateFunc"), x1El=document.getElementById("rateX1"), x2El=document.getElementById("rateX2");
  const dxIn=document.getElementById("dxIn"), dyIn=document.getElementById("dyIn"), rateIn=document.getElementById("rateIn");
  const res=document.getElementById("rateResult");

  function gen(){
    a=[-3,-2,-1,1,2,3][Math.floor(Math.random()*6)];
    b=Math.floor(Math.random()*9)-4;
    x1=Math.floor(Math.random()*5)-4;
    x2=x1+ (1+Math.floor(Math.random()*4));
    fEl.textContent=fmtEq(a,b).replace("−","-");
    x1El.textContent=x1; x2El.textContent=x2;
    dxIn.value=dyIn.value=rateIn.value=""; res.textContent=""; res.className="result";
    draw();
  }
  function draw(){
    g.clear(); g.grid();
    g.line(a,b,COL.blue,3);
    const y1=a*x1+b, y2=a*x2+b;
    // 増加量の三角形
    const c=g.ctx; c.save(); c.strokeStyle=COL.green; c.lineWidth=2; c.setLineDash([6,4]);
    c.beginPath(); c.moveTo(g.px(x1),g.py(y1)); c.lineTo(g.px(x2),g.py(y1)); c.lineTo(g.px(x2),g.py(y2)); c.stroke();
    c.setLineDash([]); c.restore();
    g.point(x1,y1,COL.amber,5,`(${x1}, ${fmtNum(y1)})`);
    g.point(x2,y2,COL.red,5,`(${x2}, ${fmtNum(y2)})`);
  }
  document.getElementById("rateCheck").onclick=()=>{
    const dx=x2-x1, dy=a*x2-(a*x1), rate=a;
    const isExactInteger = value => /^[+-]?\d+$/.test((value||"").trim());
    const udx=isExactInteger(dxIn.value) ? Number(dxIn.value) : NaN;
    const udy=isExactInteger(dyIn.value) ? Number(dyIn.value) : NaN;
    const ur=(rateIn.value||"").trim();
    const userRate=parseStrictFraction(ur);
    const okR = Number.isFinite(userRate) && Math.abs(userRate-rate)<1e-9;
    if(udx===dx && udy===dy && okR){
      res.textContent="✅ 正解！変化の割合はいつも傾き a と同じ。";
      res.className="result ok";
    }else{
      res.innerHTML=`❌ おしい。正しくは xの増加量=<b>${dx}</b>, yの増加量=<b>${fmtNum(dy)}</b>, 変化の割合=<b>${fmtNum(rate)}</b>`;
      res.className="result ng";
    }
  };
  document.getElementById("rateNew").onclick=gen;
  redraw.rate=draw;
  gen();
})();

/* =========================================================
   3) 式を求める道場
   ========================================================= */
(function findModule(){
  const g=new Grapher(document.getElementById("findCanvas"),10);
  const probEl=document.getElementById("findProblem");
  const aIn=document.getElementById("findA"), bIn=document.getElementById("findB");
  const preview=document.getElementById("findPreview");
  const res=document.getElementById("findResult");
  const sol=document.getElementById("findSolution");
  let cur=null, mode="point";

  function randInt(lo,hi){ return lo+Math.floor(Math.random()*(hi-lo+1)); }

  function gen(){
    let a,b;
    do{ a=[-3,-2,-1,1,2,3][randInt(0,5)]; b=randInt(-5,5); }while(false);
    let m = mode==="mix" ? (Math.random()<0.5?"point":"two") : mode;
    if(m==="point"){
      const x1=randInt(-4,4), y1=a*x1+b;
      cur={a,b,text:`傾きが <b>${fmtNum(a)}</b> で、点 <b>(${x1}, ${fmtNum(y1)})</b> を通る直線の式を求めなさい。`,
        sol:`傾きが ${fmtNum(a)} なので y=${fmtNum(a)}x+b。<br>点(${x1},${fmtNum(y1)})を代入：${fmtNum(y1)}=${fmtNum(a)}×${x1}+b → b=${b}。<br><b>${fmtEq(a,b).replace("−","-")}</b>`,
        pts:[[x1,y1]]};
    }else{
      let x1,x2; do{ x1=randInt(-4,3); x2=x1+randInt(1,5);}while(x2>5);
      const y1=a*x1+b, y2=a*x2+b;
      cur={a,b,text:`2点 <b>(${x1}, ${fmtNum(y1)})</b>、<b>(${x2}, ${fmtNum(y2)})</b> を通る直線の式を求めなさい。`,
        sol:`傾き a=(yの増加量)/(xの増加量)=(${fmtNum(y2)}−${fmtNum(y1)})/(${x2}−${x1})=${fmtNum(a)}。<br>y=${fmtNum(a)}x+b に (${x1},${fmtNum(y1)}) を代入 → b=${b}。<br><b>${fmtEq(a,b).replace("−","-")}</b>`,
        pts:[[x1,y1],[x2,y2]]};
    }
    probEl.innerHTML=cur.text;
    aIn.value=bIn.value=""; res.textContent=""; res.className="result";
    sol.className="solution"; sol.innerHTML=cur.sol;
    updatePreview(); draw(false);
  }
  function parseFrac(s){
    s=(s||"").trim().replace(/[−－]/g,"-");
    if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) return Number(s);
    if(!/^[+-]?\d+\/[+-]?\d+$/.test(s)) return NaN;

    const [p,q]=s.split("/").map(Number);
    if(q===0 || Math.abs(q)===1 || gcd(Math.abs(p),Math.abs(q))!==1) return NaN;
    return p/q;
  }
  function updatePreview(){
    const a=parseFrac(aIn.value), b=parseFrac(bIn.value);
    preview.textContent = `y = ${aIn.value||"a"}x + ${bIn.value||"b"}`;
  }
  function draw(showAns){
    g.clear(); g.grid();
    if(showAns) g.line(cur.a,cur.b,COL.green,3);
    cur.pts.forEach((p,i)=>g.point(p[0],p[1], i?COL.red:COL.amber,5,`(${p[0]}, ${fmtNum(p[1])})`));
  }
  aIn.oninput=bIn.oninput=updatePreview;
  document.getElementById("findCheck").onclick=()=>{
    const a=parseFrac(aIn.value), b=parseFrac(bIn.value);
    if(isNaN(a)||isNaN(b)){ res.textContent="aとbの両方を入力してね。"; res.className="result ng"; return; }
    if(Math.abs(a-cur.a)<1e-9 && Math.abs(b-cur.b)<1e-9){
      res.textContent=`✅ 正解！ ${fmtEq(cur.a,cur.b).replace("−","-")}`; res.className="result ok";
      draw(true);
    }else{
      res.textContent="❌ ちがうみたい。「解き方を見る」で確認しよう。"; res.className="result ng";
    }
  };
  document.getElementById("findReveal").onclick=()=>{ sol.classList.toggle("show"); draw(true); };
  document.getElementById("findNew").onclick=gen;
  document.querySelectorAll(".seg").forEach(s=>{
    s.onclick=()=>{ document.querySelectorAll(".seg").forEach(x=>x.classList.remove("active")); s.classList.add("active"); mode=s.dataset.mode; gen(); };
  });
  redraw.find=()=>draw(false);
  gen();
})();

/* =========================================================
   4) 連立方程式と交点
   ========================================================= */
(function sysModule(){
  const g=new Grapher(document.getElementById("sysCanvas"),10);
  const ia1=document.getElementById("ia1"), ib1=document.getElementById("ib1");
  const ia2=document.getElementById("ia2"), ib2=document.getElementById("ib2");
  const sa1=document.getElementById("sa1"), sb1=document.getElementById("sb1");
  const sa2=document.getElementById("sa2"), sb2=document.getElementById("sb2");
  const eq1=document.getElementById("eq1"), eq2=document.getElementById("eq2");
  const resEl=document.getElementById("sysResult");

  function draw(){
    const a1=parseFloat(ia1.value), b1=parseFloat(ib1.value);
    const a2=parseFloat(ia2.value), b2=parseFloat(ib2.value);
    sa1.textContent=fmtNum(a1); sb1.textContent=b1; sa2.textContent=fmtNum(a2); sb2.textContent=b2;
    eq1.textContent=fmtEq(a1,b1); eq2.textContent=fmtEq(a2,b2);
    g.clear(); g.grid();
    g.line(a1,b1,COL.blue,3);
    g.line(a2,b2,COL.red,3);
    if(Math.abs(a1-a2)<1e-9){
      resEl.innerHTML = Math.abs(b1-b2)<1e-9
        ? "2直線は <b>重なっている</b>（解は無数）。傾きも切片も同じだね。"
        : "2直線は <b>平行</b>で交わらない → 連立方程式の解は <b>なし</b>。傾きが等しいとき。";
    }else{
      const x=(b2-b1)/(a1-a2), y=a1*x+b1;
      g.point(x,y,COL.green,7,`(${fmtNum(x)}, ${fmtNum(y)})`);
      resEl.innerHTML=`交点 = 連立方程式の解：<b>x=${fmtNum(x)}, y=${fmtNum(y)}</b>`;
    }
  }
  [ia1,ib1,ia2,ib2].forEach(s=>s.oninput=draw);
  redraw.system=draw;
  draw();
})();

/* =========================================================
   5) 応用シミュレーター（エアコン運転モードと電気料金）
   ========================================================= */
(function applyModule(){
  const g=new Grapher(document.getElementById("applyCanvas"),10); // 後で自前スケールにするため未使用
  const cv=document.getElementById("applyCanvas"), ctx=cv.getContext("2d");
  const W=cv.width, H=cv.height;
  const teams={ eco:{rate:20,name:"節電"}, normal:{rate:25,name:"標準"}, powerful:{rate:30,name:"強"} };
  const baseFee=900, targetFee=1200;
  let team="eco", t=0, timer=null;
  const readout=document.getElementById("applyReadout");
  const eqEl=document.getElementById("applyEq");

  // 自前グラフ：x=0..maxX 時間, y=0..1200 円
  function maxX(){ return 16; }
  function X(x){ return 54 + x/maxX()*(W-74); }
  function Y(y){ return H-36 - y/targetFee*(H-60); }

  function frame(tNow){
    ctx.clearRect(0,0,W,H);
    // grid
    ctx.strokeStyle=COL.grid; ctx.lineWidth=1;
    for(let y=0;y<=targetFee;y+=100){ ctx.beginPath(); ctx.moveTo(X(0),Y(y)); ctx.lineTo(X(maxX()),Y(y)); ctx.stroke();
      ctx.fillStyle=COL.muted; ctx.font="11px system-ui"; ctx.textAlign="right"; ctx.fillText(y, X(0)-6, Y(y)+4); }
    const xstep=Math.max(1,Math.round(maxX()/8));
    for(let x=0;x<=maxX();x+=xstep){ ctx.strokeStyle=COL.grid2; ctx.beginPath(); ctx.moveTo(X(x),Y(0)); ctx.lineTo(X(x),Y(targetFee)); ctx.stroke();
      ctx.fillStyle=COL.muted; ctx.textAlign="center"; ctx.fillText(x, X(x), Y(0)+16); }
    // 軸ラベル
    ctx.fillStyle=COL.muted; ctx.textAlign="left"; ctx.fillText("今月ここまでの料金y(円)", X(0)-6, Y(targetFee)-8);
    ctx.fillText("使用時間x(時)", X(maxX())-64, Y(0)+30);
    // 目標料金ライン
    ctx.strokeStyle=COL.red; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(X(0),Y(targetFee)); ctx.lineTo(X(maxX()),Y(targetFee)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=COL.red; ctx.textAlign="left"; ctx.fillText("目標 1,200円", X(maxX())-88, Y(targetFee)-6);

    const r=teams[team].rate;
    const finishX=(targetFee-baseFee)/r;
    // 直線（描画ぶん）
    const drawX=Math.min(tNow, finishX);
    ctx.strokeStyle=COL.amber; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(X(0),Y(baseFee)); ctx.lineTo(X(drawX),Y(Math.min(targetFee,baseFee+r*drawX))); ctx.stroke();
    // 現在点
    const cy=Math.min(targetFee,baseFee+r*tNow);
    if(tNow>0){
      ctx.fillStyle=COL.green; ctx.beginPath(); ctx.arc(X(Math.min(tNow,finishX)),Y(cy),6,0,7); ctx.fill();
    }
    // 切片
    ctx.fillStyle=COL.amber; ctx.beginPath(); ctx.arc(X(0),Y(baseFee),5,0,7); ctx.fill();
    ctx.fillStyle=COL.ink; ctx.fillText("900円", X(0)+8, Y(baseFee)+4);
  }

  function update(){
    const selectedTeam=teams[team], r=selectedTeam.rate, finish=(targetFee-baseFee)/r;
    eqEl.textContent=`y = ${r}x + ${baseFee}`;
    readout.innerHTML=`<b>${selectedTeam.name}</b>（${r}円/時）<br>
      式：<b>y = ${r}x + ${baseFee}</b><br>
      1,200円まで：<b>${finish}時間</b>（${targetFee.toLocaleString()} − ${baseFee}）÷ ${r} = ${finish}`;
    frame(t);
  }
  function run(){
    if(timer) cancelAnimationFrame(timer);
    t=0; const finish=(targetFee-baseFee)/teams[team].rate;
    const start=performance.now();
    function step(now){
      t=(now-start)/1000* Math.max(1,finish/4); // 約4秒で完成
      if(t>=finish){ t=finish; frame(t); timer=null; readoutDone(); return; }
      frame(t); timer=requestAnimationFrame(step);
    }
    timer=requestAnimationFrame(step);
  }
  function readoutDone(){
    const selectedTeam=teams[team], finish=(targetFee-baseFee)/selectedTeam.rate;
    readout.innerHTML+=`<br><span style="color:var(--green)">🎉 到達！ ${finish}時間で1,200円</span>`;
  }
  document.querySelectorAll(".team").forEach(b=>{
    b.onclick=()=>{ document.querySelectorAll(".team").forEach(x=>x.classList.remove("active")); b.classList.add("active"); team=b.dataset.team; if(timer){cancelAnimationFrame(timer);timer=null;} t=0; update(); };
  });
  document.getElementById("simRun").onclick=run;
  document.getElementById("simReset").onclick=()=>{ if(timer){cancelAnimationFrame(timer);timer=null;} t=0; update(); };
  redraw.apply=update;
  update();
})();

/* =========================================================
   6) 確認テスト
   ========================================================= */
(function quizModule(){
  const quizData=[
    { q:"1次関数 y = 3x − 5 の傾きと切片の組み合わせは？",
      opts:["傾き3・切片−5","傾き−5・切片3","傾き3・切片5","傾き−3・切片−5"], ans:0,
      exp:"y=ax+b の a が傾き、b が切片。よって傾き3、切片−5。"},
    { q:"1次関数 y = −2x + 1 で、xが3増えるときyの増加量は？",
      opts:["−6","6","−2","3"], ans:0,
      exp:"yの増加量 = 傾き × xの増加量 = (−2)×3 = −6。"},
    { q:"2点 (1, 4)、(3, 10) を通る直線の傾きは？",
      opts:["3","2","6","1/3"], ans:0,
      exp:"傾き = (10−4)/(3−1) = 6/2 = 3。"},
    { q:"連立方程式の解とは、2直線のグラフの何にあたる？",
      opts:["交点","切片","傾き","y軸との交点"], ans:0,
      exp:"2直線の交点の座標が、連立方程式の共通の解になる。"},
    { q:"y = ax + b で a < 0 のとき、グラフはどうなる？",
      opts:["右下がりの直線","右上がりの直線","水平な直線","曲線"], ans:0,
      exp:"a<0 のとき、xが増えるとyは減少 → 右下がりの直線。"},
  ];
  const wrap=document.getElementById("quiz");
  quizData.forEach((it,i)=>{
    const opts=it.opts.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${o}</label>`).join("");
    wrap.insertAdjacentHTML("beforeend",
      `<div class="q-item" id="q${i}"><div class="q-text">第${i+1}問 <small>${it.q}</small></div>
       <div class="q-opts">${opts}</div><div class="q-feedback" id="fb${i}"></div></div>`);
  });
  document.getElementById("quizGrade").onclick=()=>{
    let score=0;
    quizData.forEach((it,i)=>{
      const sel=document.querySelector(`input[name="q${i}"]:checked`);
      const item=document.getElementById("q"+i), fb=document.getElementById("fb"+i);
      item.classList.remove("correct","wrong");
      if(sel && +sel.value===it.ans){ score++; item.classList.add("correct"); fb.textContent="◯ 正解！ "+it.exp; fb.className="q-feedback ok"; }
      else{ item.classList.add("wrong"); fb.textContent=`× 正解は「${it.opts[it.ans]}」。 ${it.exp}`; fb.className="q-feedback ng"; }
    });
    const s=document.getElementById("quizScore");
    s.textContent=`${score} / ${quizData.length} 点 ${score===5?"🏆 満点！":score>=3?"👍 その調子！":"📘 復習しよう"}`;
    s.style.color = score>=3?"var(--green)":"var(--amber)";
  };
})();
