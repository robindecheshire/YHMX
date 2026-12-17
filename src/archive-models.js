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
export function stereo(){
  const root=new T.Group(),body=makePart(root,0,-.45,-.39),caps=makePart(root,-.42,.37,.25),bridge=makePart(root,.46,.09,.38),meshPart=makePart(root,0,.7,.54),connector=makePart(root,0,-.73,-.42);
  drum(body,indigo,0,-.58,0,.49,1.87,0,64,.39);drum(body,ivory,0,-.69,0,.5,.22,0)
  for(let i=0;i<34;i++){const a=TAU*i/34;const bar=box(body,m.charcoal,.454*Math.sin(a),-.98,.454*Math.cos(a),.046,.54,.039,.01);bar.rotation.y=a}
  label(body,'TS / 05', '#e6dabf',0,-.44,.493,.59,.13)
  ring(bridge,brass,0,.372,0,.533,.409,.19,.022,0);box(bridge,m.steel,0,.61,0,1.39,.2,.47,.066)
  for(const side of [-1,1]){
    const x=side*.43;
    sphere(caps,m.charcoal,x,.94,0,.42,.48,.36);drum(caps,brass,x,.94,.13,.34,.22)
    drum(caps,indigo,x,.94,.27,.29,.043);ring(caps,vermilion,x,.94,.302,.321,.299,.042)
    shift(meshPart,side*.17,.2,0)
    sphere(meshPart,m.steel,x,.95,.039,.439,.522,.381)
    for(let row=0;row<13;row++)for(let col=0;col<15;col++){
      const fx=(col-7)/8,fy=(row-6)/7,k=fx*fx+fy*fy;if(k>.82)continue
      drum(meshPart,m.black,x+fx*.423,.956+fy*.504,.039+.382*Math.sqrt(1-k),.011,.032,HALF,8)
    }
    shift(meshPart)
  }
  ring(connector,m.steel,0,-1.67,0,.36,.26,.28,.021,0)
  for(const [x,z] of [[.105,.089],[-.105,.089],[0,-.132]])drum(connector,brass,x,-1.75,z,.047,.19,0,22)
  return assemble(root)
}

