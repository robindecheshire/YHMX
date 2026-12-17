import sharp from 'sharp'
const svg=(w,h,s)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const text=(s,x,y,size,color='#203746',extra='')=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-weight="700" font-size="'+size+'" fill="'+color+'" '+extra+'>'+esc(s)+'</text>'
function stagePlate(mode){
 const ink='#142833',gold='#ffce89',rose='#cc7a71',ivory='#f8dfac';
 const stars=Array.from({length:114},(_,j)=>{const x=(j*317+73)%1570,y=(j*j*53+j*37+11)%491;return '<circle cx="'+x+'" cy="'+y+'" r="'+(j%9===0?2.7:1)+'" fill="'+ivory+'" opacity="'+(.28+(j%5)*.12)+'"/>'}).join('');
 const lights=Array.from({length:35},(_,i)=>{const x=32+i*47,y=754+Math.sin(i*3.74)*31+i%4*11;return '<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%4)+'" fill="'+(i%3?ivory:rose)+'" opacity=".74"/>'}).join('');
 const ribs=Array.from({length:13},(_,i)=>'<path d="M'+(82+i*119)+' 92L'+(213+i*98)+' 557" stroke="#684c59" opacity=".45"/>').join('');
 return svg(1600,880,`<defs><radialGradient id="sky"><stop stop-color="#624751"/><stop offset=".55" stop-color="#2c3342"/><stop offset="1" stop-color="${ink}"/></radialGradient><linearGradient id="light" x2=".5" y2="1"><stop stop-color="#fff3c7" stop-opacity="0"/><stop offset=".53" stop-color="${gold}" stop-opacity=".43"/><stop offset="1" stop-color="#fff3c7" stop-opacity=".07"/></linearGradient><radialGradient id="pool"><stop stop-color="#fff0b9"/><stop offset="1" stop-color="${rose}" stop-opacity=".22"/></radialGradient></defs><rect width="1600" height="880" fill="url(#sky)"/>${stars}<path d="M0 557V165Q220 55 800 65t800 100v390l-133-39V231Q1199 152 800 159T133 235v286z" fill="#343040" stroke="#865e66" stroke-width="3"/>${ribs}<path d="M0 242Q305 144 800 154t800 89" stroke="${rose}" stroke-dasharray="2 22" stroke-width="8" fill="none" opacity=".68"/><path d="M-30 885L315 566Q800 495 1285 566L1630 885Z" fill="#212e3b" stroke="#b77470" stroke-width="3"/><path d="M179 690Q800 601 1421 690m-1294 55q673-76 1346 0m-1406 65q733-84 1466 0M362 580l-154 300m288-310-77 310m695-309 77 309m58-298 143 298" fill="none" stroke="#9c6770" opacity=".45"/><path d="M366 130L543 637 939 637 406 130Z M1195 139L683 642h373l171-503z" fill="url(#light)"/><path d="M765 59L581 637h421L836 59z" fill="url(#light)"/><ellipse cx="800" cy="641" rx="245" ry="35" fill="url(#pool)"/><ellipse cx="800" cy="641" rx="204" ry="26" fill="none" stroke="${ivory}" stroke-width="2"/><g stroke="${ivory}" stroke-width="6" stroke-linecap="round"><path d="M800 637V478l27-32m-33 190-24 11m29-10 24 10"/><path d="m824 450 15-16" stroke-width="13"/></g><path d="M-30 775q530-85 863 24t800-42v140H-30z" fill="${ink}" opacity=".83"/>${lights}${mode===1?'':text('STAGE / 03',58,106,29,ivory,'letter-spacing="5"')+text('FIRST FLIGHT',58,145,14,ivory,'letter-spacing="4"')+text('2026.10.24  /  YUZUKI TSUBAME',58,846,18,ivory,'letter-spacing="4"')}`);
}
const make=(path,svg,width,q)=>sharp(Buffer.from(svg)).resize({width}).webp({quality:q}).toFile(path);
// Only rebuild the stage. The other exhibits come from the live 3D models.
export async function buildArchiveArt(){
  for(const [name,mode,width] of [['scene',0,1600],['distance',1,1600],['thumb',0,480]]){
    await make('media/visual/'+name+'-03.webp',stagePlate(mode),width,92)
  }
}
