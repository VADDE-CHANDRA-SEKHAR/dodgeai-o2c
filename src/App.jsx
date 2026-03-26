import { useState, useEffect, useRef } from "react";
import * as d3 from "d3";
import { DS, COLORS, SIZES, LABELS, buildGraph } from "./data";

const GRAPH = buildGraph();

const SYS = `You are a data analyst assistant for an SAP Order-to-Cash (O2C) business system. You ONLY answer questions about the provided dataset. For ANY off-topic query (general knowledge, coding help, creative writing, recipes, jokes, weather, etc.) respond with EXACTLY this string and nothing else: "This system is designed to answer questions related to the provided dataset only."

DATASET:
${JSON.stringify(DS)}

KEY ANOMALIES IN THE DATA:
- SO-1004 (NordEx GmbH, €54,000): NO delivery record — order is undelivered/stuck
- SO-1007 (GlobalTech Ltd, €45,000): BILL-3005 has del_id=null → billed WITHOUT a delivery (critical anomaly)
- DEL-2006 (for SO-1008): status="In Transit" → not yet delivered, no billing
- BILL-3002 (for SO-1003): status="Open" → no payment received
- PAY-5004: $60,000 paid against BILL-3006 ($72,000) → $12,000 partial payment outstanding

INSTRUCTIONS:
1. Reject ALL off-topic queries with EXACTLY: "This system is designed to answer questions related to the provided dataset only."
2. Cite specific IDs, amounts, and dates from the data.
3. For flow traces: Sales Order → Delivery → Billing Doc → Journal Entry → Payment.
4. Respond ONLY as valid JSON (no markdown, no backticks): {"answer":"plain text answer","highlighted_nodes":["id1","id2"]}
5. highlighted_nodes = all entity IDs relevant to the answer.
6. answer field = plain text only, use newlines for structure.`;

