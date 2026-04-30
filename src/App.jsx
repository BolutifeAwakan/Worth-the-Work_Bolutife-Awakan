import { useState, useRef, useCallback, useEffect } from "react";

const D={bg:"#0D0D0B",bg2:"#161614",bg3:"#1F1F1C",line:"#2C2C28",line2:"#3C3C38",line3:"#4C4C48",text:"#EDEAE2",muted:"#888880",faint:"#3E3E3A",gold:"#C9A84C",gold2:"#DDB95E",gp:"rgba(201,168,76,.09)",pass:"#A8D890",warn:"#E8C060",fail:"#E87070"};
const L={bg:"#F5F3EE",bg2:"#EEEAE4",bg3:"#E6E2DA",line:"#D0CCC2",line2:"#C0BBB0",line3:"#A8A29A",text:"#111110",muted:"#666660",faint:"#C8C4BC",gold:"#8C6D22",gold2:"#A07D30",gp:"rgba(140,109,34,.09)",pass:"#2A5A15",warn:"#6A4800",fail:"#7A1515"};
const SR="'Instrument Serif',Georgia,serif";
const SN="'DM Sans',system-ui,sans-serif";
const fmt=n=>Math.round(n).toLocaleString("en-NG");
const pn=s=>parseFloat((""+s).replace(/[^0-9.]/g,""))||0;

// 0=welcome,1-6=onboarding,7=income+hours,8=costs,9=rate reveal,10=brief,11=time,12=hard,13=value,14=context,15=result
const PROG=[0,2,6,10,14,18,22,26,36,50,60,67,74,81,88,100];

const QS=[
  {k:"name",t:"text",label:"What should I call you?",ph:"Your name"},
  {k:"business",t:"text",label:"And your business?",ph:"Business or studio name",opt:true},
  {k:"role",t:"chips",label:"How do you work?",opts:["Solo designer","Small studio","Agency","In-house"]},
  {k:"exp",t:"chips",label:"Years in practice?",opts:["1 to 3 years","4 to 7 years","8 or more years"]},
  {k:"discipline",t:"chips+",label:"Your main discipline?",opts:["Brand and identity","Product and UX","Campaign and print","Motion and digital","Multi-disciplinary"]},
  {k:"city",t:"chips",label:"Where are you based?",opts:["Lagos","Abuja","Accra","Nairobi","Johannesburg","Another city"]},
];

const DLV={brand:["Brand strategy","Logo system","Colour and typography","Brand guidelines","Collateral templates"],product:["UX audit","User flow redesign","UI design","Design system","Engineering handover"],campaign:["Creative strategy","Key visual development","Social media assets","OOH and print","Activation guide"],motion:["Motion style frames","Animation production","Title and transition design","Final export"],web:["Information architecture","Wireframes","Visual design","Component library","Developer handover"]};
const DKW={brand:["brand","logo","identity","rebrand"],product:["product","app","ux","ui","dashboard","saas"],campaign:["campaign","launch","ooh","social","advert"],motion:["motion","animation","video","reel"],web:["website","web","landing","ecommerce"]};
function detectDlvr(b){const bl=b.toLowerCase();const f=[];for(const[k,kws]of Object.entries(DKW))if(kws.some(w=>bl.includes(w)))f.push(...DLV[k]);return[...new Set(f)];}

const DIMS=[["Revenue impact","Will this directly affect their sales, fundraising, or ability to win customers?"],["Risk of failure","What does poor execution cost their business financially or reputationally?"],["Strategic importance","Is this central to what they are building, or a peripheral nice-to-have?"],["Client stage","Are they early-stage and budget-cautious, or funded and actively growing?"],["Your unique fit","Do you have specific experience, results, or strong portfolio depth in this area?"]];

const INSIGHTS=[
  {id:"global",label:"Global rate comparison",q:"Compare my hourly rate to designers at my level and discipline in London, New York, and other major markets. Use the exchange rates. Tell me precisely where I sit and what the gap means practically."},
  {id:"price",label:"Does this price feel right?",q:"Based on my brief, deliverables, experience, and project type, does my final price feel right for this market? Tell me if it is low, in the right range, or if I should be pricing higher, with specific reasons."},
  {id:"client",label:"How to defend this price",q:"I need to talk to a client about this project price. Give me specific language to frame and defend this number, based on my actual positioning and this brief."},
  {id:"revenue",label:"Annual revenue implication",q:"Based on my rate, monthly billable hours, and income target, what does my current pricing mean annually? What concretely changes if I price 20% higher consistently?"},
];

function calcPIT(annual){
  const bands=[{l:300000,r:.07},{l:300000,r:.11},{l:500000,r:.15},{l:500000,r:.19},{l:1600000,r:.21},{l:Infinity,r:.24}];
  let tax=0,rem=annual;
  for(const b of bands){if(rem<=0)break;const t=Math.min(rem,b.l);tax+=t*b.r;rem-=t;}
  return tax;
}

function SunIcon(){return<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;}
function MoonIcon(){return<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;}
function StarIcon({color}){return<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;}
function PrintIcon(){return<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>;}

// Real-time NumInput, calls onChange on every keystroke
function NI({value,onChange,placeholder,large,prefix,c}){
  const[raw,setRaw]=useState("");
  const[on,setOn]=useState(false);
  const ref=useRef();
  function handleChange(v){setRaw(v);const n=pn(v);onChange(n);}
  return(
    <div style={{display:"flex",alignItems:"baseline",gap:4}}>
      {prefix&&<span style={{fontFamily:SR,fontSize:large?20:14,color:c.muted,flexShrink:0}}>{prefix}</span>}
      <input ref={ref} type="text" inputMode="numeric"
        value={on?raw:(value>0?fmt(value):"")}
        placeholder={placeholder||"0"}
        onFocus={()=>{setOn(true);setRaw(value>0?String(value):"");setTimeout(()=>ref.current&&ref.current.select(),0);}}
        onBlur={()=>setOn(false)}
        onChange={e=>handleChange(e.target.value)}
        style={{display:"block",width:"100%",background:"none",border:"none",borderBottom:"2px solid "+(on?c.gold:c.line2),padding:"8px 0 10px",outline:"none",transition:"border-color .2s",fontFamily:large?SR:SN,fontSize:large?28:16,color:c.text}}/>
    </div>
  );
}

function InNum({value,onChange,width,suffix,c}){
  const[raw,setRaw]=useState("");const[on,setOn]=useState(false);const ref=useRef();
  return(
    <div style={{display:"flex",alignItems:"center",gap:4}}>
      <input ref={ref} type="text" inputMode="numeric"
        value={on?raw:(value>0?fmt(value):"")} placeholder="0"
        onFocus={()=>{setOn(true);setRaw(value>0?String(value):"");setTimeout(()=>ref.current&&ref.current.select(),0);}}
        onBlur={()=>{setOn(false);onChange(pn(raw));}} onChange={e=>setRaw(e.target.value)}
        style={{width:width||90,textAlign:"right",background:"none",border:"none",borderBottom:"1px solid "+(on?c.gold:c.line2),padding:"2px 0",outline:"none",fontFamily:SN,fontSize:14,color:on?c.gold:c.text,transition:"color .15s,border-color .15s"}}/>
      {suffix&&<span style={{fontSize:11,color:c.faint}}>{suffix}</span>}
    </div>
  );
}

