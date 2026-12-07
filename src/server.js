require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

const attempts = new Map();
function rateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, reset: now + 60_000 };
  if (now > entry.reset) { entry.count = 0; entry.reset = now + 60_000; }
  entry.count += 1;
  attempts.set(key, entry);
  if (entry.count > 5) return res.status(429).json({ error: 'Has realizado muchas generaciones. Espera un minuto e inténtalo de nuevo.' });
  next();
}

app.get('/api/status', (req, res) => {
  res.json({ ready: Boolean(process.env.OPENAI_API_KEY), model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare' });
});

app.post('/api/generate', rateLimit, async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'La IA todavía no está conectada. El administrador debe configurar OPENAI_API_KEY en el hosting.' });

  const prompt = String(req.body?.prompt || '').trim();
  const sizeChoice = String(req.body?.size || 'portrait');
  const sizeMap = { portrait: '1024x1536', square: '1024x1024', landscape: '1536x1024' };
  if (prompt.length < 8 || prompt.length > 5000) {
    return res.status(400).json({ error: 'Describe tu diseño con al menos 8 caracteres y máximo 5.000.' });
  }
  const size = sizeMap[sizeChoice] || sizeMap.portrait;

  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare',
        prompt,
        size,
        n: 1,
        quality: 'high',
        output_format: 'png'
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || 'El servicio de imágenes no pudo completar la generación.';
      const status = response.status === 429 ? 429 : 502;
      return res.status(status).json({ error: message });
    }
    const image = data?.data?.[0]?.b64_json;
    if (!image) return res.status(502).json({ error: 'La IA respondió sin una imagen. Inténtalo otra vez.' });
    res.json({ image: 'data:image/png;base64,' + image, revisedPrompt: data.data[0].revised_prompt || null });
  } catch (error) {
    console.error('Image generation error:', error.message);
    res.status(502).json({ error: 'No se pudo conectar con el servicio de imágenes. Comprueba el servidor e inténtalo de nuevo.' });
  }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.listen(PORT, () => console.log('FOOTBALL ART AI activo en el puerto ' + PORT));