"""
Test Case Generator using Groq API and KIMI K2
A web application that generates test cases based on user queries.
Supports multiple AI providers: Groq and KIMI (Moonshot AI).
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import requests
import json
import os

app = Flask(__name__)
CORS(app)

# Provider Configurations
PROVIDERS = {
    "groq": {
        "name": "Groq",
        "api_url": "https://api.groq.com/openai/v1/chat/completions",
        "default_model": "llama-3.3-70b-versatile",
        "models": [
            "llama-3.3-70b-versatile",
            "llama-3.1-8b-instant",
            "mixtral-8x7b-32768",
            "gemma2-9b-it"
        ]
    },
    "kimi": {
        "name": "KIMI (Moonshot AI)",
        "api_url": "https://api.moonshot.cn/v1/chat/completions",
        "default_model": "kimi-k2-0711-preview",
        "models": [
            "kimi-k2-0711-preview",
            "kimi-latest"
        ]
    }
}


def get_system_prompt():
    """Return the system prompt for test case generation."""
    return """You are a professional QA engineer specializing in test case generation. 
Your task is to generate comprehensive, well-structured test cases based on the user's requirements.

For each test case, provide:
1. Test Case ID
2. Test Case Title
3. Test Description
4. Pre-conditions
5. Test Steps (numbered)
6. Expected Result
7. Priority (High/Medium/Low)
8. Test Type (Functional/Integration/Unit/E2E/Performance/Security)

Format your response in a clean, structured manner that is easy to read and understand."""


def get_user_prompt(query):
    """Return the user prompt for test case generation."""
    return f"""Please generate detailed test cases for the following requirement:

{query}

Generate at least 5-10 test cases covering:
- Positive test scenarios
- Negative test scenarios
- Edge cases
- Boundary value analysis (if applicable)

Provide the output in a structured format."""


def generate_test_cases(query, provider, api_key, model=None):
    """
    Generate test cases using the specified AI provider.
    
    Args:
        query: The user's test case requirement
        provider: The AI provider to use ('groq' or 'kimi')
        api_key: The API key for the provider
        model: Optional specific model to use
    
    Returns:
        dict: Response with success status and test cases or error message
    """
    if provider not in PROVIDERS:
        return {"success": False, "error": f"Invalid provider: {provider}"}
    
    if not api_key:
        return {"success": False, "error": f"API key is required for {PROVIDERS[provider]['name']}"}
    
    provider_config = PROVIDERS[provider]
    selected_model = model or provider_config["default_model"]
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    # KIMI API requires an additional header
    if provider == "kimi":
        headers["x-moonshot-ai-check"] = "true"
    
    payload = {
        "model": selected_model,
        "messages": [
            {"role": "system", "content": get_system_prompt()},
            {"role": "user", "content": get_user_prompt(query)}
        ],
        "temperature": 0.7,
        "max_tokens": 4096
    }
    
    try:
        response = requests.post(
            provider_config["api_url"],
            headers=headers,
            json=payload,
            timeout=120
        )
        response.raise_for_status()
        
        data = response.json()
        test_cases = data["choices"][0]["message"]["content"]
        return {
            "success": True, 
            "test_cases": test_cases,
            "provider": PROVIDERS[provider]["name"],
            "model": selected_model
        }
    
    except requests.exceptions.HTTPError as e:
        error_msg = f"API request failed: {str(e)}"
        try:
            error_data = response.json()
            if "error" in error_data:
                error_msg = f"{PROVIDERS[provider]['name']} API Error: {error_data['error'].get('message', str(e))}"
        except:
            pass
        return {"success": False, "error": error_msg}
    
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"API request failed: {str(e)}"}
    
    except (KeyError, IndexError) as e:
        return {"success": False, "error": f"Failed to parse API response: {str(e)}"}
    
    except Exception as e:
        return {"success": False, "error": f"Unexpected error: {str(e)}"}


@app.route("/")
def index():
    """Render the main page."""
    return render_template("index.html")


@app.route("/api/providers")
def get_providers():
    """API endpoint to get available providers and their models."""
    return jsonify({
        "success": True,
        "providers": {
            key: {
                "name": config["name"],
                "models": config["models"],
                "default_model": config["default_model"]
            }
            for key, config in PROVIDERS.items()
        }
    })


@app.route("/generate", methods=["POST"])
def generate():
    """API endpoint to generate test cases."""
    data = request.get_json()
    
    if not data or "query" not in data:
        return jsonify({"success": False, "error": "No query provided"}), 400
    
    query = data["query"].strip()
    
    if not query:
        return jsonify({"success": False, "error": "Query cannot be empty"}), 400
    
    # Get provider and API key from request
    provider = data.get("provider", "groq").lower()
    api_key = data.get("api_key", "").strip()
    model = data.get("model", None)
    
    if not api_key:
        return jsonify({
            "success": False, 
            "error": f"Please provide an API key for {PROVIDERS.get(provider, {}).get('name', provider)}"
        }), 400
    
    result = generate_test_cases(query, provider, api_key, model)
    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8080)
