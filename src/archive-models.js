import * as T from 'three'
import {m,TAU,HALF,makePart,box,drum,ring,sphere,screw,cord,texture,image,label,shift,assemble} from './solids.js'

const surface=(hex,metalness=.22,roughness=.46)=>new T.MeshStandardMaterial({color:hex,metalness,roughness})
const indigo=surface(0x223c4c,.52), vermilion=surface(0xbd5941,.46), ivory=surface(0xddd2b3,.23), brass=surface(0xad8457,.71)
function paintTrace(c,w,h,site=0,gain=.55,phase=0){
  c.fillStyle='#172e38';c.fillRect(0,0,w,h)
  c.strokeStyle='#405c60';c.lineWidth=1
  for(let x=12;x<w;x+=24){c.beginPath();c.moveTo(x,7);c.lineTo(x,h-7);c.stroke()}
  for(let y=10;y<h;y+=23){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y);c.stroke()}
  c.strokeStyle='#e0b27a';c.lineWidth=2
  for(let k=0;k<2;k++){c.beginPath();for(let x=8;x<w-7;x+=2){const y=25+k*53+Math.sin(x*.072+k+phase)*Math.sin(x*.012+.4+site)*(7+25*gain)+Math.sin(x*.169+phase)*8*gain;if(x===8)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
  c.fillStyle='#b6a889';c.font='12px monospace';c.fillText('A / B     ARCHIVE MONITOR',8,h-10)
}
const disc=(g,x,y,z,r,accent=brass)=>{
  drum(g,m.charcoal,x,y,z,r,.078,HALF,64)
  for(let i=0;i<12;i++)ring(g,i%4===0?m.alum:m.titanium,x,y,z+.046,r*(.48+i*.037),r*(.471+i*.037),.013,.003,HALF,64)
  drum(g,accent,x,y,z+.061,r*.34,.044,HALF,56)
  drum(g,m.steel,x,y,z+.091,r*.12,.057)
};
export function monitor(){
  const root=new T.Group(),frame=makePart(root,0,0,-.33),panel=makePart(root,-.55,.32,.3),
    dial=makePart(root,.79,.29,.448),display=makePart(root,0,.48,.94),rear=makePart(root,-.1,-.32,-.8);
  box(frame,indigo,0,0,0,3.57,2.51,1.28,.16);box(frame,m.charcoal,0,0,-.65,3.32,2.24,.12,.10)
  for(const x of [-1.32,1.32])for(const y of [-.99,.99])screw(frame,x,y,.696,.044)
  box(panel,ivory,0,0,.68,3.42,2.36,.09,.072);box(panel,indigo,-.49,.31,.732,2.12,1.24,.074,.05)
  for(let i=0;i<9;i++)box(panel,m.titanium,-1.36+i*.22,-.61,.75,.034,.22,.025)
  label(panel,'TS / 03', '#233747',-.91,-.92,.76,.64,.115);label(panel,'SIGNAL', '#233747',1.15,-.93,.76,.56,.102)
  drum(dial,m.steel,1.09,.48,.79,.35,.15);
  for(let i=0;i<42;i++){const a=i*TAU/42;box(dial,m.charcoal,1.09+.32*Math.sin(a),.48+.32*Math.cos(a),.895,.025,.055,.13,0,-a)}
  drum(dial,vermilion,1.09,.48,.938,.26,.11);box(dial,ivory,1.09,.655,1,.025,.115,.018)
  for(let i=0;i<2;i++)drum(dial,brass,.85+i*.46,-.43,.81,.11,.12)
  shift(display,0,0,.25);box(display,m.charcoal,-.49,.31,.782,2.04,1.13,.12,.04);const waveform=texture(440,138,paintTrace,false);image(display,waveform,-.49,.31,.847,1.92,1.015)
  box(rear,m.alum,0,0,-.7,3.12,2.08,.12,.065);for(let i=0;i<11;i++)box(rear,indigo,-1.1+i*.22,.63,-.764,.11,.33,.026,.008)
  let site=0,level=.55,last=-1;
  const update=phase=>{const c=waveform.map.image.getContext('2d');paintTrace(c,440,138,site,level,phase);waveform.map.needsUpdate=true};
  root.userData.tune=(next,levelNext)=>{if(site===next&&level===levelNext)return;site=next;level=levelNext;update(0)};
  root.userData.sweep=(time,visible)=>{if(!visible||!Number.isFinite(time)||time>2.25)return;const n=Math.floor(time*16);if(last!==n){last=n;update(n*.27)}};
  return assemble(root)
}
export function reelDeck(){
  const root=new T.Group(),body=makePart(root,0,-.23,-.44),left=makePart(root,-.55,.48,.56),right=makePart(root,.54,.53,.58),bridge=makePart(root,-.12,-.48,.61),controls=makePart(root,.42,-.47,.77),chassis=makePart(root,0,-.32,-.91);
  box(body,indigo,0,0,0,3.94,3.05,1.18,.15);box(body,ivory,0,0,.64,3.73,2.86,.15,.10)
  for(const x of [-1.63,1.63])for(const y of [-1.19,1.19])screw(body,x,y,.74,.046)
  label(body,'TS / 04  ·  TWO TRACK', '#223c4c',0,-1.13,.73,1.66,.13)
  disc(left,-.93,.54,.84,.65,vermilion);disc(right,.93,.54,.84,.65)
  for(const x of [-.93,.93]){drum(bridge,m.steel,x,-.19,.84,.116,.17);drum(bridge,m.black,x,-.20,.98,.07,.045)}
  box(bridge,indigo,0,-.32,.86,1.21,.36,.25,.08)
  for(const x of [-.22,.22])box(bridge,brass,x,-.298,1.013,.24,.15,.05,.023)
  cord(bridge,m.vinyl,[[-1.5,.45,.95],[-1.27,-.14,.96],[-.91,-.295,.98],[-.28,-.25,.99],[.3,-.25,.99],[.9,-.295,.98],[1.27,-.15,.96],[1.5,.45,.95]],.024)
  for(let i=0;i<5;i++)box(controls,i===1?vermilion:m.charcoal,-1.23+i*.39,-.82,.8,.29,.25,.17,.04)
  drum(controls,m.steel,1.35,-.75,.83,.27,.19);drum(controls,brass,1.35,-.75,.963,.19,.05)
  box(chassis,indigo,0,0,-.61,3.54,2.71,.10,.084);for(let i=0;i<15;i++)box(chassis,m.charcoal,-1.19+i*.17,.66,-.676,.085,.65,.024,.01)
  assemble(root)
  const wind=[left,right].map((group,i)=>({x:i?.93:-.93,y:.54,children:group.children.map(mesh=>[mesh,mesh.position.clone(),mesh.rotation.z])}));
  root.userData.pose=(time,value)=>{
    for(let i=0;i<wind.length;i++){
      const angle=time*(.63+i*.21),cs=Math.cos(angle),sn=Math.sin(angle),{x,y,children}=wind[i];
      for(const [mesh,zero,rz] of children){
        const dx=zero.x-x,dy=zero.y-y;
        mesh.position.set(x+dx*cs-dy*sn,y+dx*sn+dy*cs,zero.z);mesh.rotation.z=rz+angle;
      }
    }
    return value??(.5+.22*Math.sin(time*.71))
  }
  return root
}
// Interpretive white-ear binaural exhibit. Dimensions are illustrative.
export function stereo(){
  const root=new T.Group()
  const body=makePart(root),plates=makePart(root,0,0,.62)
  const capsules=makePart(root,0,.2,0),ears=makePart(root),shoe=makePart(root,0,-.58,0)
  const silicone=surface(0xfffdf2,.015,.66),fold=surface(0xd4cfc2,.025,.73)
  box(body,m.charcoal,0,0,0,2.68,1.32,1.31,.115)
  box(plates,m.dark,0,0,.67,2.49,1.15,.06,.05)
  label(plates,'3Dio','#f6f5ed',0,.12,.706,1.18,.46)
  label(plates,'B I N A U R A L','#c2c7cc',0,-.245,.707,.86,.095)
  for(const side of [-1,1]){
    for(const y of [-.46,.46])screw(plates,1.12*side,y,.701,.042)
    label(plates,side<0?'R':'L','#eeeef1',side*.93,.03,.71,.14,.17)
    for(const [x,r,h,mat] of [[1.32,.65,.09,m.steel],[1.41,.68,.14,m.rubber],[1.49,.64,.035,m.alum]]){
      drum(body,mat,x*side,0,0,r,h,0).rotation.z=HALF
    }
    shift(capsules,.48*side,0,0)
    drum(capsules,brass,1.57*side,0,0,.16,.27,0).rotation.z=HALF
    drum(capsules,m.black,1.71*side,0,0,.123,.018,0).rotation.z=HALF
    shift(ears,1.14*side,0,0)
    drum(ears,silicone,side*1.61,0,0,.65,.21,0).rotation.z=HALF
    sphere(ears,silicone,side*1.75,.045,0,.175,.611,.38)
    sphere(ears,fold,side*1.88,.103,-.04,.065,.42,.239)
    // Helix, antihelix, tragus and concha, viewed along the microphone axis.
    const curve=(points,r)=>cord(ears,silicone,points.map(([y,z,x])=>[side*x,y,z]),r)
    curve([[-.43,.02,1.9],[-.31,-.18,1.98],[.01,-.32,2.03],[.36,-.31,2.04],[.54,-.15,2.02],[.57,.11,2],[.39,.29,1.96],[.19,.25,1.94],[.11,.09,1.98]],.087)
    curve([[-.22,.01,1.96],[-.04,-.15,1.99],[.12,-.14,1.99],[.34,.015,1.98]],.057)
    curve([[.09,-.135,1.98],[.23,-.18,1.99],[.31,-.15,1.98]],.043)
    sphere(ears,silicone,side*1.91,-.407,.056,.154,.197,.161)
    sphere(ears,m.charcoal,side*1.948,-.047,.077,.024,.08,.071)
    sphere(ears,silicone,side*1.99,-.078,.193,.083,.128,.079)
    shift(ears)
    drum(body,m.steel,side*.77,.7,0,.098,.09,0)
    drum(body,m.black,side*.77,.79,0,.057,.16,0)
  }
  box(shoe,m.charcoal,0,-.713,0,.93,.12,.87,.05)
  drum(shoe,m.titanium,0,-.85,0,.38,.18,0)
  for(let j=0;j<40;j++){
    const a=j*TAU/40
    drum(shoe,m.rubber,.386*Math.cos(a),-.85,.386*Math.sin(a),.018,.176,0,8)
  }
  ring(shoe,m.steel,0,-1,0,.265,.104,.143,.012,0)
  return assemble(root)
}
