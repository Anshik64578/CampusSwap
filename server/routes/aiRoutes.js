
const router = require('express').Router();

router.post('/description', async (req, res) => {
  try {
    const { item, condition, age, price, details } = req.body;

    if (!item || !condition) {
      return res.status(400).json({
        message: 'Item and condition are required.'
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is missing from server/.env');
    }

    const { GoogleGenAI } = await import('@google/genai');

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `Write a short, clear marketplace description for a college student selling an item.
Do not invent facts. Use only the information provided.
Item: ${item}
Condition: ${condition}
Age: ${age || 'Not provided'}
Price: ${price || 'Not provided'}
Extra details: ${details || 'None'}
Return only the description.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt
    });

    const description = response.text?.trim();

    if (!description) {
      throw new Error('Gemini returned an empty description.');
    }

    res.json({ description });

  } catch (error) {
    console.error('Gemini error:', error.message);

    res.status(500).json({
      message: 'Could not generate description. Please try again.'
    });
  }
});

module.exports = router;
