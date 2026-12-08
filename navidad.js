const crearBtn = document.getElementById('crearBtn');
const nameForm = document.getElementById('nameForm');
const userNameInput = document.getElementById('userNameInput');
const errorMsg = document.getElementById('errorMsg');
const welcomeView = document.getElementById('welcomeView');
const letterView = document.getElementById('letterView');
const letterContent = document.getElementById('letterContent');
const currentDateEl = document.getElementById('currentDate');
const actionsBar = document.getElementById('actionsBar');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const letterHeaderLabel = document.getElementById('letterHeaderLabel');

let activeName = '';
let activeParagraphs = [];
let isTyping = false;
let activeGenero = 'femenino';

// ============================================================
// 1. CREAR AUTOMÁTICAMENTE LAS FIGURAS NAVIDEÑAS EN LOS COSTADOS
// Si ya las tienes en el HTML no duplica nada
// ============================================================
(function crearFigurasNavidenas() {
  if (!letterView) return;
  if (document.getElementById('christmasSides')) return;

  const sides = document.createElement('div');
  sides.id = 'christmasSides';
  sides.className = 'christmas-sides';
  sides.setAttribute('aria-hidden', 'true');
  sides.innerHTML = `
    <div class="side left-side">
      <span>🎅</span>
      <span>🎄</span>
      <span>🎁</span>
    </div>
    <div class="side right-side">
      <span>🎁</span>
      <span>🎄</span>
      <span>🎅</span>
    </div>
  `;
  letterView.insertBefore(sides, letterView.firstChild);
})();

// ============================================================
// 2. FUEGOS ARTIFICIALES - SE CREA SOLO EL CANVAS
// ============================================================
let fireworksCanvas = document.getElementById('fireworksCanvas');
if (!fireworksCanvas) {
  fireworksCanvas = document.createElement('canvas');
  fireworksCanvas.id = 'fireworksCanvas';
  fireworksCanvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;display:none;';
  document.body.appendChild(fireworksCanvas);
}
const fwCtx = fireworksCanvas.getContext('2d');
let fireworks = [];
let particles = [];
let fwAnimationId = null;

function resizeFireworks() {
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeFireworks);
resizeFireworks();

function launchFireworks() {
  fireworksCanvas.style.display = 'block';
  resizeFireworks();
  fireworks = [];
  particles = [];

  const colors = ['#ff2d55', '#ffd60a', '#34ff7a', '#4dc6ff', '#ff9f0a', '#ff5ee1', '#ffffff'];

  // Lanza 6 cohetes
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      fireworks.push({
        x: fireworksCanvas.width * (0.1 + Math.random() * 0.8),
        y: fireworksCanvas.height,
        targetY: fireworksCanvas.height * (0.12 + Math.random() * 0.35),
        speed: 9 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }, i * 220);
  }

  if (!fwAnimationId) animateFireworks();

  // Apaga después de 3.8 segundos
  setTimeout(() => {
    fireworksCanvas.style.display = 'none';
    if (fwAnimationId) cancelAnimationFrame(fwAnimationId);
    fwAnimationId = null;
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    fireworks = [];
    particles = [];
  }, 3800);
}

function animateFireworks() {
  fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

  // Cohetes subiendo
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.y -= f.speed;
    fwCtx.beginPath();
    fwCtx.arc(f.x, f.y, 3, 0, Math.PI * 2);
    fwCtx.fillStyle = f.color;
    fwCtx.fill();

    if (f.y <= f.targetY) {
      // EXPLOSIÓN
      for (let j = 0; j < 80; j++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 5.5;
        particles.push({
          x: f.x, y: f.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 50 + Math.random() * 35,
          color: f.color,
          size: 2 + Math.random() * 3.5
        });
      }
      fireworks.splice(i, 1);
    }
  }

  // Partículas cayendo
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08; // gravedad
    p.vx *= 0.98;
    p.vy *= 0.99;
    p.life--;
    fwCtx.globalAlpha = Math.max(p.life / 85, 0);
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fwCtx.fillStyle = p.color;
    fwCtx.fill();
    fwCtx.globalAlpha = 1;
    if (p.life <= 0) particles.splice(i, 1);
  }

  fwAnimationId = requestAnimationFrame(animateFireworks);
}

// Borrar error en cuanto empiecen a escribir
userNameInput.addEventListener('input', () => {
  errorMsg.textContent = '';
});

function getFormattedDate() {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const dateStr = new Date().toLocaleDateString('es-ES', options);
  return dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
}

