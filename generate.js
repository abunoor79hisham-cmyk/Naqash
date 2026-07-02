// نَقش — بروكسي التوليد
// يخفي مفتاح OpenRouter عن المستخدمين. المفتاح يوضع في
// Vercel → Project Settings → Environment Variables → OPENROUTER_API_KEY

export default async function handler(req, res) {
  // CORS — عدّل النطاق إلى دومين تطبيقك عند الإطلاق بدل *
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || prompt.length > 2000)
    return res.status(400).json({ error: 'invalid prompt' });

  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.OPENROUTER_API_KEY,
        'HTTP-Referer': 'https://naqsh.app',
        'X-Title': 'Naqsh',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        modalities: ['image', 'text'],
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await r.json();
    if (data.error) return res.status(502).json({ error: data.error.message || 'upstream error' });

    const image = data.choices?.[0]?.message?.images?.[0]?.image_url?.url || null;
    if (!image) return res.status(502).json({ error: 'no image returned' });

    return res.status(200).json({ image });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
