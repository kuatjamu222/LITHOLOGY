const L={Soil:'#e67e22',Claystone:'#43a047',Siltstone:'#90caf9',Sandstone:'#ffeb3b',Shale:'#9e9e9e',Coal:'#111111','Coaly clay':'#6d4c41',Limestone:'#80deea'};
const layer=(lit,n,s,desc='')=>({lit,fn:'',fs:'',n,s,desc});
const fresh=()=>({color:'#2e3192',mode:'',logo:'logo.png',info:{company:'PT. KALTIM DIAMOND COAL',hole:'',loc:'',date:'',bit:0.15,pipe:1.5},layers:[layer('Soil',2,0.1)]});
const demo=fresh();demo.layers=[layer('Soil',2,0.1),layer('Claystone',5,0.65),layer('Sandstone',9,0.4),layer('Coal',10,0.9)];
let D=demo;try{const s=JSON.parse(localStorage.getItem('lithology'));if(s&&s.layers)D=s}catch(e){}
const $=i=>document.getElementById(i),f2=n=>n.toFixed(2),esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const depth=(n,s)=>+D.info.bit+D.info.pipe*n-s;
function calc(){let prev=0;return D.layers.map((l,i)=>{
 const manual=l.fn!=='',from=manual?depth(+l.fn,+l.fs):prev,to=depth(+l.n,+l.s);prev=to;
 return {...l,i,manual,from,to,th:to-from,bad:to<=from}})}
