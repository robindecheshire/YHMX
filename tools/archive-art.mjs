import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const svg=(w,h,s)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'
const palettes=[
 ['#e8d6b3','#203746','#51675c','#ba6b4f','#f0d7a3','STUDIO / 01','ROOM TONE'],
 ['#c6d0bb','#233f4a','#567879','#d99064','#f4e0b4','COAST / 02','WATERLINE'],
 ['#dcb38d','#302d3a','#685462','#a94d44','#f5dba8','STAGE / 03','IN THE SPOTLIGHT']
];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const text=(s,x,y,size,color='#203746',extra='')=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-weight="700" font-size="'+size+'" fill="'+color+'" '+extra+'>'+esc(s)+'</text>'
const path=(fn,from,to,step)=>{let d='';for(let x=from;x<=to;x+=step)d+=(x===from?'M':'L')+x.toFixed(1)+' '+fn(x).toFixed(2)+' ';return d}
function stagePlate(mode){
 const ink='#142833',gold='#ffce89',rose='#cc7a71',ivory='#f8dfac';
 const stars=Array.from({length:114},(_,j)=>{const x=(j*317+73)%1570,y=(j*j*53+j*37+11)%491;return '<circle cx="'+x+'" cy="'+y+'" r="'+(j%9===0?2.7:1)+'" fill="'+ivory+'" opacity="'+(.28+(j%5)*.12)+'"/>'}).join('');
 const lights=Array.from({length:35},(_,i)=>{const x=32+i*47,y=754+Math.sin(i*3.74)*31+i%4*11;return '<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%4)+'" fill="'+(i%3?ivory:rose)+'" opacity=".74"/>'}).join('');
 const ribs=Array.from({length:13},(_,i)=>'<path d="M'+(82+i*119)+' 92L'+(213+i*98)+' 557" stroke="#684c59" opacity=".45"/>').join('');
 return svg(1600,880,`<defs><radialGradient id="sky"><stop stop-color="#624751"/><stop offset=".55" stop-color="#2c3342"/><stop offset="1" stop-color="${ink}"/></radialGradient><linearGradient id="light" x2=".5" y2="1"><stop stop-color="#fff3c7" stop-opacity="0"/><stop offset=".53" stop-color="${gold}" stop-opacity=".43"/><stop offset="1" stop-color="#fff3c7" stop-opacity=".07"/></linearGradient><radialGradient id="pool"><stop stop-color="#fff0b9"/><stop offset="1" stop-color="${rose}" stop-opacity=".22"/></radialGradient></defs><rect width="1600" height="880" fill="url(#sky)"/>${stars}<path d="M0 557V165Q220 55 800 65t800 100v390l-133-39V231Q1199 152 800 159T133 235v286z" fill="#343040" stroke="#865e66" stroke-width="3"/>${ribs}<path d="M0 242Q305 144 800 154t800 89" stroke="${rose}" stroke-dasharray="2 22" stroke-width="8" fill="none" opacity=".68"/><path d="M-30 885L315 566Q800 495 1285 566L1630 885Z" fill="#212e3b" stroke="#b77470" stroke-width="3"/><path d="M179 690Q800 601 1421 690m-1294 55q673-76 1346 0m-1406 65q733-84 1466 0M362 580l-154 300m288-310-77 310m695-309 77 309m58-298 143 298" fill="none" stroke="#9c6770" opacity=".45"/><path d="M366 130L543 637 939 637 406 130Z M1195 139L683 642h373l171-503z" fill="url(#light)"/><path d="M765 59L581 637h421L836 59z" fill="url(#light)"/><ellipse cx="800" cy="641" rx="245" ry="35" fill="url(#pool)"/><ellipse cx="800" cy="641" rx="204" ry="26" fill="none" stroke="${ivory}" stroke-width="2"/><g stroke="${ivory}" stroke-width="6" stroke-linecap="round"><path d="M800 637V478l27-32m-33 190-24 11m29-10 24 10"/><path d="m824 450 15-16" stroke-width="13"/></g><path d="M-30 775q530-85 863 24t800-42v140H-30z" fill="${ink}" opacity=".83"/>${lights}${mode===1?'':text('STAGE / 03',58,106,29,ivory,'letter-spacing="5"')+text('IN THE SPOTLIGHT',58,145,14,ivory,'letter-spacing="4"')+text('TS–26  /  A FICTIONAL TRIBUTE',58,846,18,ivory,'letter-spacing="4"')}`);
}
function land(i,mode=0){
 if(i===2)return stagePlate(mode);
 const [paper,ink,shadow,amber,light,station,metric]=palettes[i];
 const pic=mode===1?0:1, clip='<clipPath id="cut"><rect x="0" y="0" width="1600" height="880"/></clipPath>';
 const plates=Array.from({length:14},(_,k)=>{
   const y=375+k*30, phase=k*.24+2*i;
   const f=x=>y+Math.sin((x+40*k)*.0044+phase)*(111-k*4)+Math.sin(x*.011+phase)*32+Math.sin(x*.022+k)*10;
   const d=path(f,-6,1610,8);
   return '<path d="'+d+'V900H-10Z" fill="'+(k%3===0?shadow:ink)+'" opacity="'+(.15+k*.044).toFixed(3)+'"/><path d="'+d+'" fill="none" stroke="'+light+'" stroke-width="1.3" opacity=".25"/>'
 }).join('');
 const waves=Array.from({length:40},(_,k)=>'<path d="'+path(x=>547+k*6+Math.sin(x*.006-k*.067+i*.38)*(25+5*i)+Math.sin(x*.016+k*.1)*11+x*.027,-6,1610,8)+'" opacity="'+(.12+k*.009).toFixed(2)+'"/>').join('');
 const coast=[0,1,2].map(k=>{const x=530+k*96+i*134,y=503-k*32+i*18;return '<path d="M'+x+' '+y+'v-160l36 -30 56 19v171l-37 16z M'+(x+36)+' '+(y-190)+'v173" fill="'+light+'" fill-opacity=".24" stroke="'+light+'" stroke-width="1.4"/><path d="M'+(x-36)+' '+(y+6)+'h158" stroke="'+light+'" opacity=".55"/>';}).join('');
 const cross='<path d="M48 72h150m-150 0v63m1504-63h-150m150 0v63M48 804h150m-150 0v-63m1504 63h-150m150 0v-63" stroke="'+ink+'" stroke-width="2" fill="none"/>';
 const grid=Array.from({length:26},(_,n)=>'<path d="M'+(n*64)+' 0v880"/>').join('')+Array.from({length:15},(_,n)=>'<path d="M0 '+(n*64)+'h1600"/>').join('');
 const exact=mode===1?'':cross+text(station,59,107,30,ink,'letter-spacing="6"')+text(metric,59,144,14,ink,'letter-spacing="4"')+text('T / S     2026  ·  FICTIONAL SOUND STUDY',58,842,20,light,'letter-spacing="4"');
 return svg(1600,880,'<defs>'+clip+'<pattern id="dust" width="11" height="7" patternUnits="userSpaceOnUse"><path d="M1 2h1m5 2h1m2-3h1" stroke="'+ink+'" opacity=".18"/></pattern></defs><g clip-path="url(#cut)"><rect width="1600" height="880" fill="'+paper+'"/><g stroke="'+ink+'" opacity=".13">'+grid+'</g><circle cx="'+(1008+i*81)+'" cy="'+(262+i*19)+'" r="'+(114+i*15)+'" fill="'+amber+'" opacity=".86"/><circle cx="'+(1008+i*81)+'" cy="'+(262+i*19)+'" r="'+(135+i*15)+'" fill="none" stroke="'+ink+'" stroke-dasharray="3 8" opacity=".35"/>'+plates+(pic?coast:'')+'<g stroke="'+light+'" stroke-width="1.18" fill="none">'+waves+'</g><rect width="1600" height="880" fill="url(#dust)" opacity=".61"/>'+exact+'</g>');
}
const names=['frame','tape','node','rover','orbit'];
const tags=['OPTICAL CAMERA','CASSETTE','SIGNAL MONITOR','REEL DECK','STEREO MICROPHONE'];
const base='#273e4b', pale='#ded3b9', indigo='#41616a', copper='#bc6951', muted='#8d8874';
const rect=(x,y,w,h,fill,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+base+'" stroke-width="2"/>';
const disc=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+base+'" stroke-width="2"/>';
const reel=(x,y,r,red=true)=>disc(x,y,r,base)+[.66,.76,.86,.96].map(t=>'<circle cx="'+x+'" cy="'+y+'" r="'+r*t+'" fill="none" stroke="'+pale+'" opacity=".45"/>').join('')+disc(x,y,r*.33,red?copper:pale)+disc(x,y,r*.08,muted);
function diagram(i,v=0){
 const j=v===1||v===3?'.62':v>3?'.88':'1', mirror=v===2||v===3?'-1':'1',f=v===2?indigo:pale;
 let art=i===0?
 rect(62,104,198,137,base,14)+rect(83,118,161,109,f,7)+rect(97,87,43,25,base)+reel(182,172,47,false)+rect(76,143,35,76,indigo,6)
 :i===1?
 rect(47,106,226,135,base,10)+rect(57,117,206,105,f)+reel(109,170,34)+reel(215,170,35,false)+rect(83,210,154,12,base)
 :i===2?
 rect(66,89,188,158,base,12)+rect(77,102,167,133,f,9)+rect(89,117,104,60,indigo,5)+'<path d="'+path(x=>147+Math.sin(x*.19)*10+Math.sin(x*.39)*6,97,187,2)+'" stroke="'+pale+'" fill="none"/>'+disc(218,133,17,copper)+Array.from({length:7},(_,k)=>rect(93+k*17,196,8,10,indigo,2)).join('')
 :i===3?
 rect(73,77,175,186,base,11)+rect(82,85,156,164,f,7)+reel(126,135,36)+reel(197,135,36,false)+rect(135,184,59,17,base)+Array.from({length:5},(_,k)=>rect(101+k*23,219,14,12,k===1?copper:indigo,3)).join('')
 :rect(137,142,49,132,base,17)+rect(141,168,41,53,indigo,8)+rect(104,128,115,30,muted,8)+disc(126,114,31,copper)+disc(197,114,31,indigo)+[0,1,2,3].map((k)=>'<path d="M107 '+(106+6*k)+'h38m33 0h38" stroke="'+pale+'" opacity=".6"/>').join('');
 if(v!==0&&v!==2)art='<g transform="translate(160 165) scale('+j+' '+(v>3?'.5':'1')+') translate(-160 -165)">'+art+'</g>';
 return '<g transform="translate('+(mirror==='-1'?'320':'0')+' 0) scale('+mirror+' 1)">'+art+'</g>';
}
function plate(i){
 const v=['FRONT','RIGHT','BACK','LEFT','TOP','BOTTOM'];
 return svg(960,640,v.map((name,k)=>'<g transform="translate('+(k%3*320)+' '+(Math.floor(k/3)*320)+')"><rect width="320" height="320" fill="#e8e1ce"/><path d="M22 44h276m-276 233h276M42 28v260m236-260v260" fill="none" stroke="#a5a38e" stroke-dasharray="3 5"/>'+diagram(i,k)+text('TS-0'+(i+1)+'  /  '+name,22,299,14)+'</g>').join(''));
}
const front=i=>svg(640,640,'<rect width="640" height="640" fill="#e7dfca"/><circle cx="320" cy="321" r="200" fill="none" stroke="#aa9a7e"/><path d="M55 320h530M320 57v526" stroke="#aa9a7e" opacity=".45" stroke-dasharray="3 8"/><g transform="scale(2)">'+diagram(i)+'</g>'+text('TS-0'+(i+1)+' / '+tags[i],45,598,24,base,'letter-spacing="3"'));
const make=(path,svg,width,q)=>sharp(Buffer.from(svg)).resize({width}).webp({quality:q}).toFile(path);
export async function buildArchiveArt(){
 await Promise.all(['media/visual','media/models'].map(d=>mkdir(d,{recursive:true})));
 const jobs=[];
 for(let i=0;i<3;i++){
  const n='0'+(i+1);
  for(const [kind,mode,w,q] of [['scene',0,1600,85],['distance',1,1600,80],['thumb',0,480,76]])jobs.push(make('media/visual/'+kind+'-'+n+'.webp',land(i,mode),w,q));
  const original=['site','ink','slice','scan','recorder'];
  for(let j=0;j<original.length;j++)jobs.push(make('media/models/'+original[j]+'-'+n+'.webp',j===4?front(3):land(i,j===0?1:0),j===4?760:1600,79));
 }
 for(let i=0;i<5;i++){jobs.push(make('media/models/'+names[i]+'.webp',front(i),960,88));jobs.push(make('media/models/proof-0'+(i+1)+'.webp',plate(i),1152,86));}
 jobs.push(make('media/visual/coast-art.webp',land(1),1600,86));
 jobs.push(make('media/visual/coast-art-back.webp',land(2),1600,86));
 await Promise.all(jobs);
}