function CostRow({name,onName,value,onChange,prefix,suffix,onDel,c}){
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr auto 28px",alignItems:"center",gap:10,padding:"11px 8px",borderBottom:"1px solid "+c.line,borderRadius:4,transition:"background .15s"}}
      onMouseEnter={e=>{e.currentTarget.style.background=c.gp;}} onMouseLeave={e=>{e.currentTarget.style.background="transparent";}}>
      <input value={name} onChange={e=>onName(e.target.value)} placeholder="Label"
        style={{background:"none",border:"none",outline:"none",fontFamily:SN,fontSize:14,color:c.text,borderBottom:"1px solid transparent",padding:"2px 0",transition:"border-color .2s"}}
        onFocus={e=>{e.target.style.borderBottomColor=c.gold;}} onBlur={e=>{e.target.style.borderBottomColor="transparent";}}/>
      <div style={{display:"flex",alignItems:"center",gap:3}}>
        {prefix&&<span style={{fontSize:12,color:c.muted}}>{prefix}</span>}
        <InNum value={value} onChange={onChange} suffix={suffix} c={c}/>
      </div>
      <button onClick={onDel} style={{background:"none",border:"none",cursor:"pointer",fontSize:16,color:c.faint,lineHeight:1,padding:4,transition:"color .15s"}}
        onMouseEnter={e=>{e.target.style.color="#E87070";}} onMouseLeave={e=>{e.target.style.color=c.faint;}}>x</button>
    </div>
  );
}

function AddRow({label,onClick,c}){
  const[h,setH]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{display:"flex",alignItems:"center",gap:8,padding:"10px 8px",color:h?c.gold:c.muted,fontSize:13,fontFamily:SN,cursor:"pointer",border:"none",background:"none",width:"100%",textAlign:"left",transition:"color .15s"}}>
      <span style={{width:20,height:20,borderRadius:"50%",border:"1px solid "+(h?c.gold:c.muted),display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,lineHeight:1,flexShrink:0}}>+</span>
      {label}
    </button>
  );
}

function Btn({children,primary,ghost,small,onClick,disabled,c,full}){
  const[h,setH]=useState(false);
  return(
    <button onClick={onClick} disabled={disabled} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{display:"inline-flex",alignItems:"center",justifyContent:full?"center":"flex-start",gap:6,
        padding:small?"7px 16px":"10px 24px",borderRadius:40,fontSize:small?12:14,fontFamily:SN,fontWeight:primary?500:400,
        cursor:disabled?"default":"pointer",opacity:disabled?.35:1,
        border:"1px solid "+(primary?(h?c.gold2:c.gold):ghost?"transparent":(h?c.text:c.line2)),
        background:primary?(h?c.gold2:c.gold):"none",
        color:primary?"#0D0D0B":ghost?(h?c.text:c.muted):c.text,
        transition:"all .2s",whiteSpace:"nowrap",width:full?"100%":"auto"}}>
      {children}
    </button>
  );
}

function HR({c}){return<div style={{height:1,background:c.line,margin:"22px 0"}}/>;}
function Kk({t,c}){return<div style={{fontSize:11,letterSpacing:".14em",textTransform:"uppercase",color:c.muted,marginBottom:8}}>{t}</div>;}
function Ttl({children}){return<div style={{fontFamily:SR,fontSize:30,lineHeight:1.2,marginBottom:8}}>{children}</div>;}
function Sub({children,c}){return<div style={{fontSize:13,color:c.muted,lineHeight:1.6,marginBottom:22,maxWidth:440}}>{children}</div>;}

// Sticky footer for navigation buttons on mobile
function NavBar({children,c}){
  return(
    <div style={{position:"sticky",bottom:0,left:0,right:0,padding:"16px 0 8px",background:"linear-gradient(transparent,"+c.bg+" 30%)",marginTop:32,display:"flex",gap:10,flexWrap:"wrap",zIndex:10}}>
      {children}
    </div>
  );
}