// Construir carta SEGÚN GÉNERO
function buildLetterBlocks(name, genero) {
  const esFemenino = genero === 'femenino';
  const saludo = esFemenino ? `Querida ${name}:` : `Querido ${name}:`;
  const firma = esFemenino ? `Con todo mi cariño y gratitud,\nTu amigo de Antonio` : `Con todo mi cariño y gratitud,\nTu amigo de Antonio`;

  return [
    { type: 'salutation', text: saludo },
    { type: 'paragraph', text: `Hoy quise detenerme un momento en medio de la rutina para escribirte estas líneas, porque hay personas que llegan a nuestra vida y la transforman sin hacer ruido, y tú eres una de ellas.` },
    { type: 'paragraph', text: `Gracias, ${name}, por las risas compartidas cuando todo va bien, pero sobre todo por tu presencia sincera y tu apoyo incondicional en los días en que el camino se vuelve cuesta arriba. La verdadera amistad no se mide por el tiempo que pasa, sino por la lealtad y la calidez que permanece intacta cada vez que volvemos a encontrarnos.` },
    { type: 'paragraph', text: `Valoro enormemente cada conversación, cada consejo honesto y la tranquilidad de saber que cuento contigo. Espero que la vida nos siga regalando muchos momentos más para celebrar, aprender y seguir construyendo recuerdos inolvidables.` },
    { type: 'signature', text: firma }
  ];
}

async function typeLetter(blocks) {
  isTyping = true;
  letterContent.innerHTML = '';
  actionsBar.classList.remove('show');
  const cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const el = document.createElement(block.type === 'salutation' ? 'div' : 'p');
    if (block.type === 'salutation') el.className = 'letter-salutation';
    if (block.type === 'signature') el.className = 'letter-signature';
    letterContent.appendChild(el);
    el.appendChild(cursor);
    const chars = Array.from(block.text);
    for (let c = 0; c < chars.length; c++) {
      const char = chars[c];
      if (char === '\n') {
        el.insertBefore(document.createElement('br'), cursor);
      } else {
        el.insertBefore(document.createTextNode(char), cursor);
      }
      let delay = 26;
      if (char === ',' || char === ';') delay = 140;
      else if (char === '.' || char === ':') delay = 260;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    await new Promise(resolve => setTimeout(resolve, 320));
  }
  cursor.remove();
  isTyping = false;
  actionsBar.classList.add('show');
}

// Manejo del envío - CORREGIDO: PRIMERO VALIDA, DESPUÉS BLOQUEA
nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (isTyping) return;
  if (crearBtn.disabled) return;

  const rawName = userNameInput.value.trim();

  // 1. PRIMERO validar
  if (!rawName) {
    errorMsg.textContent = 'Por favor, escribe tu nombre para comenzar la carta.';
    userNameInput.focus();
    return; // NO se bloquea el botón aquí
  }

  // 2. ¡EXPLOSIÓN DE FUEGOS ARTIFICIALES AL DAR CLICK EN VER MI CARTA!
  launchFireworks();

  // 3. YA QUE SÍ HAY NOMBRE, ahora sí bloquear 1 click
  crearBtn.disabled = true;
  crearBtn.textContent = 'Creando tu carta...';
  crearBtn.style.opacity = '0.6';
  crearBtn.style.cursor = 'not-allowed';

  errorMsg.textContent = '';
  activeName = rawName;
  activeGenero = document.querySelector('input[name="genero"]:checked').value;
  activeParagraphs = buildLetterBlocks(activeName, activeGenero);

  // Cambiar encabezado según género
  letterHeaderLabel.textContent = activeGenero === 'femenino' ? 'Para una gran amiga' : 'Para un gran amigo';

  currentDateEl.textContent = getFormattedDate();

  welcomeView.classList.add('fade-out');
  setTimeout(() => {
    welcomeView.classList.add('hidden');
    letterView.classList.add('visible');
    typeLetter(activeParagraphs);
  }, 420);
});

// Reiniciar
resetBtn.addEventListener('click', () => {
  if (isTyping) return;
  letterView.classList.remove('visible');
  actionsBar.classList.remove('show');
  welcomeView.classList.remove('hidden', 'fade-out');
  userNameInput.value = '';
  userNameInput.focus();
  // Volver a activar el botón
  crearBtn.disabled = false;
  crearBtn.textContent = 'Crear mi carta';
  crearBtn.style.opacity = '1';
  crearBtn.style.cursor = 'pointer';
});

function wrapCanvasText(ctx, text, maxWidth) {
  const lines = [];
  const rawLines = text.split('\n');
  rawLines.forEach(rawLine => {
    const words = rawLine.split(' ');
    let currentLine = '';
    words.forEach(word => {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });
    if (currentLine) lines.push(currentLine);
  });
  return lines;
}