const INFO=[['company','Nama perusahaan'],['hole','Hole ID'],['loc','Lokasi'],['date','Tanggal','date'],['bit','Mata bor (m)','number'],['pipe','Panjang pipa (m)','number']];
function build(){
 $('color').value=D.color;$('mode').value=D.mode;
 $('info').innerHTML=INFO.map(([k,t,y])=>`<label>${t}<input data-k="${k}" type="${y||'text'}" step="any" value="${esc(D.info[k])}"></label>`).join('');
 const num=(i,k,v,t,p='')=>`<label>${t}<input type="number" step="any" min="0" data-i="${i}" data-k="${k}" value="${esc(v)}" placeholder="${p}"></label>`;
 $('layers').innerHTML=D.layers.map((l,i)=>`<div class="card"><div class="g"><label>Lapisan ${i+1}<select data-i="${i}" data-k="lit">${Object.keys(L).map(n=>`<option${n==l.lit?' selected':''}>${n}</option>`).join('')}</select></label><label>Deskripsi<input data-i="${i}" data-k="desc" value="${esc(l.desc)}"></label></div>
 <div class="r"><b>From</b>${num(i,'fn',l.fn,'Total pipa','otomatis')}${num(i,'fs',l.fs,'Sisa gantung (m)','otomatis')}<output id="f${i}"></output></div>
 <div class="r"><b>To</b>${num(i,'n',l.n,'Total pipa')}${num(i,'s',l.s,'Sisa gantung (m)')}<output id="t${i}"></output></div>
 <div id="w${i}"></div><button data-del="${i}">Hapus lapisan</button></div>`).join('');
}
const img=new Image();img.onload=()=>draw();
function txt(c,s,x,y,o={}){c.font=`${o.b?'bold ':''}${o.s||15}px Arial`;c.fillStyle=o.c||'#111';c.textAlign=o.a||'center';c.fillText(s,x,y,o.w)}
function cell(c,x,y,w,h,fill){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}c.strokeStyle='#444';c.lineWidth=1;c.strokeRect(x,y,w,h)}
function pattern(c,n,x,y,w,h){
 cell(c,x,y,w,h,L[n]);if(n=='Coal'||h<8)return;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 const m={Sandstone:'•',Claystone:'—',Siltstone:'··',Shale:'≡',Soil:'^','Coaly clay':'▪',Limestone:'┼'}[n];
 for(let r=0,py=y+12;py<y+h+10;r++,py+=14)for(let px=x+8+(r%2)*9;px<x+w;px+=20)txt(c,m,px,py,{s:14});
 c.restore();
}
const COL=[['No',40,45],['From (m)',85,85],['To (m)',170,85],['Tebal (m)',255,85],['Log',340,90],['Lithology',430,130],['Description',560,400]];
function render(){
 const rows=calc(),out=[],PER=15;
 for(let p=0;p<Math.max(1,Math.ceil(rows.length/PER));p++){
  const v=document.createElement('canvas');v.width=2000;v.height=2828;const c=v.getContext('2d');c.scale(2,2);
  c.fillStyle='#fff';c.fillRect(0,0,1000,1414);
  if(img.naturalWidth){const k=Math.min(220/img.width,110/img.height);c.drawImage(img,40,30,img.width*k,img.height*k)}
  txt(c,'LITHOLOGY LOG',960,70,{a:'right',s:34,b:1,c:D.color});txt(c,D.info.company,960,102,{a:'right',s:17,b:1});
  c.fillStyle=D.color;c.fillRect(40,155,920,4);
  const I=D.info;
  [`Hole ID: ${I.hole||'-'}`,`Lokasi: ${I.loc||'-'}`,`Tanggal: ${I.date||'-'}`].forEach((s,i)=>txt(c,s,40+i*320,188,{a:'left',w:300}));
  txt(c,`Mata bor: ${I.bit} m    Panjang pipa: ${I.pipe} m    Total kedalaman: ${f2(rows.at(-1)?.to||0)} m`,40,213,{a:'left',b:1});
  COL.forEach(([t,x,w])=>{cell(c,x,232,w,40,D.color);txt(c,t,x+w/2,258,{c:'#fff',b:1})});
  rows.slice(p*PER,(p+1)*PER).forEach((r,j)=>{
   const y=272+j*70;
   [r.i+1,f2(r.from),f2(r.to),f2(r.th),'',r.lit,''].forEach((s,k)=>{const [,x,w]=COL[k];cell(c,x,y,w,70);txt(c,s,x+w/2,y+40,{w:w-8})});
   pattern(c,r.lit,340,y,90,70);
   const lines=[''];c.font='15px Arial';
   for(const word of r.desc.split(' ')){const t=(lines.at(-1)+' '+word).trim();if(c.measureText(t).width>380&&lines.at(-1))lines.push(word);else lines[lines.length-1]=t}
   lines.slice(0,3).forEach((s,k)=>txt(c,s,570,y+40+(k-(Math.min(lines.length,3)-1)/2)*19,{a:'left',w:380}));
  });
  txt(c,'Halaman '+(p+1),960,1390,{a:'right',s:12});out.push(v);
 }
 return out;
}
let pages=[],timer;
function draw(){pages=render();$('pages').replaceChildren(...pages)}
function update(){
 document.documentElement.style.setProperty('--c',D.color);document.documentElement.className=D.mode;
 calc().forEach(r=>{$('f'+r.i).textContent=f2(r.from)+' m';$('t'+r.i).textContent=f2(r.to)+' m';$('w'+r.i).textContent=r.bad?'Periksa data: To harus lebih dalam dari From.':''});
 $('logo').src=D.logo;if(img.getAttribute('src')!==D.logo)img.src=D.logo;
 try{localStorage.setItem('lithology',JSON.stringify(D))}catch(e){}
 clearTimeout(timer);timer=setTimeout(draw,200);
}
$('info').oninput=e=>{D.info[e.target.dataset.k]=e.target.value;update()};
$('layers').oninput=e=>{const d=e.target.dataset;D.layers[d.i][d.k]=e.target.value;update()};
$('layers').onclick=e=>{const i=e.target.dataset.del;if(i!==undefined){D.layers.splice(i,1);build();update()}};
$('add').onclick=()=>{const p=D.layers.at(-1);D.layers.push(layer('Claystone',p?+p.n+1:1,0));build();update()};
$('color').oninput=e=>{D.color=e.target.value;update()};$('mode').onchange=e=>{D.mode=e.target.value;update()};
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,700/i.width),v=document.createElement('canvas');v.width=i.width*k;v.height=i.height*k;v.getContext('2d').drawImage(i,0,0,v.width,v.height);D.logo=v.toDataURL();update()};i.src=r.result};r.readAsDataURL(f)};
$('reset').onclick=e=>{const b=e.target;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Tekan lagi untuk menghapus';return}delete b.dataset.ok;b.textContent='Hapus semua data';const {logo,color,mode}=D;D={...fresh(),logo,color,mode};build();update()};
const name=x=>`LITHOLOGY_${D.info.hole||'log'}.${x}`;
$('pdf').onclick=()=>{draw();const d=new jspdf.jsPDF({format:'a4'});pages.forEach((p,i)=>{if(i)d.addPage();d.addImage(p.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)});d.save(name('pdf'))};
$('xls').onclick=async()=>{
 draw();const wb=new ExcelJS.Workbook(),a=wb.addWorksheet('Bagian 1'),b=wb.addWorksheet('Bagian 2'),g=wb.addWorksheet('Gambar Log'),rows=calc();
 a.addRow(['','Mata Bor','Panjang Pipa','Total Pipa','Sisa Masuk Pipa (Gantung)','Total Kedalaman','Lapisan Batuan']);
 a.addRow(['','(m)','(m)','(buah)','(m)','(m)']);
 b.addRow(['No','From','To','Thicknes','Lithology','Description']);
 const bit=+D.info.bit,pipe=+D.info.pipe;let prevTo=0;
 rows.forEach(r=>{
  const put=(label,n,s,val)=>{const k=a.rowCount+1;a.addRow([label,bit,pipe,n,s,{formula:`B${k}+(C${k}*D${k})-E${k}`,result:val},label=='To'?r.lit:'']);return k};
  const fk=r.manual?put('From',+r.fn,+r.fs,r.from):0,tk=put('To',+r.n,+r.s,r.to),k=b.rowCount+1;
  const from=fk?{formula:`'Bagian 1'!F${fk}`,result:r.from}:prevTo?{formula:`C${k-1}`,result:r.from}:0;
  b.addRow([r.i+1,from,{formula:`'Bagian 1'!F${tk}`,result:r.to},{formula:`C${k}-B${k}`,result:r.th},{formula:`'Bagian 1'!G${tk}`,result:r.lit},r.desc]);
  prevTo=r.to;
 });
 const argb='FF'+D.color.slice(1).toUpperCase(),thin={style:'thin'};
 for(const [s,w,h] of [[a,[8,12,14,12,28,18,18],2],[b,[6,12,12,12,18,50],1]]){
  s.columns.forEach((c,i)=>c.width=w[i]);s.views=[{state:'frozen',ySplit:h}];
  s.eachRow((row,n)=>row.eachCell({includeEmpty:true},c=>{c.font={name:'Arial',bold:n<=h,color:{argb:n<=h?'FFFFFFFF':'FF000000'}};c.border={top:thin,bottom:thin,left:thin,right:thin};c.alignment={horizontal:'center',vertical:'middle',wrapText:true};if(n<=h)c.fill={type:'pattern',pattern:'solid',fgColor:{argb}};else if(typeof c.value!='string')c.numFmt='0.00'}));
  s.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0};
 }
 b.getColumn(1).numFmt='0';for(let i=3;i<=a.rowCount;i++)a.getCell('D'+i).numFmt='0';
 pages.forEach((p,i)=>{g.addImage(wb.addImage({base64:p.toDataURL('image/png'),extension:'png'}),{tl:{col:0,row:i*52},ext:{width:680,height:962}});if(i)g.getRow(i*52).addPageBreak()});
 g.pageSetup={paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
 const u=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()])),x=document.createElement('a');x.href=u;x.download=name('xlsx');x.click();
};
build();update();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
