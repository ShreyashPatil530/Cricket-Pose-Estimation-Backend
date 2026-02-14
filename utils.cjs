const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const generateCricketReport = async (csvData) => {
    const prompt = `
    As a cricket biomechanics expert, analyze the following keypoint and angle data from a batting session.
    Provide a detailed report including:
    1. Overall performance summary.
    2. Specific advice based on Lead Knee Angle, Lead Elbow Angle, and Hip Flexion.
    3. Actionable drills for improvement.

    Data (first 50 rows summary or statistical highlights):
    ${csvData}

    Keep the report professional, encouraging, and highly technical yet easy for a player to understand.
  `;

    const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama-3.3-70b-versatile',
    });

    return chatCompletion.choices[0].message.content;
};

module.exports = { generateCricketReport };
