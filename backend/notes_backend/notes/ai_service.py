# notes/ai_service.py

from django.conf import settings
import requests
import json
import time

# --- LLAMA API INTEGRATION: Summarization ---
def call_llama_summarize_api(content):
    api_url = settings.LLAMA_API_URL
    model_name = settings.LLAMA_MODEL_NAME
    
    if not api_url:
        print("ERROR: LLAMA_API_URL is missing in settings.")
        return None

    payload = {
        "model": model_name,
        "prompt": f"Provide a concise, one-sentence summary of the following note: {content}",
        "stream": False, 
        "options": {
            "num_predict": 50,
            "temperature": 0.3
        }
    }
    
    headers = {"Content-Type": "application/json"}

    try:
        response = requests.post(api_url, headers=headers, data=json.dumps(payload), timeout=90)
        
        if not response.ok:
            print(f"OLLAMA SUMMARIZE failed with status code: {response.status_code}. Response: {response.text}")
            return None
        
        response_data = response.json()
        summary = response_data.get('response', '').strip()
        
        if not summary:
            return None
            
        return summary

    except requests.exceptions.RequestException as e:
        print(f"OLLAMA SUMMARIZE Connection Error: {e}")
        return None 


# --- LLAMA API INTEGRATION: Styling ---
def call_llama_style_api(content):
    api_url = settings.LLAMA_API_URL
    model_name = settings.LLAMA_MODEL_NAME
    
    if not api_url:
        return None

    # Prompt to force model to output ONLY a Tailwind class string
    system_prompt = "You are a Tailwind CSS class generator. ONLY respond with a single, space-separated string of Tailwind utility classes (e.g., 'bg-red-100 border-red-500 ring-4'). Do not include any other text."
    
    payload = {
        "model": model_name,
        "system": system_prompt, # Use system prompt to enforce output
        "prompt": f"Note content: '{content}'. Generate a background color and border style that matches this content's theme.",
        "stream": False, 
        "options": {
            "num_predict": 30, 
            "temperature": 0.5
        }
    }
    
    headers = {"Content-Type": "application/json"}

    try:
        response = requests.post(api_url, headers=headers, data=json.dumps(payload), timeout=90)
        
        if not response.ok:
            print(f"OLLAMA STYLE failed with status code: {response.status_code}. Response: {response.text}")
            return None
        
        response_data = response.json()
        style_classes = response_data.get('response', '').strip()
        
        # Cleanup: sometimes models still add commentary. Keep only the first line/block of classes.
        style_classes = style_classes.splitlines()[0].strip()

        return style_classes

    except requests.exceptions.RequestException as e:
        print(f"OLLAMA STYLE Connection Error: {e}")
        return None 


# --- LLAMA API INTEGRATION: Prediction (NEW) ---
def call_llama_predict_api(prompt_text):
    """
    Requests Llama to generate the next few words based on the current text (real-time).
    """
    api_url = settings.LLAMA_API_URL
    model_name = settings.LLAMA_MODEL_NAME
    
    if not api_url:
        return None

    payload = {
        "model": model_name,
        "prompt": prompt_text, # The user's current text is the prompt
        "stream": False, 
        "options": {
            "num_predict": 10, # Predict only a few words (10 tokens)
            "temperature": 0.9, 
            # Stop generation at a newline or period to keep prediction concise
            "stop": ["\n", "."], 
        }
    }
    
    headers = {"Content-Type": "application/json"}

    try:
        # Short timeout is acceptable as this is real-time
        response = requests.post(api_url, headers=headers, data=json.dumps(payload), timeout=5) 
        
        if not response.ok:
            return None
        
        response_data = response.json()
        prediction = response_data.get('response', '').strip()
        
        return prediction

    except requests.exceptions.RequestException as e:
        # Silence connection errors for this real-time feature
        return None