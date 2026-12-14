# 🌱 AgroSense – Soil pH Based Crop Recommendation System

AgroSense is a machine learning-based web application that predicts suitable crop classes based on soil pH values. It uses a Random Forest Classifier to analyze soil pH and provide the top 3 model-ranked crop recommendations.

The application combines a React frontend with a Flask backend to provide real-time predictions.

## 🚀 Features

- Enter soil pH using an interactive slider or numeric input.
- Classify soil as acidic, neutral, or alkaline.
- Predict crop classes using a trained Random Forest model.
- Display the top 3 crop recommendations with model scores.
- Interactive soil pH visualization.
- Input validation and API error handling.
- Nature-inspired user interface.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- JavaScript

**Backend**
- Python
- Flask
- Flask-CORS

**Machine Learning**
- Scikit-learn
- Random Forest Classifier
- Pandas
- NumPy
- Joblib

## 🧠 Machine Learning Model

- **Algorithm:** Random Forest Classifier
- **Number of estimators:** 200
- **Input feature:** Soil pH
- **Target:** Crop label
- **Dataset:** 2,200 records across 22 crop classes
- **Train-test split:** 80:20

### Model Evaluation

| Metric | Result |
|---|---:|
| Accuracy | 11.36% |
| Macro F1-score | 11.57% |
| DummyClassifier baseline accuracy | 4.55% |

**Note:** The model uses only soil pH to predict among 22 crop classes. Soil pH alone is insufficient for reliable crop selection, which explains the limited model performance. The displayed scores represent model class rankings, not probabilities of successful cultivation.

## 📁 Project Structure

```text
AgroSense/
│
├── backend/
│   ├── app.py
│   ├── predict.py
│   ├── train_model.py
│   ├── requirements.txt
│   ├── dataset/
│   │   └── crop_data.csv
│   └── models/
│       ├── crop_model.pkl
│       ├── class_names.json
│       ├── model_metadata.json
│       └── evaluation_metrics.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/OmLCA/AgroSense.git
cd AgroSense
```

### 2. Set up the Flask backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask server:

```bash
python app.py
```

Backend runs at:

`http://127.0.0.1:5000`

### 3. Set up the React frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

Keep both the Flask backend and React frontend running while using the application.

## 🔗 API Endpoints

### Health Check

`GET /api/health`

Checks whether the Flask API and trained ML model are loaded successfully.

### Crop Prediction

`POST /api/predict`

Request:

```json
{
  "ph": 6.5
}
```

Returns the predicted crop class and top 3 model-ranked recommendations.

## ⚠️ Limitations

AgroSense currently uses only soil pH as its machine learning input. Actual crop suitability also depends on several other factors, including:

- Nitrogen, phosphorus and potassium (NPK) levels
- Temperature
- Rainfall
- Humidity
- Soil type

Therefore, AgroSense is an educational machine learning prototype and should not be used as a standalone agricultural decision-making tool.

## 👨‍💻 Author

**Omkar Sharma**

GitHub: [OmLCA](https://github.com/OmLCA)

---

*AgroSense – Making soil analysis more accessible through machine learning.*
