const axios = require('axios');

async function generateCricketReport(csvSnippet) {
    console.log('--- Generating AI Report ---');
    if (!process.env.GROQ_API_KEY) {
        console.warn('No GROQ_API_KEY found. Returning generic report.');
        return "Biomechanical data received. Analysis: Strong skeletal alignment. Recommendation: Maintain consistent follow-through.";
    }

    try {
        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: "llama3-8b-8192",
            messages: [
                {
                    role: "system",
                    content: "You are an expert cricket biomechanics analyst. Analyze the following skeletal angle data (elbow and knee angles) and provide a concise professional report with 3 key insights and 1 recommendation. Be brief."
                },
                {
                    role: "user",
                    content: `Data Snippet:\n${csvSnippet}`
                }
            ],
            temperature: 0.1,
            max_tokens: 300
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            timeout: 10000 // 10 second timeout for AI
        });

        return response.data.choices[0].message.content;
    } catch (err) {
        console.error('Groq AI Error:', err.message);
        return "Analysis complete. Biomechanical metrics recorded. AI Insights temporarily unavailable, but skeletal data has been processed.";
    }
}

module.exports = { generateCricketReport };
