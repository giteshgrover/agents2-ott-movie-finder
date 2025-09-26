// Content script for Movie Finder Chrome Extension
// This script handles communication between popup and Gemini API

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'findMovies') {
        findMoviesWithGemini(request.platforms)
            .then(results => sendResponse({ success: true, results }))
            .catch(error => sendResponse({ success: false, error: error.message }));
        
        // Return true to indicate we will send a response asynchronously
        return true;
    }
});

// Function to call Gemini 2.0 Flash API
async function findMoviesWithGemini(platforms, apiKey) {
    // Use API key from config or parameter
    apiKey = apiKey || (typeof CONFIG !== 'undefined' ? CONFIG.GEMINI_API_KEY : null);
    if (!apiKey) {
        throw new Error('API key not provided. Please check your config.js file.');
    }

    const prompt = `Find 5 popular movies available on the following streaming platforms: ${platforms.join(', ')}. 
    For each movie, provide:
    - Title
    - Brief description (1-2 sentences)
    - Which platform it's available on
    
    Format the response as JSON with an array of movie objects.`;

    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': apiKey
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('Invalid response from Gemini API');
        }

        const content = data.candidates[0].content.parts[0].text;
        
        // Try to parse JSON response
        try {
            const jsonMatch = content.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                console.log('JSON Response', jsonMatch[0]);
                return JSON.parse(jsonMatch[0]);
            }
        } catch (parseError) {
            console.error('Failed to parse JSON response, using text fallback');
        }

        // Fallback: return structured data from text
        return parseTextResponse(content, platforms);
        
    } catch (error) {
        console.error('Gemini API Error:', error);
        throw error;
    }
}

// Parse text response when JSON parsing fails
function parseTextResponse(content, platforms) {
    const lines = content.split('\n').filter(line => line.trim());
    const movies = [];
    
    for (let i = 0; i < lines.length && movies.length < 5; i++) {
        const line = lines[i].trim();
        
        // Look for movie titles (usually start with numbers or are in quotes)
        if (line.match(/^\d+\.\s/) || line.match(/^["']/) || line.match(/^[A-Z][a-z]+/)) {
            const title = line.replace(/^\d+\.\s/, '').replace(/^["']|["']$/g, '').trim();
            
            if (title.length > 0 && title.length < 100) {
                // Get description from next line if available
                let description = 'Great movie available on selected platforms.';
                if (i + 1 < lines.length) {
                    const nextLine = lines[i + 1].trim();
                    if (nextLine.length > 10 && nextLine.length < 200) {
                        description = nextLine;
                        i++; // Skip the next line since we used it
                    }
                }
                
                // Assign random platform
                const platform = platforms[Math.floor(Math.random() * platforms.length)];
                
                movies.push({
                    title: title,
                    description: description,
                    platform: platform
                });
            }
        }
    }
    
    return movies.length > 0 ? movies : [
        {
            title: "Sample Movie",
            description: "This is a sample movie recommendation.",
            platform: platforms[0] || 'netflix'
        }
    ];
}

// Utility function to validate API key format
function isValidApiKey(apiKey) {
    return apiKey && typeof apiKey === 'string' && apiKey.length > 20;
}
