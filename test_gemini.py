import google.generativeai as genai

GEMINI_API_KEY = "AIzaSyDMP6EN0Qj4idU1HHGHeiwB9dWwuOUe5Xk"
genai.configure(api_key=GEMINI_API_KEY)

try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(m.name)
except Exception as e:
    print(f"Error: {e}")
