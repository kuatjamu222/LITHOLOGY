const L={Soil:['SO','#ff8000','^'],Clay:['CL','#9ccc65','┬'],Claystone:['CS','#00e600','┬'],Silt:['SL','#b3e5fc','··'],Siltstone:['ST','#81d4fa','··'],Sand:['SD','#fff9c4','·'],Sandstone:['SS','#ffff00','•'],Gravel:['GR','#bdbdbd','o'],Conglomerate:['CG','#d7a86e','o'],Shale:['SH','#9e9e9e','≡'],Mudstone:['MS','#c8b79a','—'],'Carbonaceous shale':['CB','#78909c','≡'],'Coaly clay':['CC','#6d4c41','▪'],Coal:['CO','#000000',''],Limestone:['LS','#80deea','┼'],Tuff:['TF','#e1bee7','v']};
const layer=(lit,n,s,desc='',met='OH',got='')=>({lit,fn:'',fs:'',n,s,desc,met,got});
const fresh=()=>({color:'#2e3192',mode:'',logo:'logo.png',photos:[],info:{location:'',hole:'',rig:'',unit:'',start:'',end:'',ge:'',gn:'',gz:'',se:'',sn:'',sz:'',method:'OPEN HOLE',depth:'',driller:'',well:'',azi:'0',dip:'90°',vendor:'',rec:'',bit:0.15,pipe:1.5,barrel:1.5,scale:''},layers:[layer('Soil',2,0.1)]});
const demo=fresh();demo.layers=[layer('Soil',2,0.1,'Yellowish brown, soft'),layer('Claystone',5,0.65,'Light grey, soft, sandy'),layer('Sandstone',9,0.4,'Yellowish grey, medium hard'),layer('Coal',10,0.9,'Black, hard, dull','CR',0.85)];demo.layers[3].subs=[{lit:'Coal',t:0.55,desc:'Black, hard, dull'},{lit:'Carbonaceous shale',t:0.3,desc:'Dark grey, soft'}];
let D=demo;try{const s=JSON.parse(localStorage.getItem('lithology'));if(s&&s.layers){const b=fresh();D={...b,...s,info:{...b.info,location:s.info.loc||'',...s.info}}}}catch(e){}
function norm(){D.layers.forEach(l=>{if(l.met=='CR'&&!l.subs)l.subs=[{lit:l.lit,t:l.got||'',desc:l.desc||''}]})}
norm();
const $=i=>document.getElementById(i),f2=n=>n.toFixed(2),esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const depth=(n,s,cr)=>{const b=+D.info.bit||0,p=+D.info.pipe||0,r=+D.info.barrel||0;return cr&&n>=1?b+p*(n-1)+(r-b)-s:b+p*n-s};
function calc(){let prev=0,run=0;return D.layers.map((l,i)=>{
 const met=l.met=='CR'?'CR':'OH',cr=met=='CR',manual=l.fn!=='',from=manual?depth(+l.fn,+l.fs,cr):prev,to=depth(+l.n,+l.s,cr);prev=to;if(cr)run++;const th=to-from;
 const subs=met=='CR'?(l.subs||[]).map(x=>({lit:x.lit,t:+x.t||0,desc:x.desc||''})):[];
 const real=subs.filter(x=>x.lit!='Core loss'),got=real.reduce((a,x)=>a+x.t,0);
 return {...l,i,manual,from,to,th,met,subs,got,loss:Math.max(0,th-got),run:met=='CR'?run:'',lit:met=='CR'?([...new Set(real.map(x=>x.lit))].join(' / ')||'-'):l.lit,desc:met=='CR'?subs.map(x=>x.desc).filter(Boolean).join('; '):l.desc,rec:met=='CR'&&th>0?Math.min(100,got/th*100):0,bad:to<=from}})}
