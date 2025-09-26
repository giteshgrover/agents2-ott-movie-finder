document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const findMoviesBtn = document.getElementById('findMoviesBtn');
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');
    const movieResults = document.getElementById('movieResults');

    // Checkbox change handler
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateButtonState);
    });

    // Update button state based on checkbox selections
    function updateButtonState() {
        const selectedPlatforms = Array.from(checkboxes).filter(cb => cb.checked);
        findMoviesBtn.disabled = selectedPlatforms.length === 0;
        
        // Add visual feedback for button state
        if (selectedPlatforms.length > 0) {
            findMoviesBtn.style.background = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)';
            findMoviesBtn.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.3)';
        } else {
            findMoviesBtn.style.background = '#d1d5db';
            findMoviesBtn.style.boxShadow = 'none';
        }
    }

    // Find movies button click handler
    findMoviesBtn.addEventListener('click', function() {
        if (findMoviesBtn.disabled) return;

        const selectedPlatforms = Array.from(checkboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        // Show loading state
        showLoadingState();

        // Call orchestrator function
        callOrchestrator(selectedPlatforms);
    });

    // Show loading state
    function showLoadingState() {
        loadingSection.style.display = 'block';
        resultsSection.style.display = 'none';
        findMoviesBtn.disabled = true;
        findMoviesBtn.textContent = 'Finding...';
    }

    // Hide loading state
    function hideLoadingState() {
        loadingSection.style.display = 'none';
        findMoviesBtn.disabled = false;
        findMoviesBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M21 21L16.514 16.506L21 21Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="10.5" cy="10.5" r="7.5" stroke="currentColor" stroke-width="2"/>
            </svg>
            Find Movies
        `;
    }

    // Orchestrator function - calls content script to use Gemini 2.0 Flash API
    async function callOrchestrator(selectedPlatforms) {
        try {
            console.log('Orchestrator called with platforms:', selectedPlatforms);
            
            // Get the active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                throw new Error('No active tab found');
            }

            // Check if the URL is valid for content script injection
            const url = tab.url;
            if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('moz-extension://')) {
                // For Chrome internal pages, call the API via background script
                console.log('Chrome internal page detected, calling API via background script');
                const response = await chrome.runtime.sendMessage({
                    action: 'findMoviesDirect',
                    platforms: selectedPlatforms,
                    apiKey: CONFIG.GEMINI_API_KEY
                });
                
                if (response.success) {
                    console.log('Movies found via background script:', response.results);
                    displayResults(response.results);
                } else {
                    throw new Error(response.error || 'Failed to find movies');
                }
                return;
            }

            // Try to inject content scripts if not already injected
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['config.js', 'content.js']
                });
                console.log('Content scripts injected successfully');
                
                // Wait a moment for scripts to initialize
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (injectError) {
                console.log('Content script injection failed, trying background script API call:', injectError.message);
                // If injection fails, call API via background script
                const response = await chrome.runtime.sendMessage({
                    action: 'findMoviesDirect',
                    platforms: selectedPlatforms,
                    apiKey: CONFIG.GEMINI_API_KEY
                });
                
                if (response.success) {
                    console.log('Movies found via background script:', response.results);
                    displayResults(response.results);
                } else {
                    throw new Error(response.error || 'Failed to find movies');
                }
                return;
            }

            // Send message to content script
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'findMovies',
                platforms: selectedPlatforms
            });

            if (response && response.success) {
                console.log('Movies found:', response.results);
                displayResults(response.results);
            } else {
                throw new Error(response?.error || 'Failed to find movies');
            }
            
        } catch (error) {
            console.error('Error in orchestrator:', error);
            
            // Check if it's a connection error
            if (error.message.includes('Could not establish connection') || 
                error.message.includes('Receiving end does not exist')) {
                // Try background script API call as fallback
                try {
                    console.log('Connection failed, trying background script API call as fallback');
                    const response = await chrome.runtime.sendMessage({
                        action: 'findMoviesDirect',
                        platforms: selectedPlatforms,
                        apiKey: CONFIG.GEMINI_API_KEY
                    });
                    
                    if (response.success) {
                        console.log('Movies found via background script fallback:', response.results);
                        displayResults(response.results);
                        return;
                    } else {
                        throw new Error(response.error || 'Failed to find movies');
                    }
                } catch (fallbackError) {
                    console.error('Fallback also failed:', fallbackError);
                    showError('Content script not loaded and background script API call failed. Please refresh the page and try again.');
                }
            } else {
                showError(`Failed to find movies: ${error.message}. Please try again.`);
            }
        } finally {
            hideLoadingState();
        }
    }

    // Display movie results
    function displayResults(results) {
        movieResults.innerHTML = '';
        
        if (results.length === 0) {
            movieResults.innerHTML = '<p style="text-align: center; color: #6b7280;">No movies found for the selected platforms.</p>';
        } else {
            results.forEach(movie => {
                const movieCard = document.createElement('div');
                movieCard.className = 'movie-card';
                movieCard.innerHTML = `
                    <div class="movie-title">${movie.title}</div>
                    <div class="movie-description">${movie.description}</div>
                    <span class="movie-platform">${movie.platform.toUpperCase()}</span>
                `;
                movieResults.appendChild(movieCard);
            });
        }
        
        resultsSection.style.display = 'block';
    }

    // Show error message
    function showError(message) {
        movieResults.innerHTML = `<p style="text-align: center; color: #ef4444;">${message}</p>`;
        resultsSection.style.display = 'block';
    }

    // Initialize button state
    updateButtonState();

    // Add keyboard support
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !findMoviesBtn.disabled) {
            findMoviesBtn.click();
        }
    });
});
