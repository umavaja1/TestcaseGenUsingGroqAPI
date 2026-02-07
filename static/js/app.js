/**
 * Test Case Generator - Frontend JavaScript
 * Handles user interactions and API communication
 * Supports multiple AI providers: Groq and KIMI
 */

// Provider configurations
const PROVIDER_CONFIGS = {
    groq: {
        name: 'Groq',
        models: [
            { value: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B (Default)' },
            { value: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
            { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
            { value: 'gemma2-9b-it', label: 'Gemma 2 9B' }
        ],
        defaultModel: 'llama-3.3-70b-versatile',
        apiKeyUrl: 'https://console.groq.com/keys',
        apiKeyPlaceholder: 'Enter your Groq API key (gsk_...)'
    },
    kimi: {
        name: 'KIMI',
        models: [
            { value: 'kimi-k2-0711-preview', label: 'KIMI K2 (Default)' },
            { value: 'kimi-latest', label: 'KIMI Latest' }
        ],
        defaultModel: 'kimi-k2-0711-preview',
        apiKeyUrl: 'https://platform.moonshot.cn/console/api-keys',
        apiKeyPlaceholder: 'Enter your KIMI API key'
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const queryInput = document.getElementById('query-input');
    const generateBtn = document.getElementById('generate-btn');
    const clearBtn = document.getElementById('clear-btn');
    const providerSelect = document.getElementById('provider-select');
    const modelSelect = document.getElementById('model-select');
    const apiKeyInput = document.getElementById('api-key-input');
    const apiKeyLabel = document.getElementById('api-key-label');
    const apiKeyLink = document.getElementById('api-key-link');
    const toggleApiKeyBtn = document.getElementById('toggle-api-key');
    const loadingSection = document.getElementById('loading-section');
    const loadingProvider = document.getElementById('loading-provider');
    const errorSection = document.getElementById('error-section');
    const errorMessage = document.getElementById('error-message');
    const resultsSection = document.getElementById('results-section');
    const testCasesOutput = document.getElementById('test-cases-output');
    const resultsMeta = document.getElementById('results-meta');
    const copyBtn = document.getElementById('copy-btn');
    const downloadBtn = document.getElementById('download-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Load saved API keys from localStorage
    loadSavedApiKeys();

    // Initialize model options based on default provider
    updateModelOptions();
    updateApiKeyUI();

    // Event Listeners
    providerSelect.addEventListener('change', () => {
        updateModelOptions();
        updateApiKeyUI();
    });

    toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);

    // Generate Test Cases
    generateBtn.addEventListener('click', async () => {
        const query = queryInput.value.trim();
        const provider = providerSelect.value;
        const apiKey = apiKeyInput.value.trim();
        const model = modelSelect.value;

        // Validation
        if (!query) {
            showError('Please enter a query describing your feature or requirement.');
            queryInput.focus();
            return;
        }

        if (!apiKey) {
            showError(`Please enter your ${PROVIDER_CONFIGS[provider].name} API key.`);
            apiKeyInput.focus();
            return;
        }

        // Save API key to localStorage for convenience
        saveApiKey(provider, apiKey);

        // Reset UI
        hideError();
        hideResults();
        showLoading();
        setLoadingState(true);
        loadingProvider.textContent = PROVIDER_CONFIGS[provider].name;

        try {
            const response = await fetch('/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    query, 
                    provider, 
                    api_key: apiKey,
                    model
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Failed to generate test cases');
            }

            displayResults(data.test_cases, data.provider, data.model);
        } catch (error) {
            showError(error.message || 'An unexpected error occurred. Please try again.');
        } finally {
            hideLoading();
            setLoadingState(false);
        }
    });

    // Clear Input
    clearBtn.addEventListener('click', () => {
        queryInput.value = '';
        hideError();
        hideResults();
        queryInput.focus();
    });

    // Copy to Clipboard
    copyBtn.addEventListener('click', async () => {
        const text = testCasesOutput.textContent;
        try {
            await navigator.clipboard.writeText(text);
            showToast('Copied to clipboard!');
        } catch (err) {
            showToast('Failed to copy', true);
        }
    });

    // Download as TXT
    downloadBtn.addEventListener('click', () => {
        const text = testCasesOutput.textContent;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `test-cases-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Downloaded successfully!');
    });

    // Enter key to submit (Ctrl/Cmd + Enter)
    queryInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            generateBtn.click();
        }
    });

    // Helper Functions
    function updateModelOptions() {
        const provider = providerSelect.value;
        const config = PROVIDER_CONFIGS[provider];
        
        // Clear existing options
        modelSelect.innerHTML = '';
        
        // Add new options
        config.models.forEach(model => {
            const option = document.createElement('option');
            option.value = model.value;
            option.textContent = model.label;
            modelSelect.appendChild(option);
        });
        
        // Set default model
        modelSelect.value = config.defaultModel;
    }

    function updateApiKeyUI() {
        const provider = providerSelect.value;
        const config = PROVIDER_CONFIGS[provider];
        
        // Update label
        apiKeyLabel.textContent = `${config.name} API Key`;
        
        // Update placeholder
        apiKeyInput.placeholder = config.apiKeyPlaceholder;
        
        // Update API key link
        apiKeyLink.href = config.apiKeyUrl;
        
        // Load saved API key if available
        const savedKey = localStorage.getItem(`apiKey_${provider}`);
        if (savedKey) {
            apiKeyInput.value = savedKey;
        } else {
            apiKeyInput.value = '';
        }
    }

    function toggleApiKeyVisibility() {
        const type = apiKeyInput.getAttribute('type') === 'password' ? 'text' : 'password';
        apiKeyInput.setAttribute('type', type);
        
        const icon = toggleApiKeyBtn.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    }

    function saveApiKey(provider, apiKey) {
        try {
            localStorage.setItem(`apiKey_${provider}`, apiKey);
        } catch (e) {
            console.warn('Could not save API key to localStorage:', e);
        }
    }

    function loadSavedApiKeys() {
        // API keys are loaded when provider is changed or on init
        // This function is a placeholder for any additional loading logic
    }

    function showLoading() {
        loadingSection.classList.remove('hidden');
    }

    function hideLoading() {
        loadingSection.classList.add('hidden');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorSection.classList.remove('hidden');
    }

    function hideError() {
        errorSection.classList.add('hidden');
    }

    function showResults() {
        resultsSection.classList.remove('hidden');
    }

    function hideResults() {
        resultsSection.classList.add('hidden');
    }

    function displayResults(testCases, provider, model) {
        testCasesOutput.textContent = testCases;
        
        // Display provider and model info
        if (provider && model) {
            resultsMeta.textContent = `Generated by ${provider} • ${model}`;
            resultsMeta.style.display = 'inline';
        } else {
            resultsMeta.style.display = 'none';
        }
        
        showResults();
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function setLoadingState(isLoading) {
        generateBtn.disabled = isLoading;
        generateBtn.innerHTML = isLoading 
            ? '<i class="fas fa-spinner fa-spin"></i> Generating...'
            : '<i class="fas fa-magic"></i> Generate Test Cases';
        
        // Disable inputs during loading
        providerSelect.disabled = isLoading;
        modelSelect.disabled = isLoading;
        apiKeyInput.disabled = isLoading;
        queryInput.disabled = isLoading;
    }

    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        toast.classList.add('show');
        
        if (isError) {
            toast.style.background = 'var(--error)';
        } else {
            toast.style.background = 'var(--success)';
        }

        setTimeout(() => {
            toast.classList.add('hidden');
            toast.classList.remove('show');
        }, 3000);
    }
});
