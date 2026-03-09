// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './App.css';

console.log('🔴 1. main.jsx is executing');

const rootElement = document.getElementById('root');
console.log('🔴 2. Looking for root element:', rootElement);

if (!rootElement) {
    console.error('🔴 ERROR: Root element not found!');
} else {
    console.log('🔴 3. Creating React root');
    const root = createRoot(rootElement);

    console.log('🔴 4. Rendering App component');
    root.render(
        <StrictMode>
            <App />
        </StrictMode>
    );
    console.log('🔴 5. Render called successfully');

    // Function to hide loading screen
    const hideLoadingScreen = () => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            console.log('🔴 Hiding loading screen');
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                console.log('🔴 Loading screen hidden');
            }, 500);
        }
    };

    // Check if React has rendered
    const checkRender = () => {
        console.log('🔴 Checking root children:', rootElement.children.length);
        if (rootElement.children.length > 0) {
            hideLoadingScreen();
        } else {
            console.log('🔴 Root still empty, checking again in 100ms');
            setTimeout(checkRender, 100);
        }
    };

    console.log('🔴 6. Starting render check');
    setTimeout(checkRender, 500);
}
