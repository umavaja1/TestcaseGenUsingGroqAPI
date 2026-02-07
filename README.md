# Test Case Generator - Powered by Groq & KIMI

A modern web application that generates comprehensive test cases using AI. Supports multiple AI providers including **Groq** (LLaMA, Mixtral, Gemma) and **KIMI K2** (Moonshot AI). Simply describe your feature or requirement, and the AI will generate detailed test cases covering positive scenarios, negative scenarios, and edge cases.

## Features

- 🚀 **Multi-Provider Support**: Choose between Groq and KIMI AI providers
- 🔐 **Secure API Key Input**: Enter your own API keys (stored locally in browser only)
- 🤖 **Multiple AI Models**: 
  - Groq: LLaMA 3.3 70B, LLaMA 3.1 8B, Mixtral 8x7B, Gemma 2 9B
  - KIMI: KIMI K2, KIMI Latest
- 🎨 **Modern UI**: Clean, responsive dark-themed interface
- 📋 **Comprehensive Output**: Generates test cases with ID, title, description, pre-conditions, steps, expected results, priority, and test type
- 📥 **Export Options**: Copy to clipboard or download as TXT file
- ⌨️ **Keyboard Shortcuts**: Use Ctrl/Cmd + Enter to submit
- 💾 **Local Storage**: API keys are saved locally for convenience (never sent to our servers)

## Project Structure

```
.
├── app.py                  # Flask backend with multi-provider API integration
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html         # Main HTML template
├── static/
│   ├── css/
│   │   └── style.css      # Stylesheet
│   └── js/
│       └── app.js         # Frontend JavaScript
└── README.md              # This file
```

## Setup & Installation

### Prerequisites
- Python 3.8 or higher
- API Key from either:
  - [Groq Console](https://console.groq.com/keys) (starts with `gsk_`)
  - [Moonshot AI Platform](https://platform.moonshot.cn/console/api-keys)

### Steps

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```bash
   python app.py
   ```

3. **Open in browser:**
   Navigate to `http://localhost:8080`

## Usage

1. **Configure AI Provider:**
   - Select your preferred AI provider (Groq or KIMI)
   - Choose the AI model you want to use
   - Enter your API key (stored locally in your browser)

2. **Enter Your Requirement:**
   - Describe your feature or requirement in the text area
   - Example: "I need test cases for a user login feature with email validation and password strength checks"

3. **Generate Test Cases:**
   - Click "Generate Test Cases" or press Ctrl/Cmd + Enter
   - Wait for the AI to generate your test cases

4. **Export Results:**
   - Copy to clipboard or download as a TXT file

## Generated Test Case Format

Each test case includes:
- **Test Case ID**: Unique identifier
- **Test Case Title**: Brief description
- **Test Description**: Detailed explanation
- **Pre-conditions**: Setup required before testing
- **Test Steps**: Numbered steps to execute
- **Expected Result**: What should happen
- **Priority**: High/Medium/Low
- **Test Type**: Functional/Integration/Unit/E2E/Performance/Security

## Supported AI Providers

### Groq
- **Models Available:**
  - `llama-3.3-70b-versatile` (Default)
  - `llama-3.1-8b-instant`
  - `mixtral-8x7b-32768`
  - `gemma2-9b-it`
- **API Key Format:** Starts with `gsk_`
- **Get API Key:** [console.groq.com](https://console.groq.com/keys)

### KIMI (Moonshot AI)
- **Models Available:**
  - `kimi-k2-0711-preview` (Default)
  - `kimi-latest`
- **API Key Format:** Standard API key format
- **Get API Key:** [platform.moonshot.cn](https://platform.moonshot.cn/console/api-keys)

## API Endpoints

### GET /api/providers
Returns available providers and their models.

**Response:**
```json
{
  "success": true,
  "providers": {
    "groq": {
      "name": "Groq",
      "models": [...],
      "default_model": "llama-3.3-70b-versatile"
    },
    "kimi": {
      "name": "KIMI (Moonshot AI)",
      "models": [...],
      "default_model": "kimi-k2-0711-preview"
    }
  }
}
```

### POST /generate
Generate test cases using the selected AI provider.

**Request Body:**
```json
{
  "query": "Your test case requirement description",
  "provider": "groq|kimi",
  "api_key": "your-api-key",
  "model": "model-name (optional)"
}
```

## Security Notes

- **API keys are never stored on the server** - they are only used for the immediate API request
- API keys are optionally saved to your browser's localStorage for convenience
- All API requests are made directly from the backend to the AI provider
- No data is logged or stored on the server

## Troubleshooting

### API Errors
- Check your internet connection
- Verify your API key is valid and has not expired
- Ensure you have selected the correct provider for your API key
- Check the browser console for detailed error messages

### Port Already in Use
If port 8080 is busy, change the port in `app.py`:
```python
app.run(debug=True, host="0.0.0.0", port=5001)  # Use a different port
```

### Rate Limiting
If you encounter rate limit errors:
- Wait a few moments before trying again
- Consider upgrading your API plan with the provider

## License

MIT License - Feel free to use and modify as needed!
