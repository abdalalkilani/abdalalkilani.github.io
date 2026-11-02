/*
 * Spikes and Modulation: a conceptual leaky integrate-and-fire teaching demo.
 * The core uses the research code's filtered synaptic drive, membrane leak,
 * threshold crossing, and reset. Input coupling stays fixed when tau changes
 * so the memory scene isolates leakage. Parameters and topology are illustrative,
 * not the trained model or algorithm from the research preprint.
 */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const svg = $('#network-svg');
  if (!svg) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hints = [
    'Click the neuron or press Space.',
    'Click A and B within a moment. The dashed gold line marks the firing threshold.',
    'Click A, B, C or D. Watch how the relays, inhibitor and outputs respond.',
    'Click A to send spikes · θ↓ / θ↑ adjust the threshold.',
    'Click τ↑ to slow the leak, then replay the same three input spikes.',
    'Choose fixed or adaptive, then replay the identical sound-and-noise sequence.',
    'Explore the paper, dataset, code and Paris talk below.'
  ];
  const stageContent = [
    {
      kicker:'SINGLE NEURON', title:'A neuron is waiting.',
      description:'Click the neuron. When it spikes, follow the signal along its axon and out of view. Next, we zoom out to see where it goes.',
      initial:'The neuron is ready.',next:'Next: Connections'
    },
    {
      kicker:'SIGNAL FLOW', title:'Now make a connection.',
      description:'Inputs carry different weights. Fire A and B close together to push relay H past the gold threshold line. Two relay spikes can then activate O.',
      initial:'Combine A and B to fire H, then repeat to fire O.',next:'Next: One network'
    },
    {
      kicker:'ONE NETWORK', title:'What changes the output?',
      description:'Explore the whole network freely. Combine A and B to reach LEFT, or C and D to reach RIGHT. A also activates the violet neuron, which inhibits RIGHT.',
      initial:'Try different input combinations and watch the membrane traces.',next:'Next: Neuromodulation'
    },
    {
      kicker:'THRESHOLD MODULATION', title:'Change the threshold.',
      description:'Same input, different response. Each spike from θ↓ or θ↑ shifts the relay’s firing threshold. Watch the gold line move against the membrane trace.',
      initial:'Try A first, then lower the threshold with θ↓ and try the same input.',next:'Next: Beyond thresholds'
    },
    {
      kicker:'MEMBRANE MEMORY', title:'Change how long input lasts.',
      description:'Thresholds are not the only parameters. Changing the membrane time constant τ controls how quickly a neuron forgets earlier input. Replay the same three spikes and compare.',
      initial:'Replay three spikes at the default τ. Then use τ↑ and replay.',next:'Next: Adaptive networks'
    },
    {
      kicker:'ADAPTIVE NETWORK', title:'A network that listens differently.',
      description:'Can one network ignore background noise and still detect a signal? Replay the exact same input with fixed parameters, then with context-dependent modulation.',
      initial:'Run the fixed network first, then switch to adaptive and compare.',next:'Next: The research'
    },
    {
      kicker:'RESEARCH', title:'From an illustration to an idea.',
      description:'Real neuromodulatory networks learn dynamic changes to neuron parameters. My research investigates what this can do for sensory processing and efficiency.',
      initial:'The research is linked below.',next:'Start again'
    }
  ];
  const feedbackSamples = [
    [stageContent[0].initial,'A spike travelled along the axon. Now zoom out.'],
    [stageContent[1].initial,'Follow A’s spike to the relay.','The relay rose, then began to fade. Try another input.','The weighted inputs summed. The relay fired.','The output fired too.'],
    [stageContent[2].initial,'Input C fired. Follow its effects through the network.','Inhibition lowered the right output’s potential.','LEFT fired. Try another combination.','RIGHT fired. Try another combination.'],
    [stageContent[3].initial,'The relay stayed below threshold. Try another input or use θ↓.','Relay threshold lowered to 0.40.','Output fired. Raise the threshold and compare how many A spikes it takes.'],
    [stageContent[4].initial,'Three identical input spikes are on their way. Watch H’s trace.','The membrane now holds onto input longer: τ 3.2 s.','At τ 1.2 s, the same three spikes faded before H could fire. Try τ↑.'],
    [stageContent[5].initial,'First comes a burst of background noise; then the same weak target signal.','Background noise: several closely spaced spikes enter the relay.','Fixed network: 1 false alarm · signal missed. Now try adaptive.','Adaptive network: 0 false alarms · signal detected. Compare the two results below.'],
    [stageContent[6].initial]
  ];
  const scenes = [
    {
      nodes:[{id:'N',x:340,y:285,type:'input',name:'NEURON',label:'N'}],
      edges:[{from:'N',to:null,w:0,exit:true}],focus:'N'
    },
    {
      nodes:[
        {id:'A',x:150,y:155,type:'input',name:'INPUT A'},
        {id:'B',x:150,y:465,type:'input',name:'INPUT B'},
        {id:'H',x:600,y:305,type:'hidden',name:'RELAY'},
        {id:'O',x:1020,y:305,type:'output',name:'OUTPUT'}
      ],
      edges:[{from:'A',to:'H',w:.74},{from:'B',to:'H',w:.50},{from:'H',to:'O',w:.58}],focus:'H'
    },
    {
      nodes:[
        {id:'A',x:125,y:75,type:'input',name:'INPUT A'}, {id:'B',x:125,y:235,type:'input',name:'INPUT B'},
        {id:'C',x:125,y:395,type:'input',name:'INPUT C'}, {id:'D',x:125,y:555,type:'input',name:'INPUT D'},
        {id:'HL',x:555,y:150,type:'hidden',name:'RELAY L'}, {id:'HR',x:555,y:520,type:'hidden',name:'RELAY R'},
        {id:'I',x:790,y:335,type:'inhibitory',name:'INHIBITOR'},
        {id:'L',x:1040,y:150,type:'output',name:'LEFT'}, {id:'R',x:1040,y:520,type:'output',name:'RIGHT'}
      ],
      edges:[{from:'A',to:'HL',w:.74},{from:'B',to:'HL',w:.48},
        {from:'C',to:'HR',w:.76},{from:'D',to:'HR',w:.46},
        {from:'HL',to:'L',w:1.12},{from:'HR',to:'R',w:1.12},
        {from:'A',to:'I',w:1.1},{from:'I',to:'R',w:-.48}],focus:'HL'
    },
    {
      nodes:[
        {id:'A',x:155,y:400,type:'input',name:'INPUT'},
        {id:'H',x:600,y:400,type:'hidden',name:'RELAY'},
        {id:'O',x:1020,y:400,type:'output',name:'OUTPUT'},
        {id:'ML',x:365,y:110,type:'modulator',name:'threshold-lowering neuron',label:'θ↓'},
        {id:'MR',x:835,y:110,type:'modulator',name:'threshold-raising neuron',label:'θ↑'}
      ],
      edges:[{from:'A',to:'H',w:.40},{from:'H',to:'O',w:1.12},
        {from:'ML',to:'H',w:0,mod:true,delta:-.18},
        {from:'MR',to:'H',w:0,mod:true,delta:.18}],focus:'H'
    },
    {
      nodes:[
        {id:'A',x:155,y:400,type:'input',name:'input'},
        {id:'H',x:600,y:400,type:'hidden',name:'relay'},
        {id:'O',x:1020,y:400,type:'output',name:'output'},
        {id:'ML',x:365,y:110,type:'modulator',name:'faster-leak neuron',label:'τ↓'},
        {id:'MR',x:835,y:110,type:'modulator',name:'slower-leak neuron',label:'τ↑'}
      ],
      edges:[{from:'A',to:'H',w:.44},{from:'H',to:'O',w:1.12},
        {from:'ML',to:'H',w:0,mod:true,delta:-1,tauDelta:-1000},
        {from:'MR',to:'H',w:0,mod:true,delta:1,tauDelta:1000}],focus:'H'
    },
    {
      nodes:[
        {id:'A',x:135,y:280,type:'input',name:'target-signal input',label:'S'},
        {id:'B',x:135,y:535,type:'input',name:'background-noise input',label:'N'},
        {id:'H',x:600,y:400,type:'hidden',name:'relay'},
        {id:'O',x:1020,y:400,type:'output',name:'detector'},
        {id:'ML',x:365,y:110,type:'modulator',name:'dip modulation',label:'θ↓'},
        {id:'MR',x:835,y:110,type:'modulator',name:'noise modulation',label:'θ↑'}
      ],
      edges:[{from:'A',to:'H',w:.56},{from:'B',to:'H',w:.45},{from:'H',to:'O',w:1.12},
        {from:'ML',to:'H',w:0,mod:true,delta:-.65},
        {from:'MR',to:'H',w:0,mod:true,delta:.50}],focus:'H'
    },
    { nodes:[],edges:[],focus:null }
  ];

  let stage=0, scene=scenes[0], modelStates={}, relayThreshold=1.25,membraneTau=1200,revision=0, firedNodes=new Set();
  let replayActive=false, replayTimers=[],tauReplayFired=false;
  let adaptiveMode='fixed', trial=null, trialResults={fixed:null,adaptive:null};
  let traces={}, traceActivity={}, lastModelTime=0;
  const firingTimers=new Map();
  let viewWidth=1200, cellScale=1, lastLayoutWidth=0, lastLayoutHeight=0, projectX=(x)=>x;
  const modelStep=8; // milliseconds of displayed time per integration step
  const synapticTau=350, sourceSynapticTau=180, sourceMembraneTau=220;
  const membraneCouplingTau=650; // fixed current coupling lets changing tau isolate leakage
  const ns='http://www.w3.org/2000/svg';
  const unit=(value)=>value*cellScale;
  const lookup=(id)=>scene.nodes.find(n=>n.id===id);
  const modReceptor=(edge,node)=>edge.delta<0
    ?{x:node.x-unit(74),y:node.y-unit(32)}
    :{x:node.x+unit(86),y:node.y-unit(48)};
  const threshold=(id)=> ((stage===3||stage===5) && id==='H') ? relayThreshold : 1.0;
  const traceOffset=(node)=>node.type==='hidden'?204:174;
  const traceBaseline=(node)=>node.y+unit(traceOffset(node));
  const isSource=(node)=>node.type==='input'||node.type==='modulator';
  const membraneTime=(node)=>isSource(node)?sourceMembraneTau:stage===4&&node.id==='H'?membraneTau:stage===1&&node.id==='O'?2200:650;
  const synapseTime=(node)=>isSource(node)?sourceSynapticTau:synapticTau;
  const synapticGain=()=>stage===3?6:stage===4?3:stage===5?5.3:3.7;
  const timeNow=()=>performance.now();
  const setText=(id,text)=>{const el=$(id);if(el)el.textContent=text;};
  let feedbackTimer=0;
  function feedback(message,immediate=false){
    const box=$('#feedback');
    clearTimeout(feedbackTimer);
    if(immediate||reducedMotion){box.textContent=message;box.classList.remove('is-changing');return;}
    if(box.textContent===message)return;
    box.classList.add('is-changing');
    feedbackTimer=setTimeout(()=>{
      box.textContent=message;
      requestAnimationFrame(()=>box.classList.remove('is-changing'));
    },115);
  }
  function setModelNote(open){
    const note=$('.lab-footnote'),toggle=$('#model-note-toggle'),panel=$('#model-note-panel');
    note.classList.toggle('is-open',open);
    document.body.classList.toggle('model-note-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    panel.setAttribute('aria-hidden',String(!open));
    panel.inert=!open;
    $('.research-content').inert=open;
    $('.learning-shell').inert=open||stage===6;
    $('.section-navigation').inert=open;
  }
  function reserveFeedbackSpace(){
    const box=$('#feedback');
    if(window.innerWidth>700||stage===6){box.style.minHeight='';return;}
    box.style.minHeight='0px';
    const style=getComputedStyle(box),width=box.getBoundingClientRect().width;
    const probe=document.createElement('p');
    Object.assign(probe.style,{
      position:'fixed',left:'-10000px',top:'0',visibility:'hidden',pointerEvents:'none',
      display:'block',width:`${width}px`,height:'auto',minHeight:'0',margin:'0',padding:'0',
      fontFamily:style.fontFamily,fontSize:style.fontSize,fontWeight:style.fontWeight,
      lineHeight:style.lineHeight,letterSpacing:style.letterSpacing,whiteSpace:'normal',
      overflowWrap:style.overflowWrap,wordBreak:style.wordBreak
    });
    document.body.appendChild(probe);
    let tallest=0;
    for(const message of feedbackSamples[stage]){
      probe.textContent=message;
      tallest=Math.max(tallest,probe.getBoundingClientRect().height);
    }
    probe.remove();
    box.style.minHeight=`${Math.ceil(tallest)}px`;
  }
  function addSvg(tag,attrs={},parent=svg){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.appendChild(e);return e;}
  function layoutScene(force=false){
    const bounds=svg.getBoundingClientRect();
    const width=bounds.width||lastLayoutWidth||1200;
    const height=bounds.height||lastLayoutHeight||760;
    if(!force&&Math.abs(width-lastLayoutWidth)<2&&Math.abs(height-lastLayoutHeight)<2)return false;
    lastLayoutWidth=width;lastLayoutHeight=height;
    viewWidth=760*width/height;
    const squeeze=Math.min(1,viewWidth/1200);
    cellScale=stage===0?Math.max(.95,Math.min(1.35,squeeze*1.25))
      :stage===2?Math.max(.42,squeeze)
      :Math.max(.6,Math.min(1.1,squeeze*1.35));
    const left=unit(110), right=viewWidth-unit(150);
    projectX=(x)=>left+(x-125)*(right-left)/915;
    scene={
      ...scenes[stage],
      nodes:scenes[stage].nodes.map(n=>({...n,x:projectX(n.x)})),
      edges:scenes[stage].edges.map(e=>({...e}))
    };
    svg.setAttribute('viewBox',`0 0 ${viewWidth.toFixed(1)} 760`);
    return true;
  }
  function edgeGeometry(edge){
    const a=lookup(edge.from), b=edge.exit?{x:viewWidth+unit(80),y:a.y}:lookup(edge.to);
    const start={x:a.x+unit(edge.mod&&edge.delta>0?-38:38),y:a.y+unit(37)};
    const receptor=edge.mod?modReceptor(edge,b):null;
    const cleft=Math.max(unit(44),22*760/(lastLayoutHeight||760));
    const end=edge.exit?{x:viewWidth+unit(80),y:a.y+unit(37)}
      :edge.mod?{x:receptor.x+(edge.delta<0?-.44:.44)*cleft,y:receptor.y-.9*cleft}
      :{x:b.x-unit(130),y:b.y-unit(33)};
    if(stage===2&&edge.from==='A'&&edge.to==='I'){
      end.x=b.x-unit(105);end.y=b.y+unit(70);
      return {start,end,d:`M ${start.x} ${start.y} C ${projectX(270)} 170, ${projectX(305)} 385, ${projectX(440)} 400 C ${projectX(555)} 412, ${projectX(650)} 410, ${end.x} ${end.y}`};
    }
    const dx=end.x-start.x;
    const bend=edge.mod?0:Math.min(unit(85),Math.max(unit(24),Math.abs(dx)*.16));
    return {start,end,d:`M ${start.x} ${start.y} C ${start.x+dx*.3} ${start.y+bend}, ${end.x-dx*.3} ${end.y+bend*.2}, ${end.x} ${end.y}`};
  }
  function createGraph(){
    svg.replaceChildren();
    const defs=addSvg('defs');
    const fade=addSvg('linearGradient',{id:'trace-fade',x1:'0%',x2:'100%',y1:'0%',y2:'0%'},defs);
    addSvg('stop',{offset:'0%',class:'trace-stop-old'},fade);
    addSvg('stop',{offset:'100%',class:'trace-stop-new'},fade);
    const edges=addSvg('g',{'aria-hidden':'true'});
    scene.edges.forEach((edge,index)=>{
      const {d}=edgeGeometry(edge);
      const enterStyle=`--enter-delay:${Math.min(index,7)*45}ms`;
      edge.path=addSvg('path',{d,class:'svg-path'+(edge.mod?' mod-path':'')+(edge.w<0?' inhibitory-path':''),style:enterStyle},edges);
      const width=(7.5+Math.min(4.5,Math.abs(edge.w)*3)).toFixed(1);
      addSvg('path',{d,class:'myelin-path'+(edge.w<0?' inhibitory-myelin':''),style:`${enterStyle};--myelin-width:${width}px`},edges);
    });
    const nodesGroup=addSvg('g');
    scene.nodes.forEach((n,index)=>{
      const g=addSvg('g',{class:`svg-node ${n.type}`,id:'node-'+n.id,style:`--enter-delay:${110+index*58}ms`},nodesGroup);
      if((n.type==='input'||n.type==='modulator') && !(stage===5&&n.type==='modulator')){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',`Fire ${n.name.toLowerCase()}`);g.dataset.input=n.id;}
      if(stage===2&&n.type==='input'&&lastLayoutWidth<350){
        const hitRadius=22*760/lastLayoutHeight;
        addSvg('circle',{cx:n.x,cy:n.y,r:hitRadius,fill:'transparent','pointer-events':'all'},g);
      }
      const art={href:'lab-assets/neuron-body.svg',x:n.x-unit(80),y:n.y-unit(82),width:unit(190),height:unit(190),class:'neuron-art'};
      if(n.id==='MR')art.transform=`translate(${2*n.x} 0) scale(-1 1)`;
      addSvg('image',art,g);
      if(!(stage===2&&n.type==='input')){
        if(n.type==='hidden'||n.type==='output'||n.type==='inhibitory'){
          const y=traceBaseline(n)-unit(threshold(n.id)*20);
          addSvg('line',{x1:n.x-unit(42),x2:n.x+unit(140),y1:y,y2:y,class:'trace-threshold',id:'threshold-line-'+n.id},g);
          addSvg('circle',{cx:n.x+unit(140),cy:y,r:unit(2.6),class:'threshold-dot',id:'threshold-dot-'+n.id},g);
        }
        addSvg('path',{d:`M ${n.x-unit(42)} ${traceBaseline(n)} H ${n.x+unit(140)}`,class:'trace-path',id:'trace-'+n.id},g);
      }
      // Output labels sit beside the soma, clear of their threshold traces.
      const sideLabel=stage===2||n.type==='output';
      const labelX=n.x+unit(sideLabel?102:49);
      const labelY=n.y+unit(sideLabel?12:153);
      addSvg('text',{x:labelX,y:labelY,class:'node-letter'},g).textContent=n.label||n.id;
    });
    if(stage>=3 && stage<=5){
      const relay=lookup('H');
      const current=stage===4?`τ ${ (membraneTau/1000).toFixed(1)} s`:`θ ${relayThreshold.toFixed(2)}`;
      addSvg('text',{x:relay.x+unit(55),y:relay.y+unit(245),class:'threshold-readout',id:'relay-threshold'},nodesGroup).textContent=current;
    }
    addSvg('g',{id:'particle-layer','aria-hidden':'true'});
    updateVisual();
  }
  function onSvgClick(e){
    const node=e.target.closest('[data-input]');
    if(node&&svg.contains(node)){
      node.blur?.();
      stimulate(node.dataset.input);
    }
  }
  function onSvgKeydown(e){const node=e.target.closest('[data-input]');if(node&&(e.key==='Enter'||e.key===' ')){e.preventDefault();stimulate(node.dataset.input);}}
  function particle(edge){
    if(reducedMotion)return;
    const layer=$('#particle-layer');if(!layer)return;
    const path=edge.path,len=path.getTotalLength();
    const p=addSvg('circle',{r:5,class:'spike-particle'+(edge.mod?' mod-spike-particle':'')},layer);
    const begin=performance.now(),duration=edge.w<0?250:430;
    function step(t){if(!p.isConnected)return;const u=Math.min((t-begin)/duration,1);const point=path.getPointAtLength(len*u);p.setAttribute('cx',point.x);p.setAttribute('cy',point.y);if(u>=1)p.remove();else requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  function release(edge){
    if(edge.exit)return 0;
    if(reducedMotion)return 35;
    const layer=$('#particle-layer'),b=lookup(edge.to),start=edge.path.getPointAtLength(edge.path.getTotalLength());
    const count=edge.mod?24:Math.min(32,14+Math.round(16*Math.abs(edge.w)));
    const travel=240, releaseWindow=162;
    const gaussian=()=>Math.sqrt(-2*Math.log(Math.max(Math.random(),1e-6)))*Math.cos(2*Math.PI*Math.random());
    const end=edge.mod?modReceptor(edge,b)
      :stage===2&&edge.from==='A'&&edge.to==='I'?{x:b.x-unit(48),y:b.y+unit(55)}
      :{x:b.x-unit(75),y:start.y};
    for(let i=0;i<count;i++){
      const radius=Math.max(1.9,Math.min(3.3,2.6+gaussian()*.35));
      const p=addSvg('circle',{r:radius,cx:start.x,cy:start.y,class:'transmitter'+(edge.mod?' mod-transmitter':'')+(edge.w<0?' inhibitory-transmitter':'')},layer);
      const delay=Math.max(0,Math.min(releaseWindow,releaseWindow*.43+gaussian()*releaseWindow*.23));
      const origin={x:start.x+gaussian()*unit(4),y:start.y+gaussian()*unit(4)};
      const endpointSpread=edge.mod?unit(3):unit(7);
      const pathSpread=edge.mod?unit(16):unit(18);
      const finish={x:end.x+gaussian()*endpointSpread,y:end.y+gaussian()*endpointSpread};
      const control={x:(origin.x+finish.x)/2+gaussian()*pathSpread,y:(origin.y+finish.y)/2+gaussian()*pathSpread};
      const begin=performance.now()+delay;
      function step(t){
        if(!p.isConnected)return;
        const u=Math.max(0,Math.min((t-begin)/travel,1));
        const a=(1-u)*(1-u),b=2*(1-u)*u,c=u*u;
        p.setAttribute('cx',a*origin.x+b*control.x+c*finish.x);
        p.setAttribute('cy',a*origin.y+b*control.y+c*finish.y);
        p.style.opacity=String(Math.min(1,u*10)*(1-u*.55));
        if(u>=1)p.remove();else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    return travel+releaseWindow+20;
  }
  function recordTrace(id,at,value){
    const history=traces[id]||(traces[id]=[]);
    history.push({at,value});
    while(history.length&&history[0].at<at-3600)history.shift();
  }
  function emitThresholdSpike(id,at){
    const state=modelStates[id],node=lookup(id);
    // The narrow peak marks the binary spike event; the state below resets at that crossing.
    recordTrace(id,at,Math.max(state.mem,threshold(id)+.45));
    state.mem=0;
    state.refractoryUntil=at+(isSource(node)?160:230);
    if(isSource(node))state.syn=0;
    recordTrace(id,at+.1,0);
    fire(id,state.origin||id);
  }
  function advanceNetwork(now){
    if(!lastModelTime){lastModelTime=now;return;}
    if(now-lastModelTime>1500){
      const skipped=now-lastModelTime-500;
      for(const node of scene.nodes){
        const state=modelStates[node.id];
        state.syn*=Math.exp(-skipped/synapseTime(node));
        state.mem*=Math.exp(-skipped/membraneTime(node));
      }
      lastModelTime=now-500;
    }
    while(lastModelTime<now-.01){
      const dt=Math.min(modelStep,now-lastModelTime),at=lastModelTime+dt;
      for(const node of scene.nodes){
        const state=modelStates[node.id];
        state.syn*=Math.exp(-dt/synapseTime(node));
        if(at<state.refractoryUntil){state.mem=0;recordTrace(node.id,at,0);continue;}
        const beta=Math.exp(-dt/membraneTime(node));
        const coupling=isSource(node)?1-beta:1-Math.exp(-dt/membraneCouplingTau);
        state.mem=beta*state.mem+coupling*state.syn;
        if(state.mem>=threshold(node.id))emitThresholdSpike(node.id,at);
        else recordTrace(node.id,at,state.mem);
      }
      lastModelTime=at;
    }
  }
  function updateVisual(){
    scene.nodes.forEach(n=>{const g=$('#node-'+n.id);if(g)g.classList.toggle('firing',firedNodes.has(n.id));});
  }
  function drawTraces(now){
    advanceNetwork(now);
    const traceWindow=stage===4?3500:stage===5?2500:1500;
    scene.nodes.forEach(n=>{
      const history=traces[n.id]||[];
      const traceY=traceBaseline(n), traceStart=n.x-unit(42);
      const yFor=v=>(traceY-Math.max(-.6,Math.min(2.3,v))*unit(20)).toFixed(1);
      const points=history.filter(item=>item.at>=now-traceWindow).map(item=>`${(traceStart+Math.max(0,Math.min(1,(item.at-now+traceWindow)/traceWindow))*unit(182)).toFixed(1)} ${yFor(item.value)}`);
      const path=$('#trace-'+n.id);
      if(path){
        path.setAttribute('d',`M ${traceStart} ${traceY}`+(points.length?' L '+points.join(' L '):'')+` L ${n.x+unit(140)} ${yFor(modelStates[n.id].mem)}`);
        const activityAge=now-(traceActivity[n.id]?? -Infinity);
        path.style.opacity=String(Math.max(0,Math.min(1,(4000-activityAge)/1600)));
      }
    });
  }
  function updateThresholdLine(id){
    const n=lookup(id);if(!n)return;
    const y=traceBaseline(n)-unit(threshold(id)*20);
    const line=$('#threshold-line-'+id),dot=$('#threshold-dot-'+id);
    if(line){line.setAttribute('y1',y);line.setAttribute('y2',y);}
    if(dot)dot.setAttribute('cy',y);
  }
  function updateExperimentReadout(){
    const readout=$('#relay-threshold');
    if(readout)readout.textContent=stage===4?`τ ${(membraneTau/1000).toFixed(1)} s`:`θ ${relayThreshold.toFixed(2)}`;
    updateThresholdLine('H');
  }
  function recordTrialOutput(origin){
    if(stage!==5 || !trial || !trial.active)return;
    if(origin==='A')trial.hits++;
    if(origin==='B')trial.falseAlarms++;
    const kind=origin==='B'?'Noise triggered an output spike.':'The signal was detected.';
    feedback(kind);
  }
  function formatTrialResult(r){
    if(!r)return 'Not tested yet';
    return `${r.falseAlarms} false alarm${r.falseAlarms===1?'':'s'} · ${r.hits>0?'signal detected':'signal missed'}`;
  }
  const resultTimers=new WeakMap();
  function resultText(element,value){
    if(element.textContent===value)return;
    clearTimeout(resultTimers.get(element));
    if(reducedMotion){element.textContent=value;return;}
    element.classList.add('is-changing');
    resultTimers.set(element,setTimeout(()=>{
      element.textContent=value;
      requestAnimationFrame(()=>element.classList.remove('is-changing'));
    },120));
  }
  function updateTrialUI(){
    $('#mode-fixed').classList.toggle('active',adaptiveMode==='fixed');
    $('#mode-adaptive').classList.toggle('active',adaptiveMode==='adaptive');
    $('#mode-fixed').setAttribute('aria-pressed',String(adaptiveMode==='fixed'));
    $('#mode-adaptive').setAttribute('aria-pressed',String(adaptiveMode==='adaptive'));
    resultText($('#fixed-result'),formatTrialResult(trialResults.fixed));
    resultText($('#adaptive-result'),formatTrialResult(trialResults.adaptive));
    $('#replay-trial').disabled=replayActive;
    $('#replay-trial').setAttribute('aria-busy',String(replayActive));
  }
  function cancelReplays(){
    replayTimers.forEach(clearTimeout);replayTimers=[];replayActive=false;trial=null;
    const tau=$('#replay-train');if(tau){tau.disabled=false;tau.setAttribute('aria-busy','false');}
    if($('#mode-fixed'))updateTrialUI();
  }
  function after(delay,fn){
    const token=revision;
    replayTimers.push(setTimeout(()=>{if(token===revision)fn();},delay));
  }
  function replayInputTrain(){
    if(stage!==4||replayActive)return;
    replayActive=true;tauReplayFired=false;
    $('#replay-train').disabled=true;$('#replay-train').setAttribute('aria-busy','true');
    feedback('Three identical input spikes are on their way. Watch H’s trace.');
    [0,750,1500].forEach(ms=>after(ms,()=>injectSource('A')));
    after(3000,()=>{
      replayActive=false;$('#replay-train').disabled=false;$('#replay-train').setAttribute('aria-busy','false');
      feedback(tauReplayFired?`✓ H fired with τ ${(membraneTau/1000).toFixed(1)} s. Compare with faster leakage.`:
        `At τ ${(membraneTau/1000).toFixed(1)} s, the same three spikes faded before H could fire. Try τ↑.`);
    });
  }
  function setAdaptiveMode(mode){
    if(stage!==5)return;
    adaptiveMode=mode;
    resetState();
    updateTrialUI();
    feedback(mode==='fixed'?'Fixed parameters throughout. Replay the sequence.':'Adaptive threshold: high during noise, lower when the signal arrives. Replay to compare.');
  }
  function replayAdaptiveTrial(){
    if(stage!==5||replayActive)return;
    resetState();
    replayActive=true;
    trial={mode:adaptiveMode,active:true,hits:0,falseAlarms:0};
    updateTrialUI();
    feedback('First comes a burst of background noise; then the same weak target signal.');
    if(adaptiveMode==='adaptive'){
      after(0,()=>injectSource('MR')); // high threshold during noisy interval
      after(2400,()=>injectSource('ML')); // lower threshold during the dip
    }
    after(700,()=>feedback('Background noise: several closely spaced spikes enter the relay.'));
    [700,920,1140].forEach(ms=>after(ms,()=>injectSource('B')));
    after(2800,()=>feedback('A quieter moment follows. The weak target signal is next.'));
    [2950,3190].forEach(ms=>after(ms,()=>injectSource('A')));
    after(6500,()=>{
      trial.active=false;
      trialResults[adaptiveMode]={hits:trial.hits,falseAlarms:trial.falseAlarms};
      const result=trialResults[adaptiveMode];
      feedback(`${adaptiveMode==='fixed'?'Fixed':'Adaptive'} network: ${formatTrialResult(result)}. ${adaptiveMode==='fixed'?'Now try adaptive.':'Compare the two results below.'}`);
      trial=null;replayActive=false;updateTrialUI();
    });
  }
  function markFiring(id){
    firedNodes.add(id);updateVisual();const token=revision;
    clearTimeout(firingTimers.get(id));
    firingTimers.set(id,setTimeout(()=>{if(token!==revision)return;firedNodes.delete(id);updateVisual();firingTimers.delete(id);},reducedMotion?80:480));
  }
  function fire(id,origin=id){
    traceActivity[id]=timeNow();
    markFiring(id);
    if(stage===0)feedback('A spike travelled along the axon. Now zoom out.');
    if(stage===1 && id==='H')feedback('The weighted inputs summed. The relay fired.');
    if(stage===1 && id==='O')feedback('The output fired too.');
    if(stage===2 && (id==='L'||id==='R'))feedback(`${id==='L'?'LEFT':'RIGHT'} fired. Try another combination.`);
    if(stage===3 && id==='H')feedback('The relay fired at this threshold.');
    if(stage===3 && id==='O')feedback('Output fired. Raise the threshold and compare how many A spikes it takes.');
    if(stage===4 && id==='H'){tauReplayFired=true;feedback('The relay fired. Slower leakage lets spaced spikes accumulate.');}
    if(stage===5 && id==='O')recordTrialOutput(origin);
    const edges=scene.edges.filter(e=>e.from===id);
    for(const edge of edges){
      const token=revision;
      particle(edge);
      setTimeout(()=>{
        if(token!==revision)return;
        const arrivalDelay=release(edge);
        if(!edge.exit)setTimeout(()=>{
          if(token!==revision)return;
          if(edge.mod)applyModulation(edge);
          else receive(edge.to,edge.w,origin);
        },arrivalDelay);
      },reducedMotion?30:edge.w<0?250:430);
    }
  }
  function applyModulation(edge){
    advanceNetwork(timeNow());
    if(stage===4&&Number.isFinite(edge.tauDelta)){
      membraneTau=Math.max(800,Math.min(5200,membraneTau+edge.tauDelta));
      updateExperimentReadout();
      feedback(`The membrane now ${edge.tauDelta>0?'holds onto':'forgets'} input ${edge.tauDelta>0?'longer':'faster'}: τ ${(membraneTau/1000).toFixed(1)} s.`);
      return;
    }
    relayThreshold=Math.max(.25,Math.min(2.1,relayThreshold+edge.delta));
    updateExperimentReadout();
    if(stage!==5)feedback(`Relay threshold ${edge.delta<0?'lowered':'raised'} to ${relayThreshold.toFixed(2)}.`);
    if(edge.delta<0 && modelStates.H.mem>=relayThreshold)emitThresholdSpike('H',timeNow());
  }
  function receive(id,weight,origin=id){
    advanceNetwork(timeNow());
    const state=modelStates[id];
    state.syn+=weight*synapticGain();
    state.origin=origin;
    traceActivity[id]=timeNow();
    if(stage===1&&id==='H')feedback('The relay is integrating its inputs. Watch the trace.');
    if(stage===2&&weight<0)feedback('Inhibition is lowering the right output’s potential.');
    if(stage===2&&weight>=0&&(id==='HL'||id==='HR'))feedback('A weighted input is raising the relay potential.');
    if(stage===3&&id==='H')feedback('Watch whether the relay reaches threshold.');
    if(stage===4&&id==='H'&&!replayActive)feedback('The input is fading; a longer τ can help spikes sum.');
  }
  function injectSource(id){
    advanceNetwork(timeNow());
    const state=modelStates[id];
    state.syn+=3.5;
    state.origin=id;
    traceActivity[id]=timeNow();
  }
  function stimulate(id){
    if(stage===6)return;
    const node=lookup(id);if(!node||(node.type!=='input'&&node.type!=='modulator'))return;
    if(stage===4&&replayActive){feedback('Finish this replay before changing τ, so the comparison stays fair.');return;}
    if(stage===5&&replayActive)return;
    if(stage===5&&node.type==='modulator')return;
    if(stage!==0){
      if(stage===1)feedback(`Follow ${id}'s spike to the relay.`);
      if(stage===2)feedback(`Input ${id} fired. Follow its effects through the network.`);
      if(stage===3)feedback('Watch whether the relay responds.');
      if(stage===3&&node.type==='modulator')feedback(`${id==='ML'?'Lowering':'Raising'} signal is travelling to the relay.`);
      if(stage===4&&node.type==='modulator')feedback(`${id==='ML'?'Faster':'Slower'} leak signal is travelling to the relay.`);
      if(stage===5)feedback(`${id==='A'?'Signal':'Noise'} input fired. Try a full replay to compare the conditions.`);
    }
    injectSource(id);
  }
  function resetState(){
    revision++;
    cancelReplays();
    relayThreshold=stage===3?1.25:1.0;membraneTau=1200;
    firingTimers.forEach(clearTimeout);firingTimers.clear();
    firedNodes=new Set();traces={};traceActivity={};
    modelStates=Object.fromEntries(scene.nodes.map(node=>[node.id,{syn:0,mem:0,refractoryUntil:0,origin:node.id}]));
    lastModelTime=timeNow();
    createGraph();
    feedback(stageContent[stage].initial,true);
    drawTraces(timeNow());
    if(stage===5)updateTrialUI();
  }
  let sceneEnterTimer=0;
  function setStage(nextStage){
    setModelNote(false);
    stage=Math.max(0,Math.min(6,nextStage));
    if(stage===5){adaptiveMode='fixed';trialResults={fixed:null,adaptive:null};}
    document.body.dataset.stage=String(stage);
    setText('#chapter-kicker',stageContent[stage].kicker);setText('#chapter-title',stageContent[stage].title);setText('#chapter-description',stageContent[stage].description);
    setText('#interaction-hint',hints[stage]);
    const progress=$('#lab-progress');
    const pct=Math.round(stage/6*100);
    progress.style.setProperty('--progress',`${pct}%`);
    progress.setAttribute('aria-valuenow',String(pct));
    progress.setAttribute('aria-valuetext',`Chapter ${stage+1} of 7`);
    $('#tau-controls').hidden=stage!==4;
    $('#adaptive-controls').hidden=stage!==5;
    const research=$('#research-end'),learning=$('.learning-shell'),restart=$('#restart-btn');
    research.inert=stage!==6;
    research.setAttribute('aria-hidden',String(stage!==6));
    learning.inert=stage===6;
    learning.setAttribute('aria-hidden',String(stage===6));
    restart.tabIndex=stage===6?0:-1;
    restart.setAttribute('aria-hidden',String(stage!==6));
    $('#previous-btn').disabled=stage===0;
    $('#next-btn').disabled=stage===6;
    reserveFeedbackSpace();
    layoutScene(true);
    resetState();
    const entering=[$('.lab-stage-header'),svg,$('.lab-interaction'),$('.lab-extras')];
    entering.forEach(el=>el.classList.remove('scene-enter'));
    void svg.offsetWidth;
    entering.forEach(el=>el.classList.add('scene-enter'));
    clearTimeout(sceneEnterTimer);
    sceneEnterTimer=setTimeout(()=>entering.forEach(el=>el.classList.remove('scene-enter')),1250);
  }
  let chapterChangeTimer=0,navRestTimer=0;
  function navigateTo(nextStage){
    if(nextStage<0||nextStage>6||document.body.classList.contains('chapter-changing'))return;
    if(reducedMotion){setStage(nextStage);return;}
    document.body.classList.add('chapter-changing','nav-resting');
    clearTimeout(chapterChangeTimer);clearTimeout(navRestTimer);
    chapterChangeTimer=setTimeout(()=>{
      setStage(nextStage);
      requestAnimationFrame(()=>document.body.classList.remove('chapter-changing'));
    },190);
    navRestTimer=setTimeout(()=>document.body.classList.remove('nav-resting'),980);
  }
  svg.addEventListener('click',onSvgClick);
  svg.addEventListener('keydown',onSvgKeydown);
  document.addEventListener('keydown',(event)=>{
    if(event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey||stage===6)return;
    const element=event.target;
    if(element.closest('input,textarea,select,[contenteditable="true"]'))return;
    const key=event.key.toLowerCase();
    if(key===' '&&element.closest('button,a'))return;
    const id=stage===0?(key===' '||key==='a'?'N':null)
      :stage===1&&'ab'.includes(key)?key.toUpperCase()
      :stage===2&&'abcd'.includes(key)?key.toUpperCase()
      :stage===3||stage===4?(key==='a'?'A':key==='arrowdown'?'ML':key==='arrowup'?'MR':null)
      :stage===5?(key==='a'?'A':key==='b'?'B':null):null;
    if(!id)return;
    event.preventDefault();
    stimulate(id);
  });
  $('#next-btn').addEventListener('click',(event)=>{event.currentTarget.blur();navigateTo(stage+1);});
  $('#previous-btn').addEventListener('click',(event)=>{event.currentTarget.blur();navigateTo(stage-1);});
  $('#restart-btn').addEventListener('click',(event)=>{event.currentTarget.blur();navigateTo(0);});
  $('#reset-btn').addEventListener('click',()=>{if(stage===5)trialResults={fixed:null,adaptive:null};resetState();});
  $('#replay-train').addEventListener('click',replayInputTrain);
  $('#mode-fixed').addEventListener('click',()=>setAdaptiveMode('fixed'));
  $('#mode-adaptive').addEventListener('click',()=>setAdaptiveMode('adaptive'));
  $('#replay-trial').addEventListener('click',replayAdaptiveTrial);
  $('#model-note-toggle').addEventListener('click',()=>setModelNote(!$('.lab-footnote').classList.contains('is-open')));
  setStage(0);
  let resizeTicket=0;
  window.addEventListener('resize',()=>{
    const ticket=++resizeTicket;
    setTimeout(()=>{
      if(ticket!==resizeTicket)return;
      reserveFeedbackSpace();
      if(stage!==6&&layoutScene())resetState();
    },120);
  });
  let lastTraceFrame=0;
  function animateTraces(now){
    if(document.visibilityState==='visible'&&stage!==6&&now-lastTraceFrame>=12){drawTraces(now);lastTraceFrame=now;}
    requestAnimationFrame(animateTraces);
  }
  requestAnimationFrame(animateTraces);
})();
