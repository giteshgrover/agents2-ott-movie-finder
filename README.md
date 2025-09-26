# Movie Finder Chrome Extension

A beautiful Chrome extension that helps you find movies across different streaming platforms using AI.

## Features

- 🎬 Beautiful, modern UI with gradient backgrounds
- 📺 Support for Netflix, Prime Video, Disney+, and Hulu
- 🤖 AI-powered movie recommendations using Gemini 2.0 Flash
- ✅ Smart checkbox validation (button only enables when platforms are selected)
- 🎨 Platform-specific color coding
- 📱 Responsive design

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The Movie Finder extension will appear in your Chrome toolbar

## Usage

1. Click on the Movie Finder extension icon in your Chrome toolbar
2. Select one or more streaming platforms (Netflix, Prime, Disney, Hulu)
3. Click the "Find Movies" button
4. The extension will use Gemini 2.0 Flash to recommend movies available on your selected platforms

## API Key Setup

To use the Gemini 2.0 Flash API:

1. Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Update the `content.js` file with your API key
3. Or modify the extension to prompt for the API key in the popup

## File Structure

```
movie-finder-extension/
├── manifest.json          # Extension configuration
├── popup.html             # Main popup interface
├── popup.css              # Styling for the popup
├── popup.js               # Popup logic and UI interactions
├── content.js             # Content script for API communication
├── icons/                 # Extension icons (placeholder)
└── README.md              # This file
```

## Customization

The extension is designed to be easily customizable:

- **Platforms**: Add or remove streaming platforms by modifying the HTML and JavaScript
- **Styling**: Update `popup.css` to change colors, fonts, or layout
- **API Integration**: Modify `content.js` to integrate with different AI services
- **UI Elements**: Add new features by extending `popup.html` and `popup.js`

## Development

To modify the extension:

1. Make your changes to the relevant files
2. Go to `chrome://extensions/`
3. Click the refresh button on the Movie Finder extension
4. Test your changes by clicking the extension icon

## Notes

- The extension currently uses mock data for demonstration
- Replace the mock API call in `popup.js` with actual Gemini 2.0 Flash integration
- Ensure you have proper API permissions configured in `manifest.json`
- The extension works offline for UI testing but requires internet for AI recommendations

## License

This project is open source and available under the MIT License.