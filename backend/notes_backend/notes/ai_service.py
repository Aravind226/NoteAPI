# notes/ai_service.py

from django.conf import settings
import requests
import json
import time

def call_llama_summarize_api(content):
    """
    Makes a request to the Hugging Face Inference API for summarization.
    
    Args:
        content (str): The long text content of the note to be summarized.

    Returns:
        str or None: The generated summary string, or None if the API call fails.
    """
    # 1. Access variables from settings
    api_url = settings.LLAMA_API_URL
    api_key = settings.LLAMA_API_KEY
    
    if not api_key or not api_url:
        print("ERROR: LLAMA_API_KEY or LLAMA_API_URL is missing in settings.")
        return None

    # 2. Hugging Face Inference API Payload Format
    payload = {
        # Prompt the model to only give the summary
        "inputs": f"Provide a concise, one-sentence summary of the following: {content}",
        "parameters": {
            "max_new_tokens": 50,
            "do_sample": True
        }
    }
    
    # 3. Authentication Header
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        # Simulate latency to prevent excessive API calls during rapid testing
        # time.sleep(0.5) 
        response = requests.post(api_url, headers=headers, data=json.dumps(payload), timeout=30)
        response.raise_for_status() 
        
        # 4. Extract the summary from the Hugging Face response format
        response_data = response.json()
        
        summary = response_data[0]['generated_text'].strip()
        
        # Cleanup: remove the original prompt that the model may echo back
        if summary.startswith(payload['inputs']):
            summary = summary[len(payload['inputs']):].strip()
            
        return summary

    except requests.exceptions.RequestException as e:
        print(f"LLAMA API Request failed: {e}")
        return None 
    except (IndexError, KeyError) as e:
        print(f"Hugging Face Response parsing failed (unexpected format): {e}")
        # print(f"Full response: {response.text}") 
        return None