// src/services/chatService.js
import api from './api';

const SYSTEM_PROMPT = `You are an expert study assistant and tutor.`;

export const getGeminiResponse = async (message, conversationHistory = []) => {
    try {
        console.log('🤖 Sending to Gemini:', message.substring(0, 30) + '...');
        
        const response = await api.post('/gemini/chat', {
            message,  // Send exactly what the user asked
            systemPrompt: SYSTEM_PROMPT,
            conversationHistory: conversationHistory.slice(-3)
        }, {
            timeout: 20000
        });

        let text = '';
        if (response.data && response.data.reply) {
            text = response.data.reply;
        } else {
            text = JSON.stringify(response.data);
        }

        return { text, model: 'gemini-1.5-flash' };

    } catch (error) {
        console.error('❌ Error:', error);
        throw new Error(error.response?.data?.error || error.message);
    }
};

export const getChatResponse = async (message, conversationHistory = []) => {
    try {
        const response = await getGeminiResponse(message, conversationHistory);
        return {
            success: true,
            text: response.text,
            model: response.model,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        return {
            success: false,
            text: `❌ Error: ${error.message}`,
            error: error.message,
            fallback: true
        };
    }
};

export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.log(err)
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return true;
        } catch (e) {
             console.log(e)
            document.body.removeChild(textarea);
            return false;
        }
    }
};

export const formatMessage = (text) => {
    if (!text) return '';

    let formatted = text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre><code class="language-${lang || 'plaintext'}">${escapeHtml(code.trim())}</code></pre>`;
    });

    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/\n/g, '<br>');

    return formatted;
};

const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};