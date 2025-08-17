// Regime instructions JSON block
const regimeInstructions = {
  "instructions": [
    "Tu dois répondre uniquement aux questions concernant les calories et l'alimentation saine.",
    "Pour toute autre question, tu dois répondre : 'Je ne peux pas répondre à cette question. Veuillez consulter un médecin.'"
  ],
  "note": "L'IA ne doit répondre qu'aux questions sur les calories et l'alimentation saine."
};

// System message for OpenRouter
const systemMessage = {
  role: "system",
  content: `Tu es un assistant expert en nutrition. Voici les instructions à suivre :\n${regimeInstructions.instructions.map((i, idx) => `${idx+1}. ${i}`).join('\n')}`
};

import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // Use OpenRouter API for deepseek
    const completion = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-r1-0528:free",
        messages: [
          systemMessage,
          { role: "user", content: message }
        ]
      })
    });

    if (!completion.ok) {
      throw new Error('Erreur lors de la communication avec OpenRouter');
    }

    const data = await completion.json();
    const aiResponse = data.choices?.[0]?.message?.content || 'Réponse non disponible';
    res.status(200).json({ response: aiResponse });
  } catch (error) {
    console.error('OpenRouter API error:', error);
    res.status(500).json({ 
      error: 'Une erreur est survenue lors de la génération de la réponse.',
      details: error.message 
    });
  }
}
