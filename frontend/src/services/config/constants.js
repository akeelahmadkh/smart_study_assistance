// src/config/constants.js
// Centralized configuration using environment variables

export const APP_CONFIG = {
    name: import.meta.env.VITE_APP_NAME || 'Smart Study Assistant',
    version: import.meta.env.VITE_VERSION || '1.0.0',
    env: import.meta.env.VITE_APP_ENV || 'development',
    supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@smartstudyassistant.com',
};

export const API_CONFIG = {
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000'),
};

export const FEATURES = {
    chat: import.meta.env.VITE_ENABLE_CHAT === 'true',
    voice: import.meta.env.VITE_ENABLE_VOICE === 'true',
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
};

export const AI_CONFIG = {
    provider: getAIProvider(),
    openAIKey: import.meta.env.VITE_OPENAI_API_KEY,
    openAIModel: import.meta.env.VITE_OPENAI_MODEL || 'gpt-3.5-turbo',
    geminiKey: import.meta.env.VITE_GEMINI_API_KEY,
    geminiModel: import.meta.env.VITE_GEMINI_MODEL || 'gemini-pro',
    claudeKey: import.meta.env.VITE_CLAUDE_API_KEY,
    claudeModel: import.meta.env.VITE_CLAUDE_MODEL || 'claude-3-sonnet-20240229',
    chatTimeout: parseInt(import.meta.env.VITE_CHAT_TIMEOUT || '30000'),
};

function getAIProvider() {
    if (import.meta.env.VITE_OPENAI_API_KEY && 
        import.meta.env.VITE_OPENAI_API_KEY !== 'sk-your-openai-api-key-here') {
        return 'openai';
    }
    if (import.meta.env.VITE_GEMINI_API_KEY && 
        import.meta.env.VITE_GEMINI_API_KEY !== 'your-gemini-api-key-here') {
        return 'gemini';
    }
    if (import.meta.env.VITE_CLAUDE_API_KEY && 
        import.meta.env.VITE_CLAUDE_API_KEY !== 'sk-ant-your-claude-api-key-here') {
        return 'claude';
    }
    return 'fallback';
}