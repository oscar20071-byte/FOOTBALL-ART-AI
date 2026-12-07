const $ = (s) => document.querySelector(s);
const generated = [];
let currentImage = null;
let uploadedImage = null;
let toastTimer;

function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 3000);
}

function setTab(tab) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== 'tab-' + tab; p.classList.toggle('active', p.id === 'tab-' + tab); });
  $('#pageTitle').textContent = ({ai:'Generador de imágenes',editor:'Editor de cartas',gallery:'Mis creaciones'})[tab];
  if (tab === 'editor') drawCard();
  if (tab === 'gallery') renderGallery();
}
document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

async function checkStatus() {
  try {
    const r = await fetch('/api/status');
    const d = await r.json();
    $('#connectionText').textContent = d.ready ? 'Motor IA conectado' : 'IA pendiente de configurar';
    $('.status-dot').style.background = d.ready ? '#c6ff4d' : '#ffb45e';
  } catch {
    $('#connectionText').textContent = 'Servidor no disponible';
    $('.status-dot').style.background = '#ff7788';
  }
}
checkStatus();

$('#prompt').addEventListener('input', () => $('#charCount').textContent = $('#prompt').value.length + ' / 5000');
$('#stylePreset').addEventListener('change', () => {
  const preset = $('#stylePreset').value;
  if (preset) $('#prompt').value = ($('#prompt').value.trim() ? $('#prompt').value.trim() + '. ' : '') + preset;
  $('#charCount').textContent = $('#prompt').value.length + ' / 5000';
});
document.querySelectorAll('[data-prompt]').forEach(b => b.addEventListener('click', () => {
  $('#prompt').value = ($('#prompt').value.trim() ? $('#prompt').value.trim() + ', ' : '') + b.dataset.prompt;
  $('#charCount').textContent = $('#prompt').value.length + ' / 5000';
  $('#prompt').focus();
}));

$('#generateBtn').addEventListener('click', generateImage);
async function generateImage() {
  const prompt = $('#prompt').value.trim();
  if (prompt.length < 8) return toast('Describe un poco más la imagen que quieres crear.');
  const btn = $('#generateBtn');
  btn.disabled = true;
  btn.innerHTML = '<span>✦</span> Generando...';
  $('#previewEmpty').hidden = true;
  $('#previewResult').hidden = true;
  $('#generationError').hidden = true;
  $('#loadingState').hidden = false;
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, size: $('#imageSize').value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No se pudo generar la imagen.');
    currentImage = data.image;
    $('#generatedImage').src = currentImage;
    $('#loadingState').hidden = true;
    $('#previewResult').hidden = false;
    generated.unshift({ image: currentImage, prompt, date: new Date().toLocaleString('es') });
    renderGallery();
    toast('¡Diseño creado correctamente!');
  } catch (error) {
    $('#loadingState').hidden = true;
    $('#previewEmpty').hidden = false;
    $('#generationError').textContent = error.message;
    $('#generationError').hidden = false;
    toast(error.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>✦</span> Generar imagen';
  }
}

function downloadData(data, name) {
  const a = document.createElement('a');
  a.href = data;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
$('#downloadGenerated').addEventListener('click', () => {
  if (currentImage) downloadData(currentImage, 'football-art-ai-' + Date.now() + '.png');
});
$('#sendToEditor').addEventListener('click', () => {
  if (!currentImage) return;
  loadImageIntoEditor(currentImage);
  setTab('editor');
  toast('Imagen enviada al editor.');
});

function loadImageIntoEditor(source) {
  const img = new Image();
  img.onload = () => { uploadedImage = img; drawCard(); };
  img.src = source;
}

$('#uploadImage').addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Selecciona un archivo de imagen válido.');
  if (file.size > 12 * 1024 * 1024) return toast('La imagen debe pesar menos de 12 MB.');
  const reader = new FileReader();
  reader.onload = () => loadImageIntoEditor(reader.result);
  reader.readAsDataURL(file);
});