export default function App() {
  const svgRef  = useRef(null);
  const wrapRef = useRef(null);
  const [sel, setSel]   = useState(null);
  const [hl, setHl]     = useState(new Set());
  const [msgs, setMsgs] = useState([{role:"assistant",content:"👋 Hello! I'm your O2C Data Analyst. Ask me anything about the dataset — orders, deliveries, billing flows, anomalies, or product breakdowns.\n\nHighlighted nodes will appear on the graph when I answer."}]);
  const [inp, setInp]   = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}); }, [msgs]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const W = el.clientWidth || 720, H = el.clientHeight || 620;
    const svg = d3.select(svgRef.current).attr("width",W).attr("height",H);
    svg.selectAll("*").remove();

    const defs = svg.append("defs");
    ["adim","ahi"].forEach((id,i) => {
      defs.append("marker").attr("id",id)
        .attr("viewBox","0 -4 8 8").attr("refX",23).attr("refY",0)
        .attr("markerWidth",5).attr("markerHeight",5).attr("orient","auto")
        .append("path").attr("d","M0,-4L8,0L0,4")
        .attr("fill",i===0?"#ccc":"#F5A623");
    });
    const flt = defs.append("filter").attr("id","glow").attr("x","-50%").attr("y","-50%").attr("width","200%").attr("height","200%");
    flt.append("feGaussianBlur").attr("in","SourceGraphic").attr("stdDeviation",3).attr("result","blur");
    const fm = flt.append("feMerge");
    fm.append("feMergeNode").attr("in","blur");
    fm.append("feMergeNode").attr("in","SourceGraphic");

    const g = svg.append("g");
    svg.call(d3.zoom().scaleExtent([0.15,4]).on("zoom",e=>g.attr("transform",e.transform)));

    const sx = {customer:0.07,sales_order:0.22,material:0.22,delivery:0.44,plant:0.57,billing:0.63,journal:0.79,payment:0.93};
    const sy = {customer:0.5,sales_order:0.32,material:0.87,delivery:0.47,plant:0.15,billing:0.58,journal:0.46,payment:0.57};
    GRAPH.nodes.forEach(n => {
      n.x=(sx[n.type]??0.5)*W+(Math.random()-0.5)*70;
      n.y=(sy[n.type]??0.5)*H+(Math.random()-0.5)*70;
    });

    const sim = d3.forceSimulation(GRAPH.nodes)
      .force("link",d3.forceLink(GRAPH.links).id(d=>d.id).distance(68).strength(0.4))
      .force("charge",d3.forceManyBody().strength(-170))
      .force("x",d3.forceX(d=>(sx[d.type]??0.5)*W).strength(0.09))
      .force("y",d3.forceY(d=>(sy[d.type]??0.5)*H).strength(0.07))
      .force("col",d3.forceCollide(d=>(SIZES[d.type]||9)+9));

    const link = g.append("g").selectAll("line").data(GRAPH.links).join("line")
      .attr("class","edge").attr("stroke","#ddd").attr("stroke-width",1).attr("marker-end","url(#adim)");

    const nodeG = g.append("g").selectAll("g").data(GRAPH.nodes).join("g")
      .style("cursor","pointer")
      .call(d3.drag()
        .on("start",(e,d)=>{if(!e.active)sim.alphaTarget(0.3).restart();d.fx=d.x;d.fy=d.y;})
        .on("drag",(e,d)=>{d.fx=e.x;d.fy=e.y;})
        .on("end",(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=null;d.fy=null;})
      )
      .on("click",(e,d)=>{e.stopPropagation();setSel(p=>p?.id===d.id?null:d);});

    nodeG.append("circle").attr("class","ncirc")
      .attr("r",d=>SIZES[d.type]||9)
      .attr("fill",d=>COLORS[d.type]||"#999")
      .attr("stroke","#fff").attr("stroke-width",2);

    nodeG.append("text")
      .attr("dy",d=>SIZES[d.type]+11).attr("text-anchor","middle")
      .style("font-size","8px").style("font-family","system-ui,sans-serif")
      .style("fill","#888").attr("pointer-events","none")
      .text(d=>d.label.length>13?d.label.slice(0,12)+"…":d.label);

    sim.on("tick",()=>{
      link.attr("x1",d=>d.source.x).attr("y1",d=>d.source.y)
          .attr("x2",d=>d.target.x).attr("y2",d=>d.target.y);
      nodeG.attr("transform",d=>`translate(${d.x},${d.y})`);
    });
    svg.on("click",()=>setSel(null));
    return ()=>sim.stop();
  }, []);

  useEffect(()=>{
    if(!svgRef.current) return;
    d3.select(svgRef.current).selectAll(".ncirc")
      .attr("stroke",d=>hl.has(d.id)?"#F5A623":"#fff")
      .attr("stroke-width",d=>hl.has(d.id)?3.5:2)
      .attr("filter",d=>hl.has(d.id)?"url(#glow)":null)
      .attr("r",d=>hl.has(d.id)?(SIZES[d.type]||9)+2:(SIZES[d.type]||9));
    d3.select(svgRef.current).selectAll(".edge")
      .attr("stroke",d=>{const h=hl.has(d.source.id??d.source)&&hl.has(d.target.id??d.target);return h?"#F5A623":"#ddd";})
      .attr("stroke-width",d=>{const h=hl.has(d.source.id??d.source)&&hl.has(d.target.id??d.target);return h?2:1;})
      .attr("marker-end",d=>{const h=hl.has(d.source.id??d.source)&&hl.has(d.target.id??d.target);return h?"url(#ahi)":"url(#adim)";});
  },[hl]);

  const send = async () => {
    if(!inp.trim()||busy) return;
    const q=inp.trim(); setInp("");
    setMsgs(p=>[...p,{role:"user",content:q}]);
    setBusy(true); setHl(new Set());
    try {
      const res = await fetch("/api/chat",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ question: q, system: SYS }),
      });
      const data = await res.json();
      let answer=data.raw||"", nodes=[];
      try {
        const clean=(data.raw||"").replace(/```json\n?|```/g,"").trim();
        const p=JSON.parse(clean);
        answer=p.answer||data.raw; nodes=p.highlighted_nodes||[];
      } catch { answer=data.raw||"Error parsing response."; }
      setMsgs(p=>[...p,{role:"assistant",content:answer}]);
      setHl(new Set(nodes));
    } catch {
      setMsgs(p=>[...p,{role:"assistant",content:"Connection error. Please try again."}]);
    }
    setBusy(false);
  };

  const SUGG = [
    "Which products appear in the most billing documents?",
    "Trace the full O2C flow for BILL-3001",
    "Show me all broken or incomplete O2C flows",
    "Which customer has the highest total order value?",
  ];
  const skip = new Set(["x","y","vx","vy","fx","fy","index","type","label"]);

  return (
    <div style={{display:"flex",height:"100vh",fontFamily:"system-ui,-apple-system,sans-serif",background:"#f4f5f7"}}>
      <div ref={wrapRef} style={{flex:"0 0 60%",position:"relative",background:"#fafafa",borderRight:"1px solid #e8e8e8",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,zIndex:10,display:"flex",alignItems:"center",gap:8,
          padding:"11px 16px",background:"rgba(250,250,250,0.95)",backdropFilter:"blur(6px)",borderBottom:"1px solid #f0f0f0"}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:"#27AE60"}}/>
          <span style={{fontWeight:700,fontSize:13.5,color:"#111"}}>O2C Knowledge Graph</span>
          {hl.size>0&&<span style={{marginLeft:8,padding:"2px 8px",background:"#FFF3D6",border:"1px solid #F5A623",borderRadius:20,fontSize:10,color:"#B8810A",fontWeight:600}}>{hl.size} node{hl.size>1?"s":""} highlighted</span>}
          <span style={{marginLeft:"auto",fontSize:10,color:"#bbb"}}>{GRAPH.nodes.length} nodes · {GRAPH.links.length} edges</span>
        </div>
        <svg ref={svgRef} style={{width:"100%",height:"100%"}}/>
        <div style={{position:"absolute",top:52,left:12,background:"rgba(255,255,255,0.92)",backdropFilter:"blur(4px)",border:"1px solid #e8e8e8",borderRadius:8,padding:"8px 10px",fontSize:10}}>
          {Object.entries(COLORS).map(([t,c])=>(
            <div key={t} style={{display:"flex",alignItems:"center",gap:6,marginBottom:3,lineHeight:1.5}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:c,flexShrink:0}}/>
              <span style={{color:"#666"}}>{LABELS[t]}</span>
            </div>
          ))}
        </div>
        {sel&&(
          <div style={{position:"absolute",bottom:14,left:14,right:14,background:"#fff",border:"1px solid #e0e0e0",borderRadius:10,padding:"12px 14px",boxShadow:"0 4px 20px rgba(0,0,0,0.09)",fontSize:12,maxHeight:175,overflow:"auto",zIndex:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontWeight:700,color:COLORS[sel.type],fontSize:13}}>{LABELS[sel.type]}: {sel.id}</span>
              <button onClick={()=>setSel(null)} style={{border:"none",background:"none",cursor:"pointer",fontSize:18,color:"#bbb",lineHeight:1}}>×</button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",rowGap:4,columnGap:14}}>
              {Object.entries(sel).filter(([k])=>!skip.has(k)).map(([k,v])=>(
                <div key={k} style={{display:"flex",gap:6,overflow:"hidden",minWidth:0}}>
                  <span style={{color:"#bbb",whiteSpace:"nowrap",minWidth:72,fontSize:11}}>{k.replace(/_/g," ")}:</span>
                  <span style={{color:"#222",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v??"-"}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {!sel&&<div style={{position:"absolute",bottom:10,left:"50%",transform:"translateX(-50%)",fontSize:9.5,color:"#ccc",pointerEvents:"none",whiteSpace:"nowrap"}}>Click to inspect · Drag to reposition · Scroll to zoom</div>}
      </div>

      <div style={{flex:"0 0 40%",display:"flex",flexDirection:"column",background:"#fff"}}>
        <div style={{padding:"13px 20px",borderBottom:"1px solid #f0f0f0"}}>
          <div style={{fontWeight:700,fontSize:13.5,color:"#111"}}>AI Query Interface</div>
          <div style={{fontSize:10.5,color:"#bbb",marginTop:2}}>Natural language · Data-grounded · Guardrails active</div>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"14px 18px",display:"flex",flexDirection:"column",gap:10}}>
          {msgs.map((m,i)=>(
            <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
              <div style={{maxWidth:"88%",padding:"9px 13px",borderRadius:m.role==="user"?"14px 14px 3px 14px":"14px 14px 14px 3px",background:m.role==="user"?"#27AE60":"#f5f5f5",color:m.role==="user"?"#fff":"#1a1a1a",fontSize:12.5,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{m.content}</div>
            </div>
          ))}
          {busy&&(
            <div style={{display:"flex"}}>
              <div style={{padding:"10px 14px",borderRadius:"14px 14px 14px 3px",background:"#f5f5f5",display:"flex",gap:4,alignItems:"center"}}>
                {[0,1,2].map(i=><div key={i} style={{width:5,height:5,borderRadius:"50%",background:"#bbb",animation:`dot 1.1s ${i*0.18}s infinite ease-in-out`}}/>)}
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>
        {msgs.length<=1&&(
          <div style={{padding:"0 18px 10px"}}>
            <div style={{fontSize:10,color:"#bbb",fontWeight:600,letterSpacing:0.5,marginBottom:6}}>TRY ASKING</div>
            {SUGG.map(s=>(
              <button key={s} onClick={()=>setInp(s)} style={{display:"block",width:"100%",textAlign:"left",padding:"7px 10px",marginBottom:5,background:"#f8f9fa",border:"1px solid #eee",borderRadius:8,fontSize:11,color:"#555",cursor:"pointer",lineHeight:1.4}}
                onMouseEnter={e=>e.currentTarget.style.background="#f0f0f0"}
                onMouseLeave={e=>e.currentTarget.style.background="#f8f9fa"}>{s}</button>
            ))}
          </div>
        )}
        <div style={{padding:"10px 18px 15px",borderTop:"1px solid #f0f0f0",display:"flex",gap:8}}>
          <textarea value={inp} onChange={e=>setInp(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder="Ask about orders, deliveries, billing, anomalies…"
            rows={2}
            style={{flex:1,padding:"9px 13px",border:"1px solid #e8e8e8",borderRadius:10,fontSize:12.5,fontFamily:"inherit",resize:"none",outline:"none"}}
            onFocus={e=>e.target.style.borderColor="#27AE60"}
            onBlur={e=>e.target.style.borderColor="#e8e8e8"}
          />
          <button onClick={send} disabled={busy||!inp.trim()} style={{padding:"0 15px",background:inp.trim()&&!busy?"#27AE60":"#ececec",color:inp.trim()&&!busy?"#fff":"#bbb",border:"none",borderRadius:10,cursor:inp.trim()&&!busy?"pointer":"not-allowed",fontSize:18,alignSelf:"stretch"}}>↑</button>
        </div>
      </div>
      <style>{`@keyframes dot{0%,80%,100%{transform:scale(0.6);opacity:.4}40%{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}