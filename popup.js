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

    // Orchestrator function - placeholder for Gemini 2.0 Flash integration
    async function callOrchestrator(selectedPlatforms) {
        try {
            console.log('Orchestrator called with platforms:', selectedPlatforms);
            
            // TODO: Replace this with actual Gemini 2.0 Flash API call
            // For now, simulate API call with timeout
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Mock response - replace with actual Gemini response
            const mockResults = [
                {
                    title: "The Matrix",
                    description: "A computer hacker learns about the true nature of reality and his role in the war against its controllers.",
                    platform: selectedPlatforms[0] || 'netflix'
                },
                {
                    title: "Inception",
                    description: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.",
                    platform: selectedPlatforms[1] || 'prime'
                },
                {
                    title: "Interstellar",
                    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
                    platform: selectedPlatforms[0] || 'disney'
                }
            ];

            displayResults(mockResults);
            
        } catch (error) {
            console.error('Error in orchestrator:', error);
            showError('Failed to find movies. Please try again.');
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