function printQuote({prof,clientName,brief,dlvr,timeRows,hardRows,fin,vatRate,whtRate,includeTax,rate,weeks,margin}){
  const vat=includeTax?fin*(vatRate/100):0;
  const wht=includeTax?fin*(whtRate/100):0;
  const net=fin+vat-wht;
  const today=new Date().toLocaleDateString("en-NG",{day:"numeric",month:"long",year:"numeric"});
  const validUntil=new Date(Date.now()+30*24*60*60*1000).toLocaleDateString("en-NG",{day:"numeric",month:"long",year:"numeric"});
  const totalHrs=timeRows.reduce((s,t)=>s+(+t.h||0),0);
  const hardTotal=hardRows.reduce((s,h)=>s+(+h.a||0),0);
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Project Quote</title>
<style>
  *{box-sizing:border-box}
  body{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#111;padding:56px;max-width:720px;margin:0 auto;font-size:14px;line-height:1.5}
  .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:48px;padding-bottom:24px;border-bottom:2px solid #111}
  .logo{font-size:20px;font-weight:300;letter-spacing:.04em}
  .meta{text-align:right;font-size:12px;color:#666}
  .meta strong{display:block;font-size:22px;font-weight:700;color:#111;margin-bottom:4px}
  .parties{display:flex;justify-content:space-between;margin-bottom:40px}
  .party{font-size:13px}
  .party .label{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#888;margin-bottom:4px}
  .section-title{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#888;margin-bottom:12px;margin-top:32px}
  .deliverable-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee;font-size:13px}
  .deliverable-name{color:#333}
  .summary-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:13px}
  .summary-row.major{font-weight:600;font-size:14px;border-bottom:2px solid #111}
  .summary-row.total{font-size:16px;font-weight:700;border-bottom:none;padding-top:14px}
  .label{color:#444}
  .amount{font-variant-numeric:tabular-nums}
  .terms{margin-top:40px;padding-top:20px;border-top:1px solid #eee;font-size:12px;color:#888;line-height:1.7}
  .validity{margin-top:8px;font-size:12px;color:#888}
  @media print{body{padding:24px}}
</style></head><body>
<div class="header">
  <div>
    <div class="logo">Worth the Work</div>
    <div style="font-size:12px;color:#888;margin-top:4px">Project Quote</div>
  </div>
  <div class="meta">
    <strong>Quote</strong>
    <div>${today}</div>
  </div>
</div>
<div class="parties">
  <div class="party">
    <div class="label">From</div>
    <div style="font-weight:600">${prof.name||"Designer"}</div>
    ${prof.business?`<div>${prof.business}</div>`:""}
  </div>
  <div class="party" style="text-align:right">
    <div class="label">Prepared for</div>
    <div style="font-weight:600">${clientName||"Client"}</div>
    <div style="color:#666;max-width:260px;margin-left:auto">${brief||""}</div>
  </div>
</div>
${dlvr.length>0?`
<div class="section-title">Scope of work</div>
${dlvr.map(d=>`<div class="deliverable-row"><span class="deliverable-name">${d}</span><span></span></div>`).join("")}
`:""}
<div class="section-title">Time and costs</div>
${timeRows.filter(t=>t.h>0).map(t=>`<div class="deliverable-row"><span class="deliverable-name">${t.n}</span><span>${t.h} hrs at N${fmt(rate)}/hr = N${fmt(t.h*rate)}</span></div>`).join("")}
${hardRows.filter(h=>h.a>0).map(h=>`<div class="deliverable-row"><span class="deliverable-name">${h.n}</span><span>N${fmt(h.a)}</span></div>`).join("")}
<div class="section-title">Pricing summary</div>
<div class="summary-row major"><span class="label">Design fee (${totalHrs} hrs, ${weeks} weeks)</span><span class="amount">N${fmt(fin)}</span></div>
${includeTax&&vat>0?`<div class="summary-row"><span class="label">VAT ${vatRate}%</span><span class="amount">N${fmt(vat)}</span></div>`:""}
${includeTax&&wht>0?`<div class="summary-row"><span class="label">Withholding Tax ${whtRate}% (deducted by client)</span><span class="amount">-N${fmt(wht)}</span></div>`:""}
<div class="summary-row total"><span class="label">${includeTax?"Amount receivable":"Total"}</span><span class="amount">N${fmt(net)}</span></div>
<div class="terms">
  <div class="validity">This quote is valid until ${validUntil}.</div>
  <div style="margin-top:8px">Payment terms: 50% deposit required before work commences. Balance due on delivery.</div>
  <div style="margin-top:4px">All prices are in Nigerian Naira (NGN). This quote does not constitute a contract.</div>
</div>
<script>window.onload=function(){window.print();}</script>
</body></html>`;
  const w=window.open("","_blank");
  if(w){w.document.write(html);w.document.close();}
}

export default function App(){
  const[theme,setTheme]=useState("dark");
  const c=theme==="dark"?D:L;

  useEffect(()=>{
    const lnk=document.createElement("link");lnk.rel="stylesheet";lnk.href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap";document.head.appendChild(lnk);
    const sty=document.createElement("style");
    sty.textContent="*{box-sizing:border-box;margin:0;padding:0}input[type=range]{-webkit-appearance:none;appearance:none;height:2px;border-radius:1px;outline:none;cursor:pointer;width:100%}input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#C9A84C;border:2px solid #0D0D0B;box-shadow:0 0 0 1px #C9A84C;cursor:pointer}input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#C9A84C;border:2px solid #0D0D0B;cursor:pointer}";
    document.head.appendChild(sty);
  },[]);

  const[si,setSi]=useState(0);const[prev,setPrev]=useState(-1);const[dir,setDir]=useState(1);
  function go(n){if(n===si)return;setDir(n>si?1:-1);setPrev(si);setSi(n);}

  const[saved,setSaved]=useState(null);
  const[saveMsg,setSaveMsg]=useState("");
  useEffect(()=>{try{const s=localStorage.getItem("wtw_v6");if(s)setSaved(JSON.parse(s));}catch(e){};},[]);
  function saveProfile(data){
    try{localStorage.setItem("wtw_v6",JSON.stringify(data));setSaveMsg("Saved");setTimeout(()=>setSaveMsg(""),2500);}catch(e){setSaveMsg("Could not save");}
  }

  const[prof,setProf]=useState({name:"",business:"",role:"",exp:"",discipline:"",city:""});
  const[customDisc,setCustomDisc]=useState("");const[showCustom,setShowCustom]=useState(false);
  const[income,setIncome]=useState(0);const[billHrs,setBH]=useState(0);const[chosen,setChosen]=useState(0);const[margin,setMargin]=useState(50);
  const[clientName,setClientName]=useState("");

  const idc=useRef(30);
  const[costs,setCosts]=useState([
    {id:1,n:"Power (electricity and generator)",a:65000},{id:2,n:"Internet and data",a:50000},{id:3,n:"Software and tools",a:180000},
    {id:4,n:"Transport and client meetings",a:80000},{id:5,n:"Professional development",a:25000},{id:6,n:"Business administration",a:20000},
  ]);
  const[brief,setBrief]=useState("");const[dlvr,setDlvr]=useState([]);
  const[timeRows,setTime]=useState([{id:1,n:"Design and delivery",h:50},{id:2,n:"Strategy and discovery",h:12},{id:3,n:"Client management",h:10},{id:4,n:"Proposal and scoping",h:8}]);
  const[hardRows,setHard]=useState([{id:1,n:"Hard costs (stock, fonts, proofs)",a:50000}]);
  const[weeks,setWeeks]=useState(6);const[scores,setScores]=useState([3,3,3,3,3]);
  const[fx,setFx]=useState(0);const[urg,setUrg]=useState(0);const[disc,setDisc]=useState(0);
  const[tier,setTier]=useState("growth");const[bkdn,setBkdn]=useState(false);
  const[includeTax,setIncludeTax]=useState(false);const[vatRate,setVatRate]=useState(7.5);const[whtRate,setWhtRate]=useState(10);
  const[insData,setInsData]=useState({});const[insLoad,setInsLoad]=useState({});const[aiOpen,setAiOpen]=useState(false);

  const ops=costs.reduce((s,x)=>s+(+x.a||0),0);
  const sug=income&&billHrs?Math.ceil((income+ops)/billHrs/500)*500:0;
  const rate=chosen||sug||22000;

  const calc=useCallback(()=>{
    const h=timeRows.reduce((s,t)=>s+(+t.h||0),0);const hard=hardRows.reduce((s,h)=>s+(+h.a||0),0);
    const infra=ops*(weeks/4.33);const cor=h*rate+hard+infra;const cont=income>0?income/3:800000;
    const floor=cor+cont;const minP=floor/(1-margin/100);const sc=scores.reduce((s,v)=>s+v,0);
    const mult=sc<=10?1.0:sc<=18?1.1+(sc-11)*(0.2/7):1.4+(sc-19)*(0.6/6);
    const pre=minP*mult;const ctx=(1+fx/100)*(1+urg/100)*(1-disc/100);const fin=pre*ctx;
    const marg=(fin-floor)/fin;
    return{h,hard,infra,cor,cont,floor,minP,sc,mult,pre,fin,marg};
  },[timeRows,hardRows,ops,weeks,rate,income,scores,fx,urg,disc,margin]);

  const r=calc();
  const ps=r.marg>=0.48?"pass":r.marg>=0.40?"warn":"fail";
  const pc=c[ps];
  const pt=ps==="pass"?"Passes the Good Revenue Test":ps==="warn"?"Close to your floor":"Fails the Good Revenue Test";
  const pitMonthly=calcPIT(income*12)/12;
  const vatAmt=r.fin*(vatRate/100);const whtAmt=r.fin*(whtRate/100);
  const netRec=r.fin+(includeTax?vatAmt:0)-(includeTax?whtAmt:0);

  function buildCtx(){
    return["Intelligence layer inside Worth the Work by Bolutife Awakan.",
      "Designer: "+(prof.name||"Unknown")+", "+(prof.business||"")+(prof.discipline?", "+prof.discipline:"")+(prof.city?", "+prof.city:"")+".",
      "Income target: N"+fmt(income)+"/month. Billable hours: "+billHrs+"/month. Rate: N"+fmt(rate)+"/hr. Target margin: "+margin+"%.",
      "Monthly costs: N"+fmt(ops)+" ("+costs.map(x=>x.n+": N"+fmt(x.a)).join(", ")+").",
      "Brief: "+(brief||"not described")+". Deliverables: "+(dlvr.join(", ")||"none")+".",
      "Time: "+timeRows.map(t=>t.n+" "+t.h+"hrs").join(", ")+". Duration: "+weeks+" weeks.",
      "Score: "+r.sc+"/25. Mult: "+r.mult.toFixed(2)+"x. Floor: N"+fmt(r.floor)+". Final: N"+fmt(r.fin)+". Achieved margin: "+Math.round(r.marg*100)+"%. GRT: "+ps.toUpperCase()+".",
      "~N1,500=$1 USD, ~N1,900=GBP1. Be direct, warm, specific. Under 180 words. Sound like Bolutife, not corporate AI.",
    ].join("\n");
  }

  async function getInsight(id){
    if(insData[id])return;const ins=INSIGHTS.find(x=>x.id===id);if(!ins)return;
    setInsLoad(l=>({...l,[id]:true}));
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:300,system:buildCtx(),messages:[{role:"user",content:ins.q}]})});
      const d=await res.json();setInsData(p=>({...p,[id]:d.content&&d.content[0]&&d.content[0].text||"Could not load."}));
    }catch(e){setInsData(p=>({...p,[id]:"Could not load this insight right now."}));}
    setInsLoad(l=>({...l,[id]:false}));
  }

  function ss(idx){
    let tf=idx===si?"translateX(0)":idx===prev?"translateX("+((-dir)*22)+"%)":"translateX("+(dir>0?100:-100)+"%)";
    return{position:"absolute",inset:0,overflowY:"auto",overflowX:"hidden",WebkitOverflowScrolling:"touch",padding:"44px 20px 24px",transform:tf,opacity:idx===si?1:0,transition:"transform .42s cubic-bezier(.4,0,.2,1),opacity .42s",pointerEvents:idx===si?"auto":"none",background:c.bg,color:c.text};
  }
  const inn={maxWidth:540,margin:"0 auto"};
  const dlvS=detectDlvr(brief);
  const tiers=[{k:"foundation",label:"Foundation",price:r.fin*0.72,sub:"Tighter scope"},{k:"growth",label:"Growth",price:r.fin,sub:"Recommended"},{k:"partnership",label:"Partnership",price:r.fin*1.55,sub:"Extended scope"}];

  return(
    <div style={{fontFamily:SN,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",position:"relative",background:c.bg,color:c.text,transition:"background .3s,color .3s"}}>

      {/* HEADER */}
      <div style={{position:"relative",zIndex:100,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 20px",height:50,borderBottom:"1px solid "+c.line,background:c.bg,flexShrink:0}}>
        <button onClick={()=>go(0)} style={{fontFamily:SR,fontSize:15,letterSpacing:".04em",opacity:.7,background:"none",border:"none",cursor:"pointer",color:c.text,padding:0,transition:"opacity .2s"}} onMouseEnter={e=>{e.currentTarget.style.opacity=1;}} onMouseLeave={e=>{e.currentTarget.style.opacity=.7;}}>Worth the Work</button>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {Object.keys(insData).length>0&&(
            <button onClick={()=>setAiOpen(o=>!o)}
              style={{height:32,padding:"0 12px",borderRadius:20,background:aiOpen?c.gp:"none",border:"1px solid "+(aiOpen?c.gold:c.line2),display:"flex",alignItems:"center",gap:6,cursor:"pointer",color:aiOpen?c.gold:c.muted,fontSize:12,fontFamily:SN,transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;e.currentTarget.style.color=c.gold;}} onMouseLeave={e=>{if(!aiOpen){e.currentTarget.style.borderColor=c.line2;e.currentTarget.style.color=c.muted;}}}>
              <StarIcon color={c.gold}/><span>Intelligence</span>
            </button>
          )}
          <button onClick={()=>setTheme(t=>t==="dark"?"light":"dark")}
            style={{width:32,height:32,borderRadius:"50%",background:"none",border:"1px solid "+c.line2,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:c.muted,transition:"all .2s"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;e.currentTarget.style.color=c.gold;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=c.line2;e.currentTarget.style.color=c.muted;}}>
            {theme==="dark"?<SunIcon/>:<MoonIcon/>}
          </button>
        </div>
      </div>

      {/* PROGRESS */}
      <div style={{height:2,background:c.line,flexShrink:0,zIndex:99}}>
        <div style={{height:"100%",background:c.gold,width:PROG[Math.min(si,PROG.length-1)]+"%",transition:"width .5s cubic-bezier(.4,0,.2,1)"}}/>
      </div>

      {/* STAGE */}
      <div style={{flex:1,position:"relative",overflow:"hidden"}}>

        {/* 0 WELCOME */}
        <div style={ss(0)}>
          <div style={{...inn,minHeight:"calc(100vh - 180px)",display:"flex",flexDirection:"column",justifyContent:"center"}}>
            <div style={{fontSize:11,letterSpacing:".16em",textTransform:"uppercase",color:c.muted,marginBottom:16}}>A pricing tool for designers in Africa</div>
            <div style={{fontFamily:SR,fontSize:48,lineHeight:1.05,marginBottom:18,whiteSpace:"nowrap"}}>Worth the Work</div>
            <div style={{fontSize:14,color:c.muted,lineHeight:1.75,maxWidth:380,marginBottom:saved&&saved.prof?20:44}}>Built on the framework from the guide. Get to a price grounded in your real costs.</div>
            {saved&&saved.prof&&(
              <div style={{border:"1px solid "+c.gold+"44",borderRadius:8,padding:"14px 16px",marginBottom:20,background:c.gp}}>
                <div style={{fontSize:13,color:c.gold,fontWeight:500,marginBottom:4}}>{"Welcome back"+(saved.prof.name?", "+saved.prof.name:"")}</div>
                <div style={{fontSize:12,color:c.muted,marginBottom:10}}>Your profile and costs are saved. Load them to skip ahead.</div>
                <div style={{display:"flex",gap:8}}>
                  <Btn primary c={c} small onClick={()=>{setProf(saved.prof||prof);setIncome(saved.income||0);setBH(saved.billHrs||0);if(saved.costs)setCosts(saved.costs);go(7);}}>Load saved details</Btn>
                  <Btn ghost c={c} small onClick={()=>{setSaved(null);try{localStorage.removeItem("wtw_v6");}catch(e){}}}>Start fresh</Btn>
                </div>
              </div>
            )}
            <div><Btn primary c={c} onClick={()=>go(1)}>Get started</Btn></div>
          </div>
        </div>

        {/* 1-6 ONBOARDING */}
        {QS.map((q,qi)=>(
          <div key={q.k} style={ss(qi+1)}>
            <div style={inn}>
              <div style={{display:"flex",gap:6,marginBottom:40}}>
                {QS.map((_,i)=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:i<qi?c.line3:i===qi?c.gold:c.faint,transition:"background .3s"}}/>)}
              </div>
              <div style={{fontFamily:SR,fontSize:34,lineHeight:1.15,marginBottom:26}}>{q.label}</div>
              {q.t==="text"&&(
                <div>
                  <input key={"i"+qi} defaultValue={prof[q.k]||""} placeholder={q.ph||""}
                    onChange={e=>setProf(p=>({...p,[q.k]:e.target.value}))}
                    onKeyDown={e=>{if(e.key==="Enter"){const v=e.target.value.trim();if(!v&&!q.opt)return;setProf(p=>({...p,[q.k]:v}));go(qi+2);}}}
                    style={{display:"block",width:"100%",background:"none",border:"none",borderBottom:"2px solid "+c.line2,padding:"8px 0 12px",fontFamily:SR,fontSize:26,color:c.text,outline:"none",transition:"border-color .2s"}}
                    onFocus={e=>{e.target.style.borderBottomColor=c.gold;}} onBlur={e=>{e.target.style.borderBottomColor=c.line2;}}/>
                  {q.opt&&<div style={{fontSize:12,color:c.faint,marginTop:8}}>Optional. Press Enter to skip.</div>}
                </div>
              )}
              {q.t==="chips"&&(
                <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                  {q.opts.map(o=><button key={o} onClick={()=>{setProf(p=>({...p,[q.k]:o}));setTimeout(()=>go(qi+2),240);}}
                    style={{padding:"10px 18px",borderRadius:40,fontSize:14,fontFamily:SN,border:"1px solid "+(prof[q.k]===o?c.gold:c.line2),background:prof[q.k]===o?c.gp:"none",color:prof[q.k]===o?c.gold:c.muted,cursor:"pointer",transition:"all .18s"}}>{o}</button>)}
                </div>
              )}
              {q.t==="chips+"&&(
                <div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:showCustom?12:0}}>
                    {q.opts.map(o=><button key={o} onClick={()=>{setProf(p=>({...p,[q.k]:o}));setShowCustom(false);setTimeout(()=>go(qi+2),240);}}
                      style={{padding:"10px 18px",borderRadius:40,fontSize:14,fontFamily:SN,border:"1px solid "+(prof[q.k]===o?c.gold:c.line2),background:prof[q.k]===o?c.gp:"none",color:prof[q.k]===o?c.gold:c.muted,cursor:"pointer",transition:"all .18s"}}>{o}</button>)}
                    <button onClick={()=>{setShowCustom(true);setProf(p=>({...p,[q.k]:"custom"}));}}
                      style={{padding:"10px 18px",borderRadius:40,fontSize:14,fontFamily:SN,border:"1px solid "+(prof[q.k]==="custom"?c.gold:c.line2),background:prof[q.k]==="custom"?c.gp:"none",color:prof[q.k]==="custom"?c.gold:c.muted,cursor:"pointer",transition:"all .18s"}}>
                      Add your own
                    </button>
                  </div>
                  {showCustom&&<input value={customDisc} placeholder="Describe your discipline..." onChange={e=>setCustomDisc(e.target.value)}
                    onKeyDown={e=>{if(e.key==="Enter"&&customDisc.trim())go(qi+2);}}
                    style={{display:"block",width:"100%",background:"none",border:"none",borderBottom:"2px solid "+c.gold,padding:"6px 0 10px",fontFamily:SN,fontSize:16,color:c.text,outline:"none"}}/>}
                </div>
              )}

              {/* Save prompt at end of onboarding */}
              {qi===5&&(
                <div style={{marginTop:16,fontSize:12,color:c.muted}}>
                  Save this profile?
                  <button onClick={()=>saveProfile({prof})} style={{marginLeft:8,fontSize:12,color:c.gold,background:"none",border:"none",cursor:"pointer",fontFamily:SN,textDecoration:"underline"}}>Save</button>
                  {saveMsg&&<span style={{marginLeft:8,color:c.pass,fontSize:12}}>{saveMsg}</span>}
                </div>
              )}

              <NavBar c={c}>
                {qi>0&&<Btn ghost c={c} onClick={()=>go(qi)}>Back</Btn>}
                <Btn primary c={c} onClick={()=>{if(!prof[q.k]&&!q.opt)return;if(q.t==="chips+"&&prof[q.k]==="custom"&&!customDisc.trim())return;go(qi+2);}}>Continue</Btn>
              </NavBar>
            </div>
          </div>
        ))}

        {/* 7 INCOME + HOURS */}
        <div style={ss(7)}>
          <div style={inn}>
            <Kk t="Step 1 of 8" c={c}/>
            <Ttl>{"Your income and time"+(prof.name?", "+prof.name:"")}</Ttl>
            <Sub c={c}>These two numbers form the base of your rate. We calculate the actual rate on the next screen.</Sub>

            <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>What do you want to take home each month?</div>
            <div style={{fontSize:13,color:c.muted,marginBottom:12,lineHeight:1.5}}>Your personal income after all business expenses are paid.</div>
            <div style={{marginBottom:24}}><NI value={income} onChange={v=>{setIncome(v);setChosen(0);}} placeholder="2,500,000" large prefix="N" c={c}/></div>

            <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>Hours of client work per month?</div>
            <div style={{fontSize:13,color:c.muted,marginBottom:12,lineHeight:1.5}}>Actual deliverable hours only, not admin or meeting time.</div>
            <NI value={billHrs} onChange={v=>{setBH(v);setChosen(0);}} placeholder="100" large c={c}/>

            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(6)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(8)} disabled={!income||!billHrs}>Continue to costs</Btn>
            </NavBar>
          </div>
        </div>

        {/* 8 COSTS */}
        <div style={ss(8)}>
          <div style={inn}>
            <Kk t="Step 2 of 8" c={c}/>
            <Ttl>Your monthly running costs</Ttl>
            <Sub c={c}>Click any number to edit. Remove what does not apply. Your rate cannot be right without these.</Sub>
            <div style={{borderTop:"1px solid "+c.line}}>
              {costs.map((item,i)=>(
                <CostRow key={item.id} name={item.n} value={item.a} prefix="N" c={c}
                  onName={v=>setCosts(cs=>cs.map((x,j)=>j===i?{...x,n:v}:x))}
                  onChange={v=>setCosts(cs=>cs.map((x,j)=>j===i?{...x,a:v}:x))}
                  onDel={()=>setCosts(cs=>cs.filter(x=>x.id!==item.id))}/>
              ))}
            </div>
            <AddRow c={c} label="Add another cost" onClick={()=>{idc.current++;setCosts(cs=>[...cs,{id:idc.current,n:"",a:0}]);}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"16px 0 0",borderTop:"1px solid "+c.line,marginTop:4}}>
              <span style={{fontSize:11,letterSpacing:".1em",textTransform:"uppercase",color:c.muted}}>Monthly total</span>
              <span style={{fontFamily:SR,fontSize:26}}>{"N"+fmt(ops)}</span>
            </div>
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(7)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(9)}>See my rate</Btn>
            </NavBar>
          </div>
        </div>

        {/* 9 RATE REVEAL */}
        <div style={ss(9)}>
          <div style={inn}>
            <Kk t="Step 3 of 8" c={c}/>
            <Ttl>Your hourly rate</Ttl>
            <Sub c={c}>Calculated from your monthly target, costs, and hours. This is your minimum per hour.</Sub>
            <div style={{fontSize:11,letterSpacing:".12em",textTransform:"uppercase",color:c.muted,marginBottom:6}}>Your calculated rate</div>
            <div style={{display:"flex",alignItems:"flex-start",marginBottom:10}}>
              <span style={{fontFamily:SR,fontSize:20,color:c.muted,marginTop:5,marginRight:2}}>N</span>
              <span style={{fontFamily:SR,fontSize:52,lineHeight:1}}>{fmt(chosen||sug||0)}</span>
            </div>
            {sug>0&&(
              <div style={{fontSize:13,color:c.muted,lineHeight:1.6,marginBottom:16}}>
                {"N"+fmt(income)+" monthly target + N"+fmt(ops)+" costs = N"+fmt(income+ops)+" needed, across "+billHrs+" billable hours."}
              </div>
            )}
            {sug>0&&(
              <>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:c.muted,marginBottom:6}}>
                  <span>Adjust if needed</span>
                  <span style={{fontFamily:SR,fontSize:15,color:c.gold}}>{"N"+fmt(chosen||sug)}</span>
                </div>
                <input type="range" style={{background:c.line2,marginBottom:0}}
                  min={Math.max(1000,Math.floor(sug*0.4/500)*500)} max={Math.ceil(sug*3.5/1000)*1000}
                  step={500} value={chosen||sug} onChange={e=>setChosen(+e.target.value)}/>
              </>
            )}
            <div style={{marginTop:18,padding:"14px 16px",borderRadius:8,background:c.bg3,fontSize:13,color:c.muted,lineHeight:1.6}}>
              This rate is your floor. Every project price starts here.
            </div>
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(8)}>Back</Btn>
              <Btn primary c={c} onClick={()=>{saveProfile({prof,income,billHrs,costs});go(10);}}>Save and continue</Btn>
            </NavBar>
            {saveMsg&&<div style={{fontSize:12,color:c.pass,marginTop:8}}>{saveMsg}</div>}
          </div>
        </div>

        {/* 10 BRIEF */}
        <div style={ss(10)}>
          <div style={inn}>
            <Kk t="Step 4 of 8" c={c}/>
            <Ttl>What is this project?</Ttl>
            <Sub c={c}>Who is the client, what does the work involve.</Sub>
            <div style={{fontSize:13,fontWeight:500,marginBottom:6}}>Client name</div>
            <input value={clientName} onChange={e=>setClientName(e.target.value)} placeholder="Client or company name"
              style={{display:"block",width:"100%",background:"none",border:"none",borderBottom:"2px solid "+c.line2,padding:"6px 0 10px",fontFamily:SN,fontSize:15,color:c.text,outline:"none",transition:"border-color .2s",marginBottom:20}}
              onFocus={e=>{e.target.style.borderBottomColor=c.gold;}} onBlur={e=>{e.target.style.borderBottomColor=c.line2;}}/>
            <div style={{fontSize:13,fontWeight:500,marginBottom:6}}>Project brief</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
              {["Brand identity for a funded Lagos startup","Website redesign for a retail brand","Campaign for a product launch","UX redesign for a fintech app"].map(p=>(
                <button key={p} onClick={()=>setBrief(p)}
                  style={{fontSize:11,padding:"4px 10px",borderRadius:16,border:"1px solid "+c.line,color:c.muted,cursor:"pointer",background:"none",fontFamily:SN,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;e.currentTarget.style.color=c.gold;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=c.line;e.currentTarget.style.color=c.muted;}}>
                  {p}
                </button>
              ))}
            </div>
            <textarea value={brief} onChange={e=>setBrief(e.target.value)} rows={2}
              placeholder="Full rebrand for a Series A fintech building for SMEs across West Africa..."
              style={{display:"block",width:"100%",background:"none",border:"none",borderBottom:"2px solid "+c.line2,padding:"6px 0 10px",fontFamily:SN,fontSize:15,color:c.text,outline:"none",resize:"none",lineHeight:1.65,transition:"border-color .2s"}}
              onFocus={e=>{e.target.style.borderBottomColor=c.gold;}} onBlur={e=>{e.target.style.borderBottomColor=c.line2;}}/>
            {dlvS.length>0&&(
              <div style={{marginTop:14}}>
                <div style={{fontSize:12,color:c.muted,marginBottom:8}}>Suggested deliverables. Select all that apply:</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {dlvS.map(d=>(
                    <button key={d} onClick={()=>setDlvr(ds=>ds.includes(d)?ds.filter(x=>x!==d):[...ds,d])}
                      style={{padding:"6px 12px",borderRadius:20,fontSize:12,fontFamily:SN,border:"1px solid "+(dlvr.includes(d)?c.gold:c.line),background:dlvr.includes(d)?c.gp:"none",color:dlvr.includes(d)?c.gold:c.muted,cursor:"pointer",transition:"all .15s"}}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(9)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(11)}>Next</Btn>
            </NavBar>
          </div>
        </div>

        {/* 11 TIME */}
        <div style={ss(11)}>
          <div style={inn}>
            <Kk t="Step 5 of 8" c={c}/>
            <Ttl>Time allocation</Ttl>
            <Sub c={c}>Every type of hour this project will consume. Click any number to edit.</Sub>
            <div style={{fontSize:12,color:c.muted,display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <span>Activity</span><span>{"hours at N"+fmt(rate)+"/hr"}</span>
            </div>
            <div style={{borderTop:"1px solid "+c.line}}>
              {timeRows.map((item,i)=>(
                <CostRow key={item.id} name={item.n} value={item.h} suffix="hrs" c={c}
                  onName={v=>setTime(ts=>ts.map((t,j)=>j===i?{...t,n:v}:t))}
                  onChange={v=>setTime(ts=>ts.map((t,j)=>j===i?{...t,h:v}:t))}
                  onDel={()=>setTime(ts=>ts.filter(t=>t.id!==item.id))}/>
              ))}
            </div>
            <AddRow c={c} label="Add a time category" onClick={()=>{idc.current++;setTime(ts=>[...ts,{id:idc.current,n:"",h:0}]);}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"14px 0 0",borderTop:"1px solid "+c.line,marginTop:4}}>
              <span style={{fontSize:12,color:c.muted}}>Total time cost</span>
              <span style={{fontFamily:SR,fontSize:20}}>{"N"+fmt(timeRows.reduce((s,t)=>s+(+t.h||0),0)*rate)}</span>
            </div>
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(10)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(12)}>Next</Btn>
            </NavBar>
          </div>
        </div>

        {/* 12 HARD COSTS */}
        <div style={ss(12)}>
          <div style={inn}>
            <Kk t="Step 6 of 8" c={c}/>
            <Ttl>Project costs and duration</Ttl>
            <Sub c={c}>Project-specific expenses: font licences, stock images, print proofs.</Sub>
            <div style={{borderTop:"1px solid "+c.line}}>
              {hardRows.map((item,i)=>(
                <CostRow key={item.id} name={item.n} value={item.a} prefix="N" c={c}
                  onName={v=>setHard(hs=>hs.map((h,j)=>j===i?{...h,n:v}:h))}
                  onChange={v=>setHard(hs=>hs.map((h,j)=>j===i?{...h,a:v}:h))}
                  onDel={()=>setHard(hs=>hs.filter(h=>h.id!==item.id))}/>
              ))}
            </div>
            <AddRow c={c} label="Add a hard cost" onClick={()=>{idc.current++;setHard(hs=>[...hs,{id:idc.current,n:"",a:0}]);}}/>
            <HR c={c}/>
            <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>How many weeks will this project run?</div>
            <div style={{fontSize:13,color:c.muted,marginBottom:12,lineHeight:1.5}}>Used to calculate your infrastructure allocation.</div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}>
              <InNum value={weeks} onChange={setWeeks} width={60} c={c}/>
              <span style={{fontSize:14,color:c.muted}}>weeks</span>
              <span style={{fontSize:12,color:c.faint}}>{"= N"+fmt(ops*(weeks/4.33))+" infra"}</span>
            </div>
            <HR c={c}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
              <span style={{fontSize:11,letterSpacing:".1em",textTransform:"uppercase",color:c.muted}}>Total Cost of Revenue</span>
              <span style={{fontFamily:SR,fontSize:24,color:c.gold}}>{"N"+fmt(r.cor)}</span>
            </div>
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(11)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(13)}>Next</Btn>
            </NavBar>
          </div>
        </div>

        {/* 13 VALUE */}
        <div style={ss(13)}>
          <div style={inn}>
            <Kk t="Step 7 of 8" c={c}/>
            <Ttl>How much does this project matter?</Ttl>
            <Sub c={c}>3 is average, not modest. Score honestly.</Sub>
            {DIMS.map(([dim,hint],i)=>(
              <div key={i} style={{marginBottom:20}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6,gap:12}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:500,marginBottom:2}}>{dim}</div>
                    <div style={{fontSize:12,color:c.muted,lineHeight:1.4}}>{hint}</div>
                  </div>
                  <span style={{fontFamily:SR,fontSize:22,color:c.gold,flexShrink:0}}>{scores[i]}</span>
                </div>
                <input type="range" min={1} max={5} step={1} value={scores[i]} style={{background:c.line2}} onChange={e=>setScores(sc=>sc.map((v,j)=>j===i?+e.target.value:v))}/>
              </div>
            ))}
            <div style={{background:c.bg3,borderRadius:10,padding:16,marginTop:4}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:8}}>
                <span style={{fontSize:11,letterSpacing:".1em",textTransform:"uppercase",color:c.muted}}>Value score</span>
                <span style={{fontFamily:SR,fontSize:24}}>{r.sc}<span style={{fontSize:14,color:c.muted}}>/25</span></span>
              </div>
              <div style={{height:3,background:c.line,borderRadius:2,overflow:"hidden",marginBottom:8}}>
                <div style={{height:"100%",background:c.gold,width:(r.sc/25*100)+"%",transition:"width .4s",borderRadius:2}}/>
              </div>
              <div style={{fontSize:12,color:c.muted,lineHeight:1.5}}>
                {r.sc<=10?"Low stakes. Your cost floor is the right number.":r.sc<=18?"Real business impact. Price confidently above your floor.":"High stakes. Price well above your floor."}
              </div>
            </div>
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(12)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(14)}>Next</Btn>
            </NavBar>
          </div>
        </div>

        {/* 14 CONTEXT */}
        <div style={ss(14)}>
          <div style={inn}>
            <Kk t="Step 8 of 8" c={c}/>
            <Ttl>Any situational factors?</Ttl>
            <Sub c={c}>All optional. Leave at zero if none apply.</Sub>
            {[
              {key:"fx",val:fx,set:setFx,max:35,label:"FX buffer",hint:"Client earns in dollars or the project runs long enough that naira depreciation is a real risk. 15 to 25% is typical."},
              {key:"urg",val:urg,set:setUrg,max:60,label:"Urgency premium",hint:"Timeline is genuinely compressed and you are blocking other work. 30 to 50% upward is accurate."},
              {key:"disc",val:disc,set:setDisc,max:30,label:"Strategic discount",hint:"Use only when you have a specific named reason. Discounting from fear of losing the project: leave this at zero."},
            ].map(({key,val,set,max,label,hint})=>(
              <div key={key} style={{marginBottom:20,paddingBottom:20,borderBottom:"1px solid "+c.line}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <span style={{fontSize:14,fontWeight:500}}>{label}</span>
                  <span style={{fontFamily:SR,fontSize:18,color:c.gold}}>{val+"%"}</span>
                </div>
                <div style={{fontSize:12,color:c.muted,lineHeight:1.5,marginBottom:8}}>{hint}</div>
                <input type="range" min={0} max={max} step={5} value={val} style={{background:c.line2}} onChange={e=>set(+e.target.value)}/>
              </div>
            ))}
            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(13)}>Back</Btn>
              <Btn primary c={c} onClick={()=>go(15)}>See my price</Btn>
            </NavBar>
          </div>
        </div>

        {/* 15 RESULT */}
        <div style={ss(15)}>
          <div style={inn}>
            <div style={{fontSize:11,letterSpacing:".14em",textTransform:"uppercase",color:c.muted,marginBottom:6}}>Your result</div>
            <div style={{fontFamily:SR,fontSize:16,color:c.muted,fontStyle:"italic",marginBottom:6}}>
              {prof.name?prof.name+", here is your price":"Here is your price"}
            </div>
            <div style={{display:"flex",alignItems:"flex-start",marginBottom:4}}>
              <span style={{fontFamily:SR,fontSize:22,color:c.muted,marginTop:7,marginRight:2}}>N</span>
              <span style={{fontFamily:SR,fontSize:54,lineHeight:1,letterSpacing:"-.02em"}}>{fmt(r.fin)}</span>
            </div>
            <div style={{fontSize:12,color:c.muted,marginBottom:20}}>
              {"Score "+r.sc+"/25 · Multiplier "+r.mult.toFixed(2)+"x"}
            </div>

            {/* Tiers */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}}>
              {tiers.map(t=>(
                <div key={t.k} onClick={()=>setTier(t.k)}
                  style={{border:"1px solid "+(t.k==="growth"||tier===t.k?c.gold:c.line2),borderRadius:8,padding:"12px 8px",textAlign:"center",cursor:"pointer",background:tier===t.k?c.gp:"none",transition:"all .2s"}}>
                  <div style={{fontSize:10,letterSpacing:".1em",textTransform:"uppercase",color:c.muted,marginBottom:5}}>{t.label}</div>
                  <div style={{fontFamily:SR,fontSize:13,wordBreak:"break-all"}}>{"N"+fmt(t.price)}</div>
                  <div style={{fontSize:10,color:t.k==="growth"?c.gold:c.muted,marginTop:2}}>{t.sub}</div>
                </div>
              ))}
            </div>

            {/* GRT */}
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 0",borderTop:"1px solid "+c.line,borderBottom:"1px solid "+c.line,marginBottom:14}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:pc,flexShrink:0}}/>
              <span style={{fontSize:13,color:pc}}>{pt}</span>
              <span style={{color:c.muted,fontSize:12,marginLeft:"auto"}}>{Math.round(r.marg*100)+"% achieved"}</span>
            </div>

            {/* Margin, editable at result, clearly labelled */}
            <div style={{padding:"12px 0",borderBottom:"1px solid "+c.line,marginBottom:4}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <div>
                  <span style={{fontSize:13,fontWeight:500}}>Target margin</span>
                  <span style={{fontSize:11,color:c.muted,marginLeft:8}}>(achieved: {Math.round(r.marg*100)}%)</span>
                </div>
                <span style={{fontFamily:SR,fontSize:16,color:c.gold}}>{margin+"%"}</span>
              </div>
              <input type="range" style={{background:c.line2}} min={30} max={70} step={5} value={margin} onChange={e=>setMargin(+e.target.value)}/>
            </div>

            {/* Breakdown */}
            <button onClick={()=>setBkdn(o=>!o)}
              style={{display:"flex",justifyContent:"space-between",alignItems:"center",width:"100%",padding:"10px 0",fontSize:13,color:c.muted,background:"none",border:"none",borderBottom:"1px solid "+c.line,cursor:"pointer",fontFamily:SN,transition:"color .15s"}}
              onMouseEnter={e=>{e.currentTarget.style.color=c.text;}} onMouseLeave={e=>{e.currentTarget.style.color=c.muted;}}>
              Full breakdown
              <span style={{fontSize:10,display:"inline-block",transition:"transform .25s",transform:bkdn?"rotate(180deg)":"none"}}>v</span>
            </button>
            <div style={{maxHeight:bkdn?600:0,overflow:"hidden",transition:"max-height .35s cubic-bezier(.4,0,.2,1)"}}>
              {[
                ["Time ("+r.h+" hrs x N"+fmt(rate)+")",r.h*rate,false],
                ["Hard costs",r.hard,false],["Infrastructure",r.infra,false],
                ["Cost of Revenue",r.cor,true],["Income contribution",r.cont,false],
                ["Cost Floor",r.floor,true],["Min price ("+margin+"% target)",r.minP,false],
                ["After value premium ("+r.mult.toFixed(2)+"x)",r.pre,false],
                ["Final price",r.fin,true],
              ].map(([k,v,major])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid "+c.line,fontSize:13}}>
                  <span style={{color:major?c.text:c.muted}}>{k}</span>
                  <span style={{fontWeight:500,color:major?c.gold:c.text}}>{"N"+fmt(v)}</span>
                </div>
              ))}
            </div>

            {/* INTELLIGENCE */}
            <div style={{marginTop:20,border:"1px solid "+c.line,borderRadius:10,overflow:"hidden"}}>
              <button onClick={()=>setAiOpen(o=>!o)}
                style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 16px",background:"none",border:"none",cursor:"pointer",fontFamily:SN,color:c.text,transition:"background .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=c.bg3;}} onMouseLeave={e=>{e.currentTarget.style.background="none";}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <StarIcon color={c.gold}/>
                  <span style={{fontSize:14,fontWeight:500}}>Intelligence</span>
                  <span style={{fontSize:11,color:c.muted}}>Four insights based on your numbers</span>
                </div>
                <span style={{fontSize:10,display:"inline-block",transition:"transform .25s",transform:aiOpen?"rotate(180deg)":"none",color:c.muted}}>v</span>
              </button>
              {aiOpen&&(
                <div style={{borderTop:"1px solid "+c.line}}>
                  <div style={{fontSize:12,color:c.muted,padding:"12px 16px 4px",lineHeight:1.6}}>Tap any insight to generate. Your full cost picture and project details are used automatically.</div>
                  {INSIGHTS.map((ins,idx)=>(
                    <div key={ins.id}
                      onClick={()=>!insData[ins.id]&&!insLoad[ins.id]&&getInsight(ins.id)}
                      style={{padding:"14px 16px",borderTop:"1px solid "+c.line,cursor:insData[ins.id]?"default":"pointer",transition:"background .15s"}}
                      onMouseEnter={e=>{if(!insData[ins.id])e.currentTarget.style.background=c.bg3;}} onMouseLeave={e=>{e.currentTarget.style.background="none";}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:insData[ins.id]||insLoad[ins.id]?8:0}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <span style={{fontSize:10,letterSpacing:".1em",color:c.gold,fontWeight:500,minWidth:18}}>{"0"+(idx+1)}</span>
                          <span style={{fontSize:13,fontWeight:500,color:insData[ins.id]?c.text:c.muted}}>{ins.label}</span>
                        </div>
                        {!insData[ins.id]&&!insLoad[ins.id]&&<span style={{fontSize:11,color:c.faint}}>Tap</span>}
                      </div>
                      {insLoad[ins.id]&&<div style={{fontSize:12,color:c.muted,fontStyle:"italic",paddingLeft:28}}>Analysing your numbers...</div>}
                      {insData[ins.id]&&<div style={{fontSize:13,color:c.text,lineHeight:1.75,paddingLeft:28,borderLeft:"2px solid "+c.gold,marginLeft:0}}>{insData[ins.id]}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* TAX */}
            <div style={{marginTop:16,border:"1px solid "+c.line,borderRadius:8,padding:"14px 16px",background:c.bg3}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:13,fontWeight:500}}>Nigeria 2026 tax</div>
                <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:c.muted,cursor:"pointer"}}>
                  <input type="checkbox" checked={includeTax} onChange={e=>setIncludeTax(e.target.checked)} style={{accentColor:c.gold,cursor:"pointer"}}/>
                  Add to quote
                </label>
              </div>
              {[
                {label:"VAT",rate:vatRate,set:setVatRate,max:10,amount:vatAmt,note:"Add to client invoice if VAT-registered.",color:c.warn,sign:"+"},
                {label:"Withholding Tax",rate:whtRate,set:setWhtRate,max:15,amount:whtAmt,note:"Deducted by client, offset against annual tax.",color:c.fail,sign:"-"},
              ].map(({label,rate:r2,set,max,amount,note,color,sign})=>(
                <div key={label} style={{marginBottom:10,paddingBottom:10,borderBottom:"1px solid "+c.line}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                    <span style={{fontSize:13}}>{label+" "+r2+"%"}</span>
                    <span style={{fontSize:13,fontWeight:500,color:includeTax?color:c.faint}}>{includeTax?sign+"N"+fmt(amount):"N0"}</span>
                  </div>
                  <div style={{fontSize:11,color:c.muted,marginBottom:includeTax?6:0}}>{note}</div>
                  {includeTax&&<input type="range" min={0} max={max} step={0.5} value={r2} style={{background:c.line2}} onChange={e=>set(+e.target.value)}/>}
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <span style={{fontSize:13}}>Personal Income Tax (monthly est.)</span>
                <span style={{fontSize:13,fontWeight:500,color:c.warn}}>{"N"+fmt(pitMonthly)}</span>
              </div>
              <div style={{fontSize:11,color:c.muted,marginBottom:includeTax?12:0}}>Your own liability, not charged to client.</div>
              {includeTax&&(
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",paddingTop:10,borderTop:"1px solid "+c.line}}>
                  <span style={{fontSize:13,fontWeight:600}}>Net receivable</span>
                  <span style={{fontFamily:SR,fontSize:20,color:c.pass}}>{"N"+fmt(netRec)}</span>
                </div>
              )}
            </div>

            {/* QUOTE EXPORT */}
            <div style={{marginTop:16,padding:"14px 16px",borderRadius:8,border:"1px solid "+c.line}}>
              <div style={{fontSize:13,fontWeight:500,marginBottom:4}}>Export quote</div>
              <div style={{fontSize:12,color:c.muted,marginBottom:12}}>Opens a print-ready quote with all deliverables, time breakdown, and pricing.</div>
              <button onClick={()=>printQuote({prof,clientName,brief,dlvr,timeRows,hardRows,fin:r.fin,vatRate,whtRate,includeTax,rate,weeks,margin})}
                style={{display:"inline-flex",alignItems:"center",gap:8,padding:"9px 18px",borderRadius:40,border:"1px solid "+c.line2,background:"none",color:c.text,fontSize:13,fontFamily:SN,cursor:"pointer",transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;e.currentTarget.style.color=c.gold;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=c.line2;e.currentTarget.style.color=c.text;}}>
                <PrintIcon/> Print quote
              </button>
            </div>

            {/* Guide links */}
            <div style={{marginTop:16,padding:"14px 0",borderTop:"1px solid "+c.line}}>
              <div style={{fontSize:11,letterSpacing:".1em",textTransform:"uppercase",color:c.muted,marginBottom:10}}>Get the full guide</div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                <a href="https://selar.com/worththeworkforseniors" target="_blank" rel="noreferrer"
                  style={{fontSize:13,color:c.gold,textDecoration:"none",border:"1px solid "+c.gold+"44",borderRadius:20,padding:"7px 16px",background:c.gp,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=c.gold+"44";}}>Senior Edition</a>
                <a href="https://selar.com/worththeworkforjuniors" target="_blank" rel="noreferrer"
                  style={{fontSize:13,color:c.gold,textDecoration:"none",border:"1px solid "+c.gold+"44",borderRadius:20,padding:"7px 16px",background:c.gp,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=c.gold;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=c.gold+"44";}}>Junior Edition</a>
              </div>
            </div>

            <NavBar c={c}>
              <Btn ghost c={c} onClick={()=>go(14)}>Adjust</Btn>
              <Btn ghost c={c} onClick={()=>{setBrief("");setClientName("");setDlvr([]);setInsData({});setAiOpen(false);setTime([{id:1,n:"Design and delivery",h:50},{id:2,n:"Strategy and discovery",h:12},{id:3,n:"Client management",h:10},{id:4,n:"Proposal and scoping",h:8}]);setHard([{id:1,n:"Hard costs (stock, fonts, proofs)",a:50000}]);setScores([3,3,3,3,3]);setFx(0);setUrg(0);setDisc(0);setWeeks(6);setTier("growth");setBkdn(false);setIncludeTax(false);go(10);}}>New project</Btn>
            </NavBar>

            <div style={{fontSize:11,color:c.faint,textAlign:"center",marginTop:20,marginBottom:8,letterSpacing:".05em"}}>Worth the Work · Created by Bolutife Awakan · 2026</div>
          </div>
        </div>

      </div>
    </div>
  );
}
