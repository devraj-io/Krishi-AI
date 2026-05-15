from flask import Flask, render_template, request, jsonify, session
from markupsafe import Markup
import pandas as pd
import os
import numpy as np
import pickle
from datetime import datetime
from werkzeug.utils import secure_filename

# TensorFlow / Keras
from tensorflow.keras.preprocessing import image
from tensorflow.keras.models import load_model

# Gemini AI
import google.generativeai as genai

# ─────────────────────────────────────────────────────────────
# APP CONFIG
# ─────────────────────────────────────────────────────────────

app = Flask(__name__)
app.secret_key = "krishiai_secret_key_2026"

UPLOAD_FOLDER = 'static/user_uploaded'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# ─────────────────────────────────────────────────────────────
# GEMINI AI CONFIG
# ─────────────────────────────────────────────────────────────

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyDMP6EN0Qj4idU1HHGHeiwB9dWwuOUe5Xk")

genai.configure(api_key=GEMINI_API_KEY)
gemini_model = genai.GenerativeModel("gemini-2.5-flash")
# ─────────────────────────────────────────────────────────────
# LOAD MODELS
# ─────────────────────────────────────────────────────────────

classifier = load_model('Trained_model.h5')

crop_recommendation_model = pickle.load(
    open('Crop_Recommendation.pkl', 'rb')
)

# ─────────────────────────────────────────────────────────────
# IMPORT FERTILIZER DATA
# ─────────────────────────────────────────────────────────────

from utils.fertilizer import fertilizer_dict

# ─────────────────────────────────────────────────────────────
# LABELS
# ─────────────────────────────────────────────────────────────

PEST_LABELS = {
    0: 'aphids',
    1: 'armyworm',
    2: 'beetle',
    3: 'bollworm',
    4: 'earthworm',
    5: 'grasshopper',
    6: 'mites',
    7: 'mosquito',
    8: 'sawfly',
    9: 'stem borer'
}

DISEASE_INFO = {

    'aphids': {
        'hi': 'माहू',
        'cause': 'Soft-bodied sap-sucking insects',
        'treatment': 'Spray neem oil or insecticidal soap.'
    },

    'armyworm': {
        'hi': 'सेना कीड़ा',
        'cause': 'Larvae feeding on leaves',
        'treatment': 'Apply Bt spray or chlorpyrifos.'
    },

    'beetle': {
        'hi': 'भृंग',
        'cause': 'Beetles attacking leaves and roots',
        'treatment': 'Use pyrethrin insecticide.'
    },

    'bollworm': {
        'hi': 'बॉलवर्म',
        'cause': 'Larvae boring into crops',
        'treatment': 'Use pheromone traps and Bt spray.'
    },

    'earthworm': {
        'hi': 'केंचुआ',
        'cause': 'Beneficial soil organism',
        'treatment': 'No treatment needed.'
    },

    'grasshopper': {
        'hi': 'टिड्डा',
        'cause': 'Grasshoppers eating foliage',
        'treatment': 'Use malathion spray.'
    },

    'mites': {
        'hi': 'माइट्स',
        'cause': 'Tiny mites sucking sap',
        'treatment': 'Use neem oil spray.'
    },

    'mosquito': {
        'hi': 'मच्छर',
        'cause': 'Standing water',
        'treatment': 'Remove standing water.'
    },

    'sawfly': {
        'hi': 'आरी मक्खी',
        'cause': 'Larvae damaging leaves',
        'treatment': 'Spray pyrethrum.'
    },

    'stem borer': {
        'hi': 'तना बेधक',
        'cause': 'Larvae inside stems',
        'treatment': 'Use carbofuran granules.'
    }
}

# ─────────────────────────────────────────────────────────────
# HELPER FUNCTIONS
# ─────────────────────────────────────────────────────────────

def allowed_file(filename):

    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def pred_pest(pest_path):

    try:

        test_image = image.load_img(
            pest_path,
            target_size=(64, 64)
        )

        test_image = image.img_to_array(test_image)

        # Normalize image
        test_image = test_image / 255.0

        test_image = np.expand_dims(test_image, axis=0)

        prediction = classifier.predict(test_image)

        result = np.argmax(prediction, axis=1)

        return result

    except Exception as e:

        print("Prediction Error:", e)

        return 'x'

# ─────────────────────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────────────────────

@app.route("/")
@app.route("/index.html")
def index():

    return render_template("index.html")


@app.route("/dashboard")
def dashboard():

    chat_history = session.get('chat_history', [])

    return render_template(
        "dashboard.html",
        chat_history=chat_history[-5:]
    )


@app.route("/CropRecommendation.html")
def crop():

    return render_template("CropRecommendation.html")


@app.route("/FertilizerRecommendation.html")
def fertilizer():

    return render_template("FertilizerRecommendation.html")


@app.route("/PesticideRecommendation.html")
def pesticide():

    return render_template("PesticideRecommendation.html")


@app.route("/chatbot")
def chatbot():

    chat_history = session.get('chat_history', [])

    return render_template(
        "chatbot.html",
        chat_history=chat_history
    )


@app.route("/disease-detect")
def disease_detect():

    return render_template("DiseaseDetect.html")

# ─────────────────────────────────────────────────────────────
# CROP PREDICTION
# ─────────────────────────────────────────────────────────────

