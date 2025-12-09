import joblib, os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")

def show_info(file):
    m = joblib.load(os.path.join(MODELS_DIR, file))
    print("\n====", file, "====")
    if hasattr(m, "n_features_in_"):
        print("n_features_in_:", m.n_features_in_)
    if hasattr(m, "feature_names_in_"):
        print("feature_names_in_:", m.feature_names_in_)
    if hasattr(m, "categories_"):
        print("categories_:", m.categories_)

files = [
    "xgb_recharge_estimator.pkl",
    "rf_water_budget.pkl",
    "logistic_risk_index.pkl",
    "risk_scaler.pkl",
    "if_anomaly_detector.pkl",
    "lstm_scaler.pkl",
    "ohe_encoder.pkl",
]

for f in files:
    show_info(f)
