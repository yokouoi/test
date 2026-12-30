(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = $('editorCanvas'), ctx = canvas.getContext('2d');
const state = { bg:'#f4e5e9', texture:'plain', objects:[], selected:null, frame:'polaroid', radius:18, shadow:35, border:true, undo:[], redo:[], drag:null, handles:null, templateMode:false, templateFrameId:null };
const palette = ['#f4e5e9','#f8eff0','#eadce8','#d8d0db','#d9aebb','#b86d83','#93445f','#ffffff','#e8d5c5','#b7c1c9'];
const stickerData = [
 ['🍓','berry'],['🍒','berry'],['🫐','berry'],['🍇','berry'],['🍑','berry'],['🎀','coquette'],['୨୧','coquette'],['♔','coquette'],['🩰','coquette'],['🪽','coquette'],['♡','romantic'],['♥','romantic'],['✿','romantic'],['❀','romantic'],['💌','romantic'],['✧','symbols'],['⋆','symbols'],['❦','symbols'],['☾','symbols'],['✦','symbols'],['🧸','coquette'],['🦢','romantic'],['🕯️','romantic'],['🪞','coquette'],['☁️','symbols'],['pearl','symbols']
];
const uid = () => 'o'+Math.random().toString(36).slice(2,10);
const assetCache = new Map();
function assetImage(src){if(!assetCache.has(src)){const im=new Image();im.src=src;assetCache.set(src,im);im.onload=()=>render()}return assetCache.get(src)}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}
function cloneObjects(){return state.objects.map(o=>({...o}));}
function pushHistory(){state.undo.push({objects:cloneObjects(),bg:state.bg,texture:state.texture});if(state.undo.length>60)state.undo.shift();state.redo=[];updateHistoryButtons()}
function restore(s){state.objects=s.objects.map(o=>({...o}));state.bg=s.bg;state.texture=s.texture;$('backgroundColor').value=state.bg;selectTexture(state.texture);state.selected=null;render();updateLayers()}
function undo(){if(!state.undo.length)return;state.redo.push({objects:cloneObjects(),bg:state.bg,texture:state.texture});restore(state.undo.pop());updateHistoryButtons()}
function redo(){if(!state.redo.length)return;state.undo.push({objects:cloneObjects(),bg:state.bg,texture:state.texture});restore(state.redo.pop());updateHistoryButtons()}
function updateHistoryButtons(){$('undoBtn').disabled=!state.undo.length;$('redoBtn').disabled=!state.redo.length}
function selectTexture(t){state.texture=t;document.querySelectorAll('.texture-choice').forEach(b=>b.classList.toggle('selected',b.dataset.texture===t))}
function roundedPath(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)))}
function drawTexture(){
 const w=canvas.width,h=canvas.height;ctx.fillStyle=state.bg;ctx.fillRect(0,0,w,h);
 if(state.texture==='gingham'||state.texture==='finegrid'){
  const step=state.texture==='gingham'?76:48;ctx.save();ctx.strokeStyle=state.texture==='gingham'?'#a85d7650':'#9c7d8b38';ctx.lineWidth=state.texture==='gingham'?34:2;
  for(let x=0;x<w;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.restore();
 } else if(state.texture==='dots'){
  ctx.fillStyle='#fff9fa';for(let y=25;y<h;y+=62)for(let x=25;x<w;x+=62){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}
 } else if(state.texture==='lace'){
  const lace=assetImage('./lace-fabric.jpg'); if(lace?.complete&&lace.naturalWidth){ctx.save();ctx.globalAlpha=.92;ctx.drawImage(lace,0,0,w,h);ctx.restore()}
 } else if(state.texture==='silk'){
  const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fff');g.addColorStop(.22,'#ded9dc');g.addColorStop(.43,'#fff');g.addColorStop(.68,'#d9d3d7');g.addColorStop(.86,'#fff');g.addColorStop(1,'#e9e4e6');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 } else if(state.texture==='paper'){
  ctx.save();ctx.globalAlpha=.12;for(let y=0;y<h;y+=7){ctx.fillStyle=y%2?'#a88c78':'#fff';ctx.fillRect(0,y,w,1)}ctx.restore();
 } else if(state.texture==='floral'){
  for(let y=45;y<h;y+=145)for(let x=40;x<w;x+=145){ctx.save();ctx.translate(x,y);ctx.fillStyle='#fff9fa';for(let k=0;k<5;k++){ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.ellipse(0,-13,7,12,0,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#bd8094';ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore()}
 }
}
function drawPhoto(o){
 const im=o.image;if(!im)return;const w=o.w,h=o.h;
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rotation||0);
 const pad=o.frame==='polaroid'?18:o.frame==='simple'?9:o.frame==='lace'?16:0;
 const bottom=o.frame==='polaroid'?Math.max(54,pad):pad;
 ctx.shadowColor=`rgba(70,40,50,${state.shadow/100*.45})`;ctx.shadowBlur=26;ctx.shadowOffsetY=10;
 ctx.fillStyle=o.frame==='lace'?'#fff9fa':'#fff';if(o.frame!=='none'){roundedPath(-w/2-pad,-h/2-pad,w+pad*2,h+pad+bottom,o.frame==='circle'?w/2+pad:state.radius);ctx.fill()}
 ctx.shadowColor='transparent';
 ctx.save();
 if(o.frame==='circle'){ctx.beginPath();ctx.arc(0,0,Math.min(w,h)/2,0,Math.PI*2);ctx.clip()}else{roundedPath(-w/2,-h/2,w,h,state.radius);ctx.clip()}
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
 const scale=o.crop?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;
 ctx.drawImage(im,-dw/2,-dh/2,dw,dh);ctx.restore();
 if(o.frame==='lace'){ctx.save();ctx.strokeStyle='#e8c9d3';ctx.lineWidth=5;ctx.setLineDash([3,9]);roundedPath(-w/2-pad/2,-h/2-pad/2,w+pad,h+pad+bottom,18);ctx.stroke();ctx.restore()}
 if(state.selected===o.id)drawSelection(w+pad*2,h+pad+bottom);
 ctx.restore();
}
function drawSelection(w,h){ctx.save();ctx.strokeStyle='#a65d76';ctx.lineWidth=3;ctx.setLineDash([10,7]);ctx.strokeRect(-w/2,-h/2,w,h);ctx.setLineDash([]);ctx.fillStyle='#fff';ctx.strokeStyle='#a65d76';for(const [x,y] of [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]){ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.beginPath();ctx.moveTo(0,-h/2);ctx.lineTo(0,-h/2-42);ctx.stroke();ctx.beginPath();ctx.arc(0,-h/2-48,10,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()}
function drawObject(o){
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rotation||0);
 if(o.type==='text'){ctx.font=`${o.weight||'normal'} ${o.size}px ${o.font||'Georgia'}`;ctx.fillStyle=o.color||'#87485e';ctx.textAlign=o.align||'center';ctx.textBaseline='middle';const lines=String(o.text||'').split('\n');lines.forEach((line,i)=>ctx.fillText(line,0,(i-(lines.length-1)/2)*o.size*1.25));}
 else if(o.type==='sticker'){if(o.image){ctx.drawImage(o.image,-o.w/2,-o.h/2,o.w,o.h)}else{ctx.font=`${o.size}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.value,0,0)}}
 else if(o.type==='border'){ctx.strokeStyle=o.color;ctx.lineWidth=o.width;ctx.strokeRect(-o.w/2,-o.h/2,o.w,o.h)}
 if(state.selected===o.id&&o.type!=='photo'){const ww=o.type==='text'?Math.max(o.size*2,(o.text||'').length*o.size*.6):o.type==='border'?o.w:o.w||o.size*1.3;const hh=o.type==='text'?o.size*1.8:o.type==='border'?o.h:o.h||o.size*1.3;drawSelection(ww,hh)}
 ctx.restore();
}
function render(){
 drawTexture();if(state.border){ctx.strokeStyle='#fff9fa';ctx.lineWidth=13;ctx.strokeRect(34,34,canvas.width-68,canvas.height-68)}
 state.objects.forEach(o=>{if(o.type==='photo')drawPhoto(o);else drawObject(o)});
 updateSelectionStatus();
}
function updateSelectionStatus(){const o=state.objects.find(x=>x.id===state.selected);$('selectionStatus').textContent=o?`已選取：${o.type==='photo'?'照片':o.type==='text'?'文字':o.type==='border'?'邊框':'貼紙'}`:'尚未選取物件'}
function addImageFile(file,type='photo'){
 const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{pushHistory();let maxW=canvas.width*.62,maxH=canvas.height*.34,x=canvas.width/2,y=canvas.height/2;if(type==='photo'&&state.templateMode&&state.templateFrameId){maxW=canvas.width*.48;maxH=canvas.height*.48;y=canvas.height*.49}const s=Math.min(maxW/im.width,maxH/im.height);const o={id:uid(),type,image:im,src:url,x,y,w:im.width*s,h:im.height*s,frame:type==='photo'?(state.templateMode?'none':state.frame):'none',rotation:0,crop:false};if(type==='photo'&&state.templateMode&&state.templateFrameId){const fi=state.objects.findIndex(z=>z.id===state.templateFrameId);state.objects.splice(Math.max(0,fi),0,o)}else state.objects.push(o);state.selected=o.id;render();updateLayers();toast(type==='photo'?'照片已加入 ♡':'貼紙已加入 ♡')};im.src=url;
}
function addSticker(value,category){pushHistory();const o={id:uid(),type:'sticker',value,category,x:canvas.width/2,y:canvas.height*.72,size:100,w:100,h:100,rotation:0};state.objects.push(o);state.selected=o.id;render();updateLayers()}
function addText(){const text=$('textContent').value.trim();if(!text){toast('先寫下一點文字吧 ♡');return}pushHistory();const o={id:uid(),type:'text',text,x:canvas.width/2,y:canvas.height*.82,size:+$('fontSize').value,font:$('fontFamily').value,color:$('fontColor').value,align:$('fontAlign').value,weight:$('fontWeight').value,rotation:0};state.objects.push(o);state.selected=o.id;render();updateLayers()}
function updateLayers(){const list=$('layerList');list.innerHTML='';if(!state.objects.length){list.innerHTML='<p class="empty-state">畫布目前還沒有物件。</p>';return}state.objects.slice().reverse().forEach(o=>{const row=document.createElement('button');row.type='button';row.className='layer-item'+(o.id===state.selected?' active':'');const thumb=document.createElement('span');thumb.className='layer-thumb';thumb.textContent=o.type==='photo'?'▧':o.type==='text'?'Aa':o.type==='border'?'▢':o.value||'✿';const name=document.createElement('span');name.className='layer-name';name.textContent=o.type==='photo'?'照片':o.type==='text'?o.text:o.type==='border'?'裝飾邊框':o.value||'自訂貼紙';row.append(thumb,name);row.onclick=()=>{state.selected=o.id;render();updateLayers();syncSelectedControls()};list.append(row)})}
function syncSelectedControls(){const o=state.objects.find(x=>x.id===state.selected);if(o?.type==='text'){$('textContent').value=o.text;$('fontSize').value=o.size;$('fontFamily').value=o.font;$('fontColor').value=o.color;$('fontAlign').value=o.align;$('fontWeight').value=o.weight;$('fontSizeOut').textContent=o.size}}
function getPointer(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function localPoint(p,o){const a=-(o.rotation||0),dx=p.x-o.x,dy=p.y-o.y;return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)}}
function objectBounds(o){if(o.type==='text')return{w:Math.max(o.size*2,(o.text||'').length*o.size*.6),h:o.size*1.8};if(o.type==='border')return{w:o.w,h:o.h};if(o.type==='photo')return{w:o.w+(o.frame==='none'?0:36),h:o.h+(o.frame==='polaroid'?72:36)};return{w:o.w||o.size*1.3,h:o.h||o.size*1.3}}
function hitTest(p){for(let i=state.objects.length-1;i>=0;i--){const o=state.objects[i],q=localPoint(p,o),b=objectBounds(o);if(Math.abs(q.x)<=b.w/2+12&&Math.abs(q.y)<=b.h/2+12)return o}return null}
canvas.addEventListener('pointerdown',e=>{const p=getPointer(e),o=hitTest(p);state.selected=o?.id||null;if(o){pushHistory();state.drag={id:o.id,dx:p.x-o.x,dy:p.y-o.y,start:p,mode:'move',orig:{x:o.x,y:o.y,w:o.w,h:o.h,rotation:o.rotation||0}};canvas.setPointerCapture(e.pointerId)}render();updateLayers();syncSelectedControls()});
canvas.addEventListener('pointermove',e=>{if(!state.drag)return;const p=getPointer(e),o=state.objects.find(x=>x.id===state.drag.id);if(!o)return;o.x=p.x-state.drag.dx;o.y=p.y-state.drag.dy;render()});
canvas.addEventListener('pointerup',()=>{state.drag=null});
function applyLaceTemplate(kind){
 const src=kind==='classic'?'./lace-frame-classic.png':'./lace-frame-ribbon.png';
 pushHistory();state.objects=state.objects.filter(o=>o.id!==state.templateFrameId);state.templateMode=true;
 const im=assetImage(src);const add=()=>{const ratio=im.naturalWidth/im.naturalHeight;let h=canvas.height*.88,w=h*ratio;if(w>canvas.width*.88){w=canvas.width*.88;h=w/ratio}const frame={id:uid(),type:'sticker',value:kind==='classic'?'Classic Lace Frame':'Ribbon Lace Frame',category:'lace',image:im,src,x:canvas.width/2,y:canvas.height/2,w,h,size:100,rotation:0};state.objects.push(frame);state.templateFrameId=frame.id;state.selected=frame.id;render();updateLayers();toast('蕾絲模板已套用，現在可以加入照片 ♡')};if(im.complete&&im.naturalWidth)add();else im.onload=add;
}
document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>applyLaceTemplate(b.dataset.template)));
$('freeModeBtn').onclick=()=>{state.templateMode=false;state.templateFrameId=null;toast('已切換自由拼貼模式 ♡')};
$('templateModeBtn').onclick=()=>{state.templateMode=true;toast('模板替換模式已開啟，選擇模板後加入照片 ♡')};
$('photoInput').addEventListener('change',e=>{[...e.target.files].forEach(f=>{if(f.type.startsWith('image/'))addImageFile(f,'photo')});e.target.value=''});
$('stickerInput').addEventListener('change',e=>{[...e.target.files].forEach(f=>{if(f.type.startsWith('image/'))addImageFile(f,'sticker')});e.target.value=''});
$('frameChoices').addEventListener('click',e=>{const b=e.target.closest('[data-frame]');if(!b)return;state.frame=b.dataset.frame;document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x===b));const o=state.objects.find(x=>x.id===state.selected&&x.type==='photo');if(o){pushHistory();o.frame=state.frame;render()}});
$('photoRadius').oninput=e=>{state.radius=+e.target.value;$('photoRadiusOut').textContent=state.radius;render()};
$('photoShadow').oninput=e=>{state.shadow=+e.target.value;$('photoShadowOut').textContent=state.shadow+'%';render()};
$('fitPhotoBtn').onclick=()=>{const o=state.objects.find(x=>x.id===state.selected&&x.type==='photo');if(!o)return;pushHistory();const s=Math.min(canvas.width*.72/(o.image.width),canvas.height*.55/o.image.height);o.w=o.image.width*s;o.h=o.image.height*s;o.crop=false;render()};
$('cropPhotoBtn').onclick=()=>{const o=state.objects.find(x=>x.id===state.selected&&x.type==='photo');if(!o)return;pushHistory();o.crop=true;render()};
$('backgroundSwatches').innerHTML=palette.map(c=>`<button class="swatch" type="button" style="background:${c}" data-color="${c}" aria-label="${c}"></button>`).join('');
$('backgroundSwatches').onclick=e=>{const b=e.target.closest('[data-color]');if(!b)return;pushHistory();state.bg=b.dataset.color;$('backgroundColor').value=state.bg;render()};
$('backgroundColor').oninput=e=>{pushHistory();state.bg=e.target.value;render()};
document.querySelectorAll('.texture-choice').forEach(b=>b.onclick=()=>{pushHistory();selectTexture(b.dataset.texture);render()});
$('addBorderBtn').onclick=()=>{pushHistory();const o={id:uid(),type:'border',x:canvas.width/2,y:canvas.height/2,w:canvas.width-150,h:canvas.height-150,color:'#fff9fa',width:12,rotation:0};state.objects.push(o);state.selected=o.id;render();updateLayers()};
$('removeBorderBtn').onclick=()=>{state.border=false;render()};
$('stickerGrid').innerHTML=stickerData.map(([v,cat])=>`<button class="sticker-item" type="button" data-sticker="${v}" data-category="${cat}" aria-label="加入 ${v}">${v==='pearl'?'◦':v}</button>`).join('');
$('stickerGrid').onclick=e=>{const b=e.target.closest('[data-sticker]');if(b)addSticker(b.dataset.sticker,b.dataset.category)};
$('stickerCategories').onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;document.querySelectorAll('.category').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.sticker-item').forEach(x=>x.hidden=b.dataset.category!=='all'&&x.dataset.category!==b.dataset.category)};
$('addTextBtn').onclick=addText;
$('fontSize').oninput=e=>$('fontSizeOut').textContent=e.target.value;
$('applyTextBtn').onclick=()=>{const o=state.objects.find(x=>x.id===state.selected&&x.type==='text');if(!o){toast('請先選取畫布上的文字');return}pushHistory();o.text=$('textContent').value;o.size=+$('fontSize').value;o.font=$('fontFamily').value;o.color=$('fontColor').value;o.align=$('fontAlign').value;o.weight=$('fontWeight').value;render();updateLayers()};
function deleteSelected(){if(!state.selected)return;pushHistory();state.objects=state.objects.filter(o=>o.id!==state.selected);state.selected=null;render();updateLayers()}
$('deleteSelectedBtn').onclick=deleteSelected;$('deleteLayerBtn').onclick=deleteSelected;
function moveLayer(dir){const i=state.objects.findIndex(o=>o.id===state.selected);if(i<0)return;pushHistory();const j=Math.max(0,Math.min(state.objects.length-1,i+dir));const [o]=state.objects.splice(i,1);state.objects.splice(j,0,o);render();updateLayers()}
$('bringForwardBtn').onclick=()=>moveLayer(1);$('sendBackwardBtn').onclick=()=>moveLayer(-1);
$('bringTopBtn').onclick=()=>{const i=state.objects.findIndex(o=>o.id===state.selected);if(i<0)return;pushHistory();const [o]=state.objects.splice(i,1);state.objects.push(o);render();updateLayers()};
$('sendBottomBtn').onclick=()=>{const i=state.objects.findIndex(o=>o.id===state.selected);if(i<0)return;pushHistory();const [o]=state.objects.splice(i,1);state.objects.unshift(o);render();updateLayers()};
$('duplicateBtn').onclick=()=>{const o=state.objects.find(x=>x.id===state.selected);if(!o)return;pushHistory();const copy={...o,id:uid(),x:o.x+35,y:o.y+35};state.objects.push(copy);state.selected=copy.id;render();updateLayers()};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tab-panel').forEach(x=>x.classList.toggle('active',x.id==='panel-'+b.dataset.tab))});
$('undoBtn').onclick=undo;$('redoBtn').onclick=redo;
$('canvasPreset').onchange=e=>{if(e.target.value==='custom'){$('sizeModal').hidden=false;return}const dims={phone:[1080,1920],portrait:[1080,1350],square:[1200,1200],landscape:[1600,900]}[e.target.value];pushHistory();canvas.width=dims[0];canvas.height=dims[1];render();toast('畫布尺寸已更新')};
$('closeSizeModal').onclick=()=>{$('sizeModal').hidden=true;$('canvasPreset').value='phone'};
$('applyCustomSize').onclick=()=>{const w=Math.max(300,Math.min(3000,+$('customWidth').value||1080)),h=Math.max(300,Math.min(4000,+$('customHeight').value||1920));pushHistory();canvas.width=w;canvas.height=h;$('sizeModal').hidden=true;render();toast('自訂畫布已套用')};
$('newProjectBtn').onclick=()=>{if(!confirm('建立新作品？目前畫布內容會清空。'))return;pushHistory();state.objects=[];state.selected=null;state.bg='#f4e5e9';state.texture='plain';state.border=true;canvas.width=1080;canvas.height=1920;$('canvasPreset').value='phone';$('backgroundColor').value=state.bg;selectTexture('plain');render();updateLayers()};
function serializableProject(){return{version:3,width:canvas.width,height:canvas.height,bg:state.bg,texture:state.texture,border:state.border,radius:state.radius,shadow:state.shadow,objects:state.objects.map(o=>({id:o.id,type:o.type,x:o.x,y:o.y,w:o.w,h:o.h,rotation:o.rotation,frame:o.frame,crop:o.crop,text:o.text,size:o.size,font:o.font,color:o.color,align:o.align,weight:o.weight,value:o.value,category:o.category,src:o.src}))}}
$('saveProjectBtn').onclick=()=>{const data=JSON.stringify(serializableProject());const blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='berry-collage-project.json';a.click();URL.revokeObjectURL(url);toast('專案設定已下載；照片請另外保留原檔 ♡')};
$('exportBtn').onclick=()=>{state.selected=null;render();canvas.toBlob(blob=>{if(!blob){toast('匯出失敗，請再試一次');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='berry-collage-wallpaper.png';a.click();URL.revokeObjectURL(url);toast('桌布已匯出 ♡')},'image/png')};
window.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}if(e.key==='Delete'||e.key==='Backspace'){if(!['INPUT','TEXTAREA'].includes(document.activeElement.tagName))deleteSelected()}});
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
render();updateLayers();updateHistoryButtons();
})();