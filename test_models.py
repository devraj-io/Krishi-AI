import google.generativeai as genai

GEMINI_API_KEY = "AIzaSyDMP6EN0Qj4idU1HHGHeiwB9dWwuOUe5Xk"
genai.configure(api_key=GEMINI_API_KEY)

models_to_test = ["gemini-2.5-flash", "gemini-3.1-pro-preview", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-flash-latest"]

for m in models_to_test:
    try:
        model = genai.GenerativeModel(m)
        response = model.generate_content("Hello")
        print(f"Success with {m}: {response.text[:20]}")
    except Exception as e:
        print(f"Failed with {m}: {type(e).__name__} - {str(e)[:100]}")
