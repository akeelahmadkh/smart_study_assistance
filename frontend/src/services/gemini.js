import auth from './client.js';
import fetch from 'node-fetch';

export async function generateText(prompt) {
  const client = await auth.getClient();
  const url = 'https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate';
  const token = await client.getAccessToken();

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: { text: prompt },
      temperature: 0.7,
      maxOutputTokens: 300,
    }),
  });

  return await response.json();
}
