const { createGoogleGenerativeAI } = require('@ai-sdk/google');
const { generateText } = require('ai');

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});


async function generateSummary(textSnippet, title) {
  if (!process.env.GEMINI_API_KEY || !textSnippet) {
    return null;
  }

  try {
    const { text } = await generateText({
      model: google('gemini-2.5-flash'),
      prompt: `Summarize this webpage in exactly 1-2 short sentences for a website audit report. Be factual and neutral.\n\nTitle: ${title || 'Untitled'}\n\nContent: ${textSnippet}`,
    });
    return text.trim();
  } catch (err) {
    console.error('AI summary generation failed:', err.message);
    return null;
  }
}

module.exports = { generateSummary };