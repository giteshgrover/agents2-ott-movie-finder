// Configuration template for Movie Finder Chrome Extension
// Copy this file to config.js and add your actual API keys

const CONFIG = {
    GEMINI_API_KEY: "YOUR_GEMINI_API_KEY_HERE"
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}

// Instructions:
// 1. Copy this file to config.js
// 2. Replace "YOUR_GEMINI_API_KEY_HERE" with your actual Gemini API key
// 3. Never commit config.js to version control (it's in .gitignore)
