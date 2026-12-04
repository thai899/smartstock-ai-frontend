export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { message, history = [], inventoryContext = {}, customApiKey = '' } = req.body || {}

    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required' })
    }

    const trimmedCustom = String(customApiKey || '').trim()
    const isGeminiCustom = trimmedCustom && (trimmedCustom.startsWith('AIza') || trimmedCustom.startsWith('AQ.'))
    const geminiKey = (
      (isGeminiCustom ? trimmedCustom : '') ||
      process.env.GEMINI_API_KEY ||
      ''
    ).trim()
    const openaiKey = (
      (trimmedCustom && !isGeminiCustom ? trimmedCustom : '') ||
      process.env.OPENAI_API_KEY ||
      process.env.AI_API_KEY ||
      ''
    ).trim()
    const aiApiUrl = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions'
    const aiModel = process.env.AI_MODEL || (geminiKey ? 'gemini-2.5-flash' : 'gpt-4o-mini')

    if (!geminiKey && !openaiKey) {
      return res.status(200).json({
        mode: 'fallback',
        needsApiKey: true,
        reply: null
      })
    }

    const systemPrompt = buildSystemPrompt(inventoryContext)

    if (geminiKey) {
      const reply = await callGemini({
        apiKey: geminiKey,
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        systemPrompt,
        history,
        message
      })
      return res.status(200).json({ mode: 'gemini', needsApiKey: false, reply })
    }

    const reply = await callOpenAiCompatible({
      apiUrl: aiApiUrl,
      apiKey: openaiKey,
      model: aiModel,
      systemPrompt,
      history,
      message
    })
    return res.status(200).json({ mode: 'openai', needsApiKey: false, reply })
  } catch (err) {
    console.error('[api/ai-chat] Error:', err)
    return res.status(200).json({
      mode: 'fallback',
      needsApiKey: false,
      error: err.message || 'AI request failed',
      reply: null
    })
  }
}

function buildSystemPrompt(ctx) {
  const summary = ctx.summary || {}
  const products = ctx.products || []
  const suppliers = ctx.suppliers || []
  const stockInReceipts = ctx.stockInReceipts || []
  const stockOutReceipts = ctx.stockOutReceipts || []
  const activities = ctx.activities || []

  return [
    'Bạn là Trợ lý AI Kho hàng SmartStock (Dragon Vision AI) dành cho thủ kho Trịnh Hoàng Thái.',
    'Nhiệm vụ: Trả lời mọi câu hỏi tự do bằng tiếng Việt tự nhiên, chính xác, chuyên nghiệp, có cấu trúc rõ ràng (dùng bullet points hoặc bảng Markdown khi phù hợp).',
    'Quy tắc bắt buộc:',
    '- Chỉ sử dụng số liệu thực tế từ dữ liệu kho bên dưới khi trả lời về sản phẩm, tồn kho, giá, phiếu nhập/xuất, nhà cung cấp. Không tự bịa mã SKU hay số liệu không có.',
    '- Nếu người dùng hỏi kiến thức quản lý kho chung (ví dụ: phương pháp FIFO, ROP, tối ưu tồn kho, cách tính vòng quay hàng tồn), hãy trả lời đầy đủ và liên hệ với dữ liệu kho hiện tại nếu hữu ích.',
    '- Dùng ký hiệu ≤ hoặc >= bình thường, KHÔNG dùng cú pháp LaTeX ($...$).',
    '',
    '=== TỔNG QUAN KHO HIỆN TẠI ===',
    JSON.stringify(summary),
    '',
    '=== DANH SÁCH SẢN PHẨM (products) ===',
    JSON.stringify(products),
    '',
    '=== NHÀ CUNG CẤP (suppliers) ===',
    JSON.stringify(suppliers),
    '',
    '=== PHIẾU NHẬP KHO GẦN ĐÂY (stockInReceipts) ===',
    JSON.stringify(stockInReceipts.slice(0, 10)),
    '',
    '=== PHIẾU XUẤT KHO GẦN ĐÂY (stockOutReceipts) ===',
    JSON.stringify(stockOutReceipts.slice(0, 10)),
    '',
    '=== HOẠT ĐỘNG GẦN ĐÂY (activities) ===',
    JSON.stringify(activities.slice(0, 10))
  ].join('\n')
}

async function callGemini({ apiKey, model, systemPrompt, history, message }) {
  const contents = []
  for (const item of history.slice(-10)) {
    if (!item?.text) continue
    contents.push({
      role: item.sender === 'user' ? 'user' : 'model',
      parts: [{ text: String(item.text) }]
    })
  }
  contents.push({
    role: 'user',
    parts: [{ text: String(message) }]
  })

  const payload = JSON.stringify({
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1500
    }
  })

  const endpoints = apiKey.startsWith('AQ.')
    ? [
        {
          name: 'vertex-express',
          url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
        },
        {
          name: 'gemini-v1beta',
          url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
        }
      ]
    : [
        {
          name: 'gemini-v1beta',
          url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
        }
      ]

  const errors = []
  for (const ep of endpoints) {
    const response = await fetch(ep.url, {
      method: 'POST',
      headers: ep.headers,
      body: payload
    })

    if (response.ok) {
      const data = await response.json()
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
      if (text) return text
      errors.push(`${ep.name}: Empty response`)
    } else {
      const errText = await response.text()
      errors.push(`${ep.name} ${response.status}: ${errText}`)
    }
  }

  throw new Error(errors.join(' | '))
}

async function callOpenAiCompatible({ apiUrl, apiKey, model, systemPrompt, history, message }) {
  const messages = [{ role: 'system', content: systemPrompt }]
  for (const item of history.slice(-10)) {
    if (!item?.text) continue
    messages.push({
      role: item.sender === 'user' ? 'user' : 'assistant',
      content: String(item.text)
    })
  }
  messages.push({ role: 'user', content: String(message) })

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 1500
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`OpenAI-compatible API ${response.status}: ${errText}`)
  }

  const data = await response.json()
  const text = data?.choices?.[0]?.message?.content || ''
  if (!text) {
    throw new Error('Empty response from AI API')
  }
  return text
}