const cardFields = ['cardName','cardRating','cardPosition','cardClub','cardTheme','statPace','statShot','statPass','statDribble','statDef','statPhys'];
cardFields.forEach(id => $('#' + id).addEventListener('input', drawCard));
const themes = {
  gold:['#4b3616','#f3d78b','#fff3c6'],
  blue:['#102c54','#75d4ff','#e1f8ff'],
  red:['#521b2c','#ff7894','#ffe0e6'],
  dark:['#10131c','#b6c3d6','#f7f8fa'],
  green:['#123d35','#8ff2bd','#e1ffef']
};
function drawCard() {
  const canvas = $('#cardCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const theme = themes[$('#cardTheme')?.value || 'gold'];
  const bg = ctx.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,theme[0]); bg.addColorStop(.55,'#101827'); bg.addColorStop(1,'#050912');
  ctx.fillStyle = bg; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = theme[1]; ctx.lineWidth = 9; ctx.strokeRect(22,22,w-44,h-44);
  ctx.strokeStyle = theme[1] + '66'; ctx.lineWidth = 2; ctx.strokeRect(42,42,w-84,h-84);
  ctx.fillStyle = theme[1] + '20'; ctx.beginPath(); ctx.arc(450,460,310,0,Math.PI*2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(55,125,790,700); ctx.clip();
  if (uploadedImage) {
    const ratio = Math.max(790/uploadedImage.width,700/uploadedImage.height);
    const iw=uploadedImage.width*ratio, ih=uploadedImage.height*ratio;
    ctx.drawImage(uploadedImage,(w-iw)/2,125+(700-ih)/2,iw,ih);
  } else {
    ctx.fillStyle = '#26364a'; ctx.beginPath(); ctx.arc(450,400,190,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#a9b9ca'; ctx.font = 'bold 190px sans-serif'; ctx.textAlign='center'; ctx.fillText('⚽',450,470);
    ctx.fillStyle = '#d6e0ed'; ctx.font = 'bold 35px sans-serif'; ctx.fillText('SUBE TU IMAGEN',450,680);
  }
  const shade=ctx.createLinearGradient(0,570,0,840);shade.addColorStop(0,'#080d1800');shade.addColorStop(1,'#080d18ee');ctx.fillStyle=shade;ctx.fillRect(55,125,790,700);
  ctx.restore();
  ctx.textAlign='left';ctx.fillStyle=theme[2];ctx.font='900 110px "Space Grotesk",sans-serif';ctx.fillText(String($('#cardRating').value||95).slice(0,2),75,125);
  ctx.font='bold 34px sans-serif';ctx.fillText(String($('#cardPosition').value||'DC').toUpperCase().slice(0,5),82,172);
  ctx.textAlign='right';ctx.font='bold 24px sans-serif';ctx.fillText(String($('#cardClub').value||'FOOTBALL CLUB').toUpperCase().slice(0,25),820,880);
  ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='900 61px "Space Grotesk",sans-serif';ctx.fillText(String($('#cardName').value||'YOUR PLAYER').toUpperCase().slice(0,22),450,950);
  ctx.fillStyle=theme[1];ctx.fillRect(170,980,560,3);
  const stats=[['RIT',$('#statPace').value],['TIR',$('#statShot').value],['PAS',$('#statPass').value],['REG',$('#statDribble').value],['DEF',$('#statDef').value],['FIS',$('#statPhys').value]];
  ctx.textAlign='center';stats.forEach((s,i)=>{const x=210+(i%3)*240,y=1045+Math.floor(i/3)*75;ctx.fillStyle=theme[2];ctx.font='bold 36px sans-serif';ctx.fillText(String(s[1]||0),x,y);ctx.fillStyle='#c2ccda';ctx.font='bold 17px sans-serif';ctx.fillText(s[0],x,y+25);});
  ctx.fillStyle=theme[1];ctx.font='bold 18px sans-serif';ctx.fillText('FOOTBALL ART AI  •  CUSTOM EDITION',450,1155);
}
$('#downloadCard').addEventListener('click', () => {
  const canvas=$('#cardCanvas');
  downloadData(canvas.toDataURL('image/png'),'football-art-ai-card.png');
  toast('Carta exportada en PNG.');
});
function renderGallery() {
  const grid=$('#galleryGrid');
  if (!generated.length) { grid.innerHTML='<div class="gallery-empty">Todavía no has creado imágenes en esta sesión.</div>'; return; }
  grid.innerHTML=generated.map((item,i)=>'<article class="gallery-card"><img src="'+item.image+'" alt="Diseño generado"><small>'+item.date+'</small><button class="outline-btn" data-gallery-download="'+i+'">↓ Descargar PNG</button><button class="outline-btn" data-gallery-edit="'+i+'">Abrir en editor</button></article>').join('');
  grid.querySelectorAll('[data-gallery-download]').forEach(b=>b.addEventListener('click',()=>downloadData(generated[Number(b.dataset.galleryDownload)].image,'football-art-ai-'+Date.now()+'.png')));
  grid.querySelectorAll('[data-gallery-edit]').forEach(b=>b.addEventListener('click',()=>{loadImageIntoEditor(generated[Number(b.dataset.galleryEdit)].image);setTab('editor');}));
}
drawCard();