// ============================================================
// 3. DESCARGA COMPATIBLE CELULAR + COMPUTADORA
// ============================================================
function downloadCanvasImage(canvas, fileName) {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  // --- CASO 1: iPhone / iPad - abrir en pestaña nueva para Guardar en Fotos ---
  if (isIOS) {
    const dataUrl = canvas.toDataURL('image/png');
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`
        <html><head><title>${fileName}</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
        <body style="margin:0;background:#0b3d2e;text-align:center;font-family:sans-serif;color:white;">
          <p style="padding:16px;">🎄 Deja presionada la imagen y dale en <b>Guardar en Fotos</b> 🎅</p>
          <img src="${dataUrl}" style="max-width:100%;height:auto;border:4px solid white;border-radius:10px;">
          <br><br>
          <a href="${dataUrl}" download="${fileName}" style="display:inline-block;background:#c1121f;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;">Descargar otra vez</a>
        </body></html>
      `);
      win.document.close();
    } else {
      // Si el navegador bloqueó el popup, usar el método normal
      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    return;
  }

  // --- CASO 2: Android y Computadora - descarga directa con toBlob ---
  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }, 'image/png');
  } else {
    // Respaldo para navegadores muy viejos
    const link = document.createElement('a');
    link.download = fileName;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

// Descargar - con la misma fuente de la página + NAVIDEÑO
downloadBtn.addEventListener('click', async () => {
  // Evitar doble click mientras genera
  if (downloadBtn.disabled) return;
  const textoOriginal = downloadBtn.textContent;
  downloadBtn.disabled = true;
  downloadBtn.textContent = 'Generando... 🎄';

  try {
    // 1. Esperar a que carguen las fuentes de Google antes de dibujar
    try {
      await document.fonts.load('700 50px "Dancing Script"');
      await document.fonts.load('600 50px "Dancing Script"');
      await document.fonts.load('600 40px "Playfair Display"');
      await document.fonts.load('700 40px "Playfair Display"');
      await document.fonts.ready;
    } catch(e) {}

    const canvas = document.createElement('canvas');
    const scale = 2;
    const width = 900;
    const height = 1160;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Fondo papel navideño
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, width, height);

    // Bordes navideños rojo + dorado
    ctx.strokeStyle = '#c1121f';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, width - 48, height - 48);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(38, 38, width - 76, height - 76);

    // 🎄 LUCES NAVIDEÑAS ARRIBA
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText('🔴 🟢 🟡 🔴 🟢 🟡 🔴 🟢', width / 2, 62);

    // Sello navideño rojo
    ctx.beginPath();
    ctx.arc(width / 2, 105, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#c1121f';
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', width / 2, 106);

    // 🎅🎄🎁 EN LOS COSTADOS DE LA DESCARGA
    ctx.font = '48px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Lado izquierdo
    ctx.fillText('🎅', 62, 280);
    ctx.fillText('🎄', 62, 520);
    ctx.fillText('🎁', 62, 760);
    // Lado derecho
    ctx.fillText('🎁', width - 62, 280);
    ctx.fillText('🎄', width - 62, 520);
    ctx.fillText('🎅', width - 62, 760);

    // Encabezado - con margen más adentro para que no choquen los emojis
    const marginX = 110;
    const contentWidth = width - marginX * 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5c5046';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('🎄 Carta de Navidad 🎄', marginX, 175);
    ctx.textAlign = 'right';
    ctx.fillText(getFormattedDate(), width - marginX, 175);

    // Línea divisoria dorada
    ctx.beginPath();
    ctx.moveTo(marginX, 195);
    ctx.lineTo(width - marginX, 195);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Contenido
    let cursorY = 255;
    ctx.textAlign = 'left';

    activeParagraphs.forEach(block => {
      if (block.type === 'salutation') {
        ctx.fillStyle = '#0b6e4f';
        ctx.font = '600 32px "Playfair Display", Georgia, serif';
        const lines = wrapCanvasText(ctx, block.text, contentWidth);
        lines.forEach(line => { ctx.fillText(line, marginX, cursorY); cursorY += 42; });
        cursorY += 16;

      } else if (block.type === 'paragraph') {
        ctx.fillStyle = '#2d2621';
        ctx.font = '22px Georgia, serif';
        const lines = wrapCanvasText(ctx, block.text, contentWidth);
        lines.forEach(line => { ctx.fillText(line, marginX, cursorY); cursorY += 36; });
        cursorY += 22;

      } else if (block.type === 'signature') {
        cursorY += 18;
        ctx.fillStyle = '#c1121f';
        ctx.font = '700 42px "Dancing Script", cursive';
        ctx.textAlign = 'right';
        const lines = wrapCanvasText(ctx, block.text, contentWidth);
        lines.forEach(line => { ctx.fillText(line, width - marginX, cursorY); cursorY += 52; });
      }
    });

    // Pie navideño en la descarga
    ctx.textAlign = 'center';
    ctx.font = '28px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText('🎅 🎄 🎁  ¡Feliz Navidad!  🎁 🎄 🎅', width / 2, height - 75);

    // Nombre del archivo
    const cleanFileName = activeName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '_');

    const fileName = `Carta_de_Navideña_Para_${cleanFileName || 'Amigo'}.png`;

    // Descargar con el método según el dispositivo
    downloadCanvasImage(canvas, fileName);

  } finally {
    // Volver a activar el botón
    setTimeout(() => {
      downloadBtn.disabled = false;
      downloadBtn.textContent = textoOriginal;
    }, 800);
  }
});