@app.route('/crop_prediction', methods=['POST'])
def crop_prediction():

    try:

        N = int(request.form['nitrogen'])
        P = int(request.form['phosphorous'])
        K = int(request.form['potassium'])

        ph = float(request.form['ph'])

        rainfall = float(request.form['rainfall'])

        temperature = float(request.form['temperature'])

        humidity = float(request.form['humidity'])

        data = np.array([[
            N,
            P,
            K,
            temperature,
            humidity,
            ph,
            rainfall
        ]])

        prediction = crop_recommendation_model.predict(data)

        final_prediction = prediction[0]

        return render_template(
            'crop-result.html',
            prediction=final_prediction,
            pred='img/crop/' + final_prediction + '.jpg'
        )

    except Exception as e:

        print("Crop Prediction Error:", e)

        return render_template(
            'error.html',
            message="Crop prediction failed."
        )

# ─────────────────────────────────────────────────────────────
# FERTILIZER RECOMMENDATION
# ─────────────────────────────────────────────────────────────

@app.route('/fertilizer-predict', methods=['POST'])
def fertilizer_recommend():

    try:

        crop_name = str(request.form['cropname'])

        N_filled = int(request.form['nitrogen'])
        P_filled = int(request.form['phosphorous'])
        K_filled = int(request.form['potassium'])

        df = pd.read_csv('Data/Crop_NPK.csv')

        crop_data = df[df['Crop'] == crop_name]

        if crop_data.empty:

            return render_template(
                'error.html',
                message="Crop not found in dataset."
            )

        N_desired = crop_data['N'].iloc[0]
        P_desired = crop_data['P'].iloc[0]
        K_desired = crop_data['K'].iloc[0]

        n = N_desired - N_filled
        p = P_desired - P_filled
        k = K_desired - K_filled

        key1 = "NHigh" if n < 0 else ("Nlow" if n > 0 else "NNo")
        key2 = "PHigh" if p < 0 else ("Plow" if p > 0 else "PNo")
        key3 = "KHigh" if k < 0 else ("Klow" if k > 0 else "KNo")

        response1 = Markup(str(fertilizer_dict[key1]))
        response2 = Markup(str(fertilizer_dict[key2]))
        response3 = Markup(str(fertilizer_dict[key3]))

        return render_template(
            'Fertilizer-Result.html',
            recommendation1=response1,
            recommendation2=response2,
            recommendation3=response3,
            diff_n=abs(n),
            diff_p=abs(p),
            diff_k=abs(k)
        )

    except Exception as e:

        print("Fertilizer Error:", e)

        return render_template(
            'error.html',
            message="Fertilizer recommendation failed."
        )

# ─────────────────────────────────────────────────────────────
# DISEASE / PEST DETECTION
# ─────────────────────────────────────────────────────────────

@app.route("/predict", methods=['GET', 'POST'])
def predict():

    if request.method == 'POST':

        try:

            if 'image' not in request.files:

                return render_template(
                    'error.html',
                    message="No image uploaded."
                )

            file = request.files['image']

            if file.filename == '':

                return render_template(
                    'error.html',
                    message="No file selected."
                )

            if not allowed_file(file.filename):

                return render_template(
                    'unaptfile.html'
                )

            filename = secure_filename(file.filename)

            file_path = os.path.join(
                app.config['UPLOAD_FOLDER'],
                filename
            )

            file.save(file_path)

            pred = pred_pest(file_path)

            if pred == 'x':

                return render_template('unaptfile.html')

            pest_identified = PEST_LABELS.get(
                pred[0],
                'unknown'
            )

            info = DISEASE_INFO.get(
                pest_identified,
                {}
            )

            return render_template(
                'disease-result.html',
                pest=pest_identified,
                info=info,
                image_path=file_path
            )

        except Exception as e:

            print("Disease Detection Error:", e)

            return render_template(
                'error.html',
                message="Disease detection failed."
            )

# ─────────────────────────────────────────────────────────────
# AI CHATBOT
# ─────────────────────────────────────────────────────────────

@app.route('/chat', methods=['POST'])
def chat():

    try:

        data = request.get_json()

        user_message = data.get('message', '')

        lang = data.get('lang', 'en')

        if not user_message:

            return jsonify({
                'reply': 'Please enter a message.'
            })

        system_prompt = (
            "You are KrishiAI, an expert agricultural assistant helping Indian farmers. "
            "Answer only agriculture-related questions including crops, fertilizers, "
            "soil, pests, irrigation, weather, and farming techniques. "
            "Keep answers practical and concise."
        )

        if lang == 'hi':

            system_prompt += " Respond in Hindi."

        else:

            system_prompt += " Respond in English."

        full_prompt = (
            system_prompt +
            "\n\nFarmer Question: " +
            user_message
        )

        response = gemini_model.generate_content(full_prompt)

        reply = response.text

        history = session.get('chat_history', [])

        history.append({
            'user': user_message,
            'bot': reply,
            'lang': lang,
            'time': datetime.now().strftime(
                '%d %b %Y, %I:%M %p'
            )
        })

        # Keep only last 20 chats
        session['chat_history'] = history[-20:]

        session.modified = True

        return jsonify({
            'reply': reply
        })

    except Exception as e:

        print("Chatbot Error:", e)

        return jsonify({
            'reply': 'AI service unavailable.'
        })

# ─────────────────────────────────────────────────────────────
# CLEAR CHAT HISTORY
# ─────────────────────────────────────────────────────────────

@app.route('/clear-history', methods=['POST'])
def clear_history():

    session.pop('chat_history', None)

    return jsonify({
        'status': 'cleared'
    })

# ─────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────

if __name__ == '__main__':

    app.run(host='0.0.0.0', port=5000, debug=True)