const maxD=()=>Math.max(1,+D.info.depth||0,...calc().map(r=>r.to));
function scaleOf(){const s=+D.info.scale;if(s>0)return s;for(const x of [50,100,200,250,500,1000,2000])if(maxD()*3000/x<=780)return x;return 2000}
function avgParts(){const c=calc().filter(r=>r.met=='CR'&&r.th>0);return {tr:c.reduce((t,r)=>t+r.got,0),tn:c.reduce((t,r)=>t+r.th,0)}}
function avgRec(){const {tr,tn}=avgParts();return tn?f2(tr/tn*100)+' %':''}
const G=[['Umum',[['location','LOCATION'],['hole','HOLE ID'],['rig','RIG ID'],['unit','TYPE UNIT'],['start','STARTED DATE','date'],['end','COMPLETED DATE','date']]],
['FROM GPS',[['ge','E'],['gn','N'],['gz','ELV']]],['FROM SURVEY',[['se','E'],['sn','N'],['sz','ELV']]],
['Pengeboran',[['method','METHODE DRILL'],['depth','DRILLING DEPTH'],['driller','DRILLER'],['well','WELLSITE'],['azi','AZIMUTH DRILL'],['dip','DIP DRILL']]],
['Vendor',[['vendor','VENDOR DRILL'],['rec','AVERAGE CORE REC (kosong = otomatis)']]]];
const field=([k,t,y])=>`<label>${t}<input data-k="${k}" type="${y||'text'}" step="any" value="${esc(D.info[k])}"${k=='depth'?' placeholder="otomatis"':''}></label>`;
function build(){
 $('color').value=D.color;$('mode').value=D.mode;
 $('info').innerHTML=G.map(([t,l])=>`<div class="card"><b>${t}</b><div class="g">${l.map(field).join('')}</div></div>`).join('');
 $('pipe').innerHTML=field(['bit','Mata bor (m)','number'])+field(['pipe','Panjang pipa (m)','number'])+field(['barrel','Pipa core barrel (m), pengganti 1 pipa saat coring','number'])+field(['scale','Skala 1 : (kosong = otomatis)','number']);
 thumbs();
 const num=(i,k,v,t,p='')=>`<label>${t}<input type="number" step="any" min="0" data-i="${i}" data-k="${k}" value="${esc(v)}" placeholder="${p}"></label>`;
 $('layers').innerHTML=D.layers.map((l,i)=>{const cr=l.met=='CR',opts=(a,v)=>a.map(n=>`<option${n==v?' selected':''}>${n}</option>`).join('');
 return `<div class="card"><div class="g"><label>Lapisan ${i+1}: metode<select data-i="${i}" data-k="met"><option value="OH"${cr?'':' selected'}>Open hole</option><option value="CR"${cr?' selected':''}>Coring</option></select></label>${cr?'':`<label>Lithology<select data-i="${i}" data-k="lit">${opts(Object.keys(L),l.lit)}</select></label><label>Deskripsi<input data-i="${i}" data-k="desc" value="${esc(l.desc)}"></label>`}</div>
 <div class="r"><b>From</b>${num(i,'fn',l.fn,'Total pipa','otomatis')}${num(i,'fs',l.fs,'Sisa gantung (m)','otomatis')}<output id="f${i}"></output></div>
 <div class="r"><b>To</b>${num(i,'n',l.n,'Total pipa')}${num(i,'s',l.s,'Sisa gantung (m)')}<output id="t${i}"></output></div>
 ${cr?'<b>Lapisan dalam run (lithology dan core loss)</b>'+l.subs.map((x,j)=>`<div class="sub"><select data-i="${i}" data-j="${j}" data-k="lit">${opts([...Object.keys(L),'Core loss'],x.lit)}</select><input type="number" step="any" min="0" placeholder="Tebal (m)" data-i="${i}" data-j="${j}" data-k="t" value="${esc(x.t)}"><input placeholder="Deskripsi" data-i="${i}" data-j="${j}" data-k="desc" value="${esc(x.desc)}"><button data-delsub="${i},${j}" aria-label="Hapus">×</button></div>`).join('')+`<button data-addsub="${i}">Tambah lapisan coring</button>`:''}
 <div id="w${i}"></div><button data-del="${i}">Hapus lapisan</button></div>`}).join('');
}
$('logo').onerror=()=>{$('logo').style.visibility='hidden'};
const img=new Image();img.onload=()=>draw();
function txt(c,s,x,y,o={}){c.font=`${o.b?'bold ':''}${o.s||15}px Arial`;c.fillStyle=o.c||'#111';c.textAlign=o.a||'center';c.fillText(s,x,y,o.w)}
function cell(c,x,y,w,h,fill){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}c.strokeStyle='#444';c.lineWidth=1;c.strokeRect(x,y,w,h)}
function pattern(c,p,x,y,w,h){
 cell(c,x,y,w,h,p[1]);const m=p[2];if(!m||h<6)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let r=0,py=y+9;py<y+h+10;r++,py+=10)for(let px=x+6+(r%2)*5;px<x+w;px+=11){if(m=='•'){c.fillStyle='#000';c.beginPath();c.arc(px,py,1.8,0,7);c.fill()}else txt(c,m,px,py+3,{s:9})}
 c.restore();cell(c,x,y,w,h);
}
function lossBox(c,x,y,w,h){c.fillStyle='#fff';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle='#777';c.lineWidth=.6;for(let k=-h;k<w;k+=6){c.beginPath();c.moveTo(x+k,y+h);c.lineTo(x+k+h,y);c.stroke()}c.restore();cell(c,x,y,w,h)}
const COL=[['METHODE DRILL',20],['DEPTH OPEN HOLE',24],['THICKNESS UNIT',22],['THICK OPEN HOLE',34],['LITHO OPEN HOLE',42],['LITHO CORING',42],['DEPTH CORING',36],['THICK CORING',34],['RUN',34],['CORE RECOVERY (%)',34],['DESCRIPTION',598]];
const X=[];COL.reduce((a,[,w])=>(X.push(a),a+w),40);
function rot(c,s,x,y,o){c.save();c.translate(x,y);c.rotate(-Math.PI/2);txt(c,s,0,4,{...o,a:'left'});c.restore()}
function wrap(c,s,w){c.font='11px Arial';const o=[''];for(const word of s.split(' ')){const t=(o.at(-1)+' '+word).trim();if(c.measureText(t).width>w&&o.at(-1))o.push(word);else o[o.length-1]=t}return o}
function dbl(c,x,y,w,h){cell(c,x,y,w,h);cell(c,x+3,y+3,w-6,h-6)}
function head(c){
 const I=D.info;dbl(c,40,30,920,70);
 if(img.naturalWidth){const k=Math.min(130/img.width,60/img.height);c.drawImage(img,50,35,img.width*k,img.height*k)}
 txt(c,'BOREHOLE LOG DATA',530,77,{s:34,b:1,w:520});dbl(c,40,113,920,118);
 [300,518,728].forEach(x=>{c.beginPath();c.moveTo(x,116);c.lineTo(x,228);c.stroke()});
 const date=v=>v?new Date(v+'T00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}).replace(/ /g,'-'):'-';
 const t=(v,x,y,w)=>txt(c,v,x,y,{a:'left',s:11,w});
 const col=(list,x,cx,vx,w)=>list.forEach(([l,v],i)=>{const y=133+i*17;t(l,x,y);t(':',cx,y);t(v||'-',vx,y,w)});
 col(G[0][1].map(([k,l,y])=>[l,y?date(I[k]):I[k]]),46,145,157,138);
 t('FROM GPS',306,133);t('FROM SURVEY',306,184);
 col([['E',I.ge],['N',I.gn],['ELV',I.gz],['E',I.se],['N',I.sn],['ELV',I.sz]],392,416,428,86);
 col(G[3][1].map(([k,l])=>[l,k=='depth'?I.depth||f2(calc().at(-1)?.to||0):I[k]]),524,622,633,92);
 col([['VENDOR DRILL',I.vendor],['AVERAGE CORE REC',I.rec||avgRec()]],736,852,864,90);
}
function render(){
 const rows=calc(),sc=scaleOf(),ppm=3000/sc,max=maxD(),bottom=shots.length?1170:1380,out=[],ctx=[];let top=0;
 while(top<max-1e-9&&out.length<40){
  const first=!out.length,y0=first?388:30,span=Math.max(1,Math.floor((bottom-y0)/ppm)),bot=Math.min(max,top+span),Y=d=>y0+(d-top)*ppm,h=Y(bot)-y0;
  const v=document.createElement('canvas');v.width=2000;v.height=2828;const c=v.getContext('2d');c.scale(2,2);c.fillStyle='#fff';c.fillRect(0,0,1000,1414);
  if(first){head(c);COL.forEach(([t,w],k)=>{cell(c,X[k],246,w,120,'#fff');if(k==10)txt(c,t,X[k]+w/2,312,{b:1,s:14});else rot(c,t,X[k]+w/2-1,358,{b:1,s:11})});txt(c,'SCALE  :  1 : '+sc,530,381,{s:11})}
  COL.forEach(([,w],k)=>cell(c,X[k],y0,w,h));
  const step=ppm>=25?1:ppm>=10?5:10;
  for(let i=Math.ceil(top*10-1e-6);i<=Math.floor(bot*10+1e-6);i++){const m=i/10,whole=i%10==0,y=Y(m);if(!whole&&ppm<15)continue;
   c.beginPath();c.moveTo(X[2],y);c.lineTo(X[2]+(whole?22:i%5==0?14:8),y);c.lineWidth=.5;c.stroke();
   if(whole&&m%step==0)txt(c,m,X[1]+22,y+4,{a:'right',s:10})}
  let g=null;const flush=()=>{if(g&&g.b-g.a>62)rot(c,g.m=='CR'?'CORING':'OPEN HOLE',X[0]+10,(g.a+g.b)/2+30,{s:11});g=null};
  rows.forEach(r=>{const a=Math.max(+r.from,top),b=Math.min(+r.to,bot);if(!(b>a))return;const ya=Y(a),yb=Y(b);
   if(g&&g.m==r.met)g.b=yb;else{flush();g={m:r.met,a:ya,b:yb};if(ya>y0+1){c.beginPath();c.moveTo(X[0],ya);c.lineTo(X[1],ya);c.lineWidth=.8;c.stroke()}}});flush();
  const piece=(x,w,sf,se,p,label)=>{const sa=Math.max(sf,top),sb=Math.min(se,bot);if(!(sb>sa))return;const y=Y(sa),lh=Y(sb)-y;if(p)pattern(c,p,x,y,w,lh);else lossBox(c,x,y,w,lh);cell(c,X[10],y,598,lh);
   if(sf>=top)wrap(c,label.toUpperCase(),560).slice(0,Math.max(1,Math.floor(lh/13))).forEach((z,q)=>txt(c,z,X[10]+299,y+13+q*13,{s:11}))};
  rows.forEach(r=>{const f=+r.from,t=+r.to,a=Math.max(f,top),b=Math.min(t,bot);if(!(b>a))return;
   const y=Y(a),lh=Y(b)-y,mid=y+lh/2+4;
   if(r.met=='CR'){
    [[6,f2(t)],[7,f2(r.th)],[8,r.run]].forEach(([q,z])=>{cell(c,X[q],y,COL[q][1],lh);txt(c,z,X[q]+COL[q][1]/2,mid,{s:10})});
    cell(c,X[9],y,34,lh);txt(c,f2(r.rec),X[9]+17,lh>26?mid-5:mid,{s:9});if(lh>26)txt(c,'('+f2(100-r.rec)+')',X[9]+17,mid+7,{s:8,c:'#a00'});
    const list=r.subs.map(x=>({...x})),used=list.reduce((q,x)=>q+x.t,0);if(used<r.th-1e-6)list.push({lit:'Core loss',t:r.th-used,desc:''});
    let cum=f;list.forEach(x=>{const se=Math.min(cum+x.t,t),loss=x.lit=='Core loss',lc=L[x.lit]||L.Sandstone;piece(X[5],42,cum,se,loss?null:lc,loss?'CORE LOSS '+f2(x.t)+' m':lc[0]+': '+x.desc);cum=se});
   }else{const lc=L[r.lit]||L.Sandstone;piece(X[4],42,f,t,lc,lc[0]+': '+r.desc);cell(c,X[3],y,34,lh);txt(c,f2(r.th),X[3]+17,mid,{s:10})}
   if(f>=top)txt(c,f2(f),X[1]+3,y+10,{a:'left',s:8,c:'#b00'});
  });
  out.push(v);ctx.push(c);top=bot;
 }
 const c=ctx.at(-1);
 if(shots.length){txt(c,'FOTO',40,1188,{a:'left',b:1});
  shots.forEach((m,i)=>{const x=40+i*184;cell(c,x,1196,184,160);if(!m.naturalWidth)return;const k=Math.min(176/m.width,152/m.height),w=m.width*k,h=m.height*k;c.drawImage(m,x+(184-w)/2,1196+(160-h)/2,w,h)})}
 ctx.forEach((q,i)=>txt(q,'Halaman '+(i+1),960,1402,{a:'right',s:12}));
 return out;
}
let pages=[],timer,shots=[];
function loadShots(){shots=D.photos.map(u=>{const m=new Image();m.onload=()=>draw();m.src=u;return m})}
function thumbs(){$('photos').innerHTML=D.photos.map((u,i)=>`<div class="ph"><img src="${u}" alt="Foto ${i+1}"><button data-ph="${i}">Hapus</button></div>`).join('');loadShots()}
function shrink(f,max,type){return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),v=document.createElement('canvas');v.width=i.width*k;v.height=i.height*k;v.getContext('2d').drawImage(i,0,0,v.width,v.height);URL.revokeObjectURL(i.src);ok(v.toDataURL(type,.8))};i.src=URL.createObjectURL(f)})}
async function addPhotos(e){const files=[...e.target.files];e.target.value='';const room=5-D.photos.length;$('msg').textContent=files.length>room?'Maksimal 5 foto.':'';for(const f of files.slice(0,room))D.photos.push(await shrink(f,900,'image/jpeg'));thumbs();update()}
$('cam').onclick=()=>$('camIn').click();$('gal').onclick=()=>$('galIn').click();$('camIn').onchange=$('galIn').onchange=addPhotos;
$('photos').onclick=e=>{const i=e.target.dataset.ph;if(i!==undefined){D.photos.splice(i,1);$('msg').textContent='';thumbs();update()}};
$('gear').onclick=()=>$('set').showModal();$('close').onclick=()=>$('set').close();
$('logoReset').onclick=()=>{D.logo='logo.png';update()};
function draw(){pages=render();$('pages').replaceChildren(...pages)}
function update(){
 document.documentElement.style.setProperty('--c',D.color);document.documentElement.className=D.mode;
 calc().forEach(r=>{$('f'+r.i).textContent=f2(r.from)+' m';$('t'+r.i).textContent=f2(r.to)+' m';$('w'+r.i).textContent=r.bad?'Periksa data: To harus lebih dalam dari From.':r.met=='CR'?`Kemajuan (run) ${f2(r.th)} m, core didapat ${f2(r.got)} m, core loss ${f2(r.loss)} m, recovery ${f2(r.rec)}%, hilang ${f2(100-r.rec)}%`+(r.got>r.th+1e-6?' (core melebihi kemajuan, periksa)':''):''});
 $('logo').style.visibility='visible';$('logo').src=D.logo;const {tr,tn}=avgParts();$('avg').innerHTML='<b>Average Core Recovery</b><br>'+(tn?`Total recovery ${f2(tr)} m ÷ Total run ${f2(tn)} m × 100 = <b>${f2(tr/tn*100)} %</b>`:'Belum ada lapisan coring.');$('scNote').textContent='Skala dipakai: 1 : '+scaleOf()+(+D.info.scale>0?'':' (otomatis)');const rc=document.querySelector('[data-k=rec]');if(rc)rc.placeholder=avgRec()||'otomatis';if(img.getAttribute('src')!==D.logo)img.src=D.logo;
 try{localStorage.setItem('lithology',JSON.stringify(D))}catch(e){}
 clearTimeout(timer);timer=setTimeout(draw,200);
}
$('info').oninput=e=>{D.info[e.target.dataset.k]=e.target.value;update()};
$('pipe').oninput=$('info').oninput;
$('layers').oninput=e=>{const d=e.target.dataset,l=D.layers[d.i];if(!l)return;if(d.j!==undefined)l.subs[d.j][d.k]=e.target.value;else l[d.k]=e.target.value;if(d.k=='met'){norm();build()}update()};
$('layers').onclick=e=>{const d=e.target.dataset;if(d.del!==undefined)D.layers.splice(d.del,1);else if(d.delsub!==undefined){const [i,j]=d.delsub.split(',');D.layers[i].subs.splice(j,1)}else if(d.addsub!==undefined)D.layers[d.addsub].subs.push({lit:'Claystone',t:'',desc:''});else return;build();update()};
$('add').onclick=()=>{const p=D.layers.at(-1);D.layers.push(layer('Claystone',p?+p.n+1:1,0));build();update()};
$('color').oninput=e=>{D.color=e.target.value;update()};$('mode').onchange=e=>{D.mode=e.target.value;update()};
$('file').onchange=async e=>{const f=e.target.files[0];if(f){D.logo=await shrink(f,700,'image/png');update()}};
$('reset').onclick=e=>{const b=e.target;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Tekan lagi untuk menghapus';return}delete b.dataset.ok;b.textContent='Hapus semua data';const {logo,color,mode}=D;D={...fresh(),logo,color,mode};build();update()};
const name=x=>`LITHOLOGY_${D.info.hole||'log'}.${x}`;
$('pdf').onclick=()=>{draw();const d=new jspdf.jsPDF({format:'a4'});pages.forEach((p,i)=>{if(i)d.addPage();d.addImage(p.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)});d.save(name('pdf'))};
$('xls').onclick=async()=>{
 draw();const wb=new ExcelJS.Workbook(),a=wb.addWorksheet('Bagian 1'),b=wb.addWorksheet('Bagian 2'),g=wb.addWorksheet('Gambar Log'),rows=calc();
 a.addRow(['','Mata Bor','Panjang Pipa','Total Pipa','Sisa Masuk Pipa (Gantung)','Total Kedalaman','Lapisan Batuan','Pipa Core Barrel (Coring)']);
 a.addRow(['','(m)','(m)','(buah)','(m)','(m)','','(m)']);
 b.addRow(['No','From','To','Thicknes','Lithology','Description','Metode','Run','Core didapat (m)','Core Recovery (%)','Core Hilang (%)']);
 const info=wb.addWorksheet('Keterangan');G.forEach(([t,l])=>l.forEach(([k,n])=>info.addRow([t=='Umum'||t=='Pengeboran'||t=='Vendor'?n:t+' '+n,D.info[k]])));info.getColumn(1).width=24;info.getColumn(2).width=30;const cro=rows.filter(r=>r.met=='CR'),trr=cro.reduce((t,r)=>t+r.got,0),tnn=cro.reduce((t,r)=>t+r.th,0);info.addRow(['Total recovery (m)',{formula:"SUM('Bagian 2'!I2:I500)",result:trr}]);info.addRow(['Total run (m)',{formula:`SUMIF('Bagian 2'!G2:G500,"Coring",'Bagian 2'!D2:D500)`,result:tnn}]);const ar=info.rowCount;info.addRow(['Average Core Recovery (%)',{formula:`IF(B${ar}>0,B${ar-1}/B${ar}*100,0)`,result:tnn?trr/tnn*100:0}]);
 const bit=+D.info.bit,pipe=+D.info.pipe,barrel=+D.info.barrel||0;let prevTo=0;
 rows.forEach(r=>{
  const put=(label,n,s,val)=>{const k=a.rowCount+1,cr=r.met=='CR';a.addRow([label,bit,pipe,n,s,{formula:cr?`B${k}+C${k}*(D${k}-1)+(H${k}-B${k})-E${k}`:`B${k}+(C${k}*D${k})-E${k}`,result:val},label=='To'?r.lit:'',cr?barrel:'']);return k};
  const fk=r.manual?put('From',+r.fn,+r.fs,r.from):0,tk=put('To',+r.n,+r.s,r.to),k=b.rowCount+1;
  const from=fk?{formula:`'Bagian 1'!F${fk}`,result:r.from}:prevTo?{formula:`C${k-1}`,result:r.from}:0;
  b.addRow([r.i+1,from,{formula:`'Bagian 1'!F${tk}`,result:r.to},{formula:`C${k}-B${k}`,result:r.th},{formula:`'Bagian 1'!G${tk}`,result:r.lit},r.desc,r.met=='CR'?'Coring':'Open hole',r.run,r.met=='CR'?r.got:'',r.met=='CR'?{formula:`IF(D${k}>0,I${k}/D${k}*100,0)`,result:r.rec}:'',r.met=='CR'?{formula:`100-J${k}`,result:100-r.rec}:'']);
  prevTo=r.to;
 });
 const sc2=wb.addWorksheet('Coring');sc2.addRow(['Run','From (m)','To (m)','Lithology / Core loss','Tebal (m)','Description']);rows.filter(r=>r.met=='CR').forEach(r=>{let cum=+r.from;const list=r.subs.map(x=>({...x})),u=list.reduce((q,x)=>q+x.t,0);if(u<r.th-1e-6)list.push({lit:'Core loss',t:r.th-u,desc:''});list.forEach(x=>{sc2.addRow([r.run,cum,cum+x.t,x.lit,x.t,x.desc]);cum+=x.t})});sc2.getRow(1).font={bold:true};sc2.columns.forEach((c,i)=>c.width=[8,12,12,22,12,50][i]);
 const argb='FFFFFFFF',thin={style:'thin'};
 for(const [s,w,h] of [[a,[8,12,14,12,28,18,18,22],2],[b,[6,12,12,12,18,50,12,8,16,18,16],1]]){
  s.columns.forEach((c,i)=>c.width=w[i]);s.views=[{state:'frozen',ySplit:h}];
  s.eachRow((row,n)=>row.eachCell({includeEmpty:true},c=>{c.font={name:'Arial',bold:n<=h,color:{argb:'FF000000'}};c.border={top:thin,bottom:thin,left:thin,right:thin};c.alignment={horizontal:'center',vertical:'middle',wrapText:true};if(n<=h)c.fill={type:'pattern',pattern:'solid',fgColor:{argb}};else if(typeof c.value!='string')c.numFmt='0.00'}));
  s.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0};
 }
 b.getColumn(1).numFmt='0';for(let i=3;i<=a.rowCount;i++)a.getCell('D'+i).numFmt='0';
 pages.forEach((p,i)=>{g.addImage(wb.addImage({base64:p.toDataURL('image/png'),extension:'png'}),{tl:{col:0,row:i*52},ext:{width:680,height:962}});if(i)g.getRow(i*52).addPageBreak()});
 g.pageSetup={paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
 const u=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()])),x=document.createElement('a');x.href=u;x.download=name('xlsx');x.click();
};
$('nav').onclick=e=>{const t=e.target.dataset.t;if(!t)return;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id==t));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));scrollTo(0,0);if(t=='tab4')draw()};
build();update();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
