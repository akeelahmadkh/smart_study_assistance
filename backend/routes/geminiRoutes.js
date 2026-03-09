// backend/routes/geminiRoutes.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const { getNextKey, API_KEYS } = require('../config/keys'); // ✅ IMPORT BOTH

console.log('🔥🔥🔥 LOADING GEMINI ROUTES FILE...');
console.log('Current directory:', __dirname);
console.log('Time:', new Date().toISOString());
console.log(`🔑 Loaded ${API_KEYS?.length || 0} API keys for rotation`); // ✅ MOVED HERE

// Track key usage for intelligent rotation
const keyUsage = new Map();
const MAX_RETRIES = 3; // Try 3 different keys before giving up

// Initialize key usage stats (will be populated as we use keys)
function getKeyStats(key) {
    if (!keyUsage.has(key)) {
        keyUsage.set(key, {
            rateLimited: false,
            resetTime: null,
            successCount: 0,
            failCount: 0,
            lastUsed: null
        });
    }
    return keyUsage.get(key);
}

router.post('/chat', async (req, res) => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀🚀🚀 GEMINI ROUTE HIT! 🚀🚀🚀');
    console.log('Time:', new Date().toISOString());
    console.log('Request method:', req.method);
    console.log('Request URL:', req.originalUrl);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    try {
        const { message } = req.body;

        if (!message) {
            console.log('❌ No message in request body');
            return res.status(400).json({ error: 'Message is required' });
        }

        // Try multiple keys in case of rate limiting
        let lastError = null;
        const model = 'gemini-2.5-flash';
        
        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                // Get next available key
                const apiKey = getNextKey();
                const stats = getKeyStats(apiKey);
                
                // Skip if key is rate limited and still in cooldown
                if (stats.rateLimited && stats.resetTime && Date.now() < stats.resetTime) {
                    console.log(`⏳ Key ${attempt + 1} rate limited, trying next...`);
                    continue;
                }
                
                // Reset rate limit if cooldown expired
                if (stats.rateLimited && stats.resetTime && Date.now() >= stats.resetTime) {
                    stats.rateLimited = false;
                    stats.resetTime = null;
                    console.log(`🔄 Key ${attempt + 1} cooldown expired`);
                }

                console.log(`🔑 Using key ${attempt + 1}/${MAX_RETRIES} (first 5 chars): ${apiKey.substring(0, 5)}...`);
                console.log(`📊 Key stats - Success: ${stats.successCount}, Fail: ${stats.failCount}`);

                const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
                console.log(`🤖 Processing message: "${message.substring(0, 50)}..."`);
                console.log('⏳ Waiting for response...');

                const startTime = Date.now();
                
                const response = await axios.post(
                    url,
                    {
                        contents: [{
                            parts: [{ text: message }]
                        }]
                    },
                    { 
                        timeout: 15000,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );

                const elapsed = Date.now() - startTime;
                console.log(`✅ Gemini responded in ${elapsed}ms`);
                
                const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

                if (!reply) {
                    throw new Error('No reply text in response');
                }

                // Update success stats
                stats.successCount++;
                stats.lastUsed = Date.now();
                
                console.log(`✅ Reply received (${reply.length} chars)`);
                console.log('✅ Request completed successfully\n');
                
                return res.json({ reply });

            } catch (error) {
                console.error(`❌ Attempt ${attempt + 1} failed:`, error.message);
                lastError = error;
                
                // Handle rate limiting (429) specially
                if (error.response?.status === 429) {
                    // Try to extract API key from URL
                    const urlMatch = error.config?.url?.match(/key=([^&]+)/);
                    const apiKey = urlMatch ? urlMatch[1] : null;
                    
                    if (apiKey) {
                        const stats = getKeyStats(apiKey);
                        stats.rateLimited = true;
                        stats.failCount++;
                        
                        // Extract retry delay from error response
                        const retryDelay = error.response?.data?.error?.details?.find(
                            d => d['@type']?.includes('RetryInfo')
                        )?.retryDelay;
                        
                        if (retryDelay) {
                            // Convert "45s" to milliseconds
                            const seconds = parseFloat(retryDelay);
                            stats.resetTime = Date.now() + (seconds * 1000);
                            console.log(`⏰ Key rate limited for ${seconds} seconds`);
                        } else {
                            // Default 60 second cooldown
                            stats.resetTime = Date.now() + 60000;
                            console.log(`⏰ Key rate limited for 60 seconds (default)`);
                        }
                    }
                    
                    // Try next key on rate limit
                    continue;
                }
                
                // For other errors, don't retry with same key but try next
                const urlMatch = error.config?.url?.match(/key=([^&]+)/);
                const apiKey = urlMatch ? urlMatch[1] : null;
                
                if (apiKey) {
                    const stats = getKeyStats(apiKey);
                    stats.failCount++;
                }
            }
        }

        // If we get here, all retries failed
        console.error('❌ All retry attempts failed');
        
        // Check if it was rate limiting
        if (lastError?.response?.status === 429) {
            return res.status(429).json({ 
                error: 'All API keys are currently rate limited',
                message: 'Please try again in a few moments'
            });
        }
        
        throw lastError || new Error('All retry attempts failed');

    } catch (error) {
        console.error('\n❌❌❌ ERROR CAUGHT ❌❌❌');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', JSON.stringify(error.response.data, null, 2));
        }
        
        console.error('❌❌❌ END ERROR ❌❌❌\n');
        
        res.status(500).json({ 
            error: 'Gemini request failed',
            message: error.message
        });
    }
});

console.log('✅ Gemini routes registered');
console.log('Routes defined: POST /chat\n');

module.exports = router;