import joblib, os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")

def inspect_model(filename):
    path = os.path.join(MODELS_DIR, filename)
    print("\n==============================")
    print("FILE:", filename)

    try:
        obj = joblib.load(path)
        print("TYPE:", type(obj))

        # If dict, show keys
        if isinstance(obj, dict):
            print("DICT KEYS:", list(obj.keys()))

        # else show top attributes
        attrs = [a for a in dir(obj) if not a.startswith("_")]
        print("ATTRIBUTES:", attrs[:40])  # first 40 attrs for clarity

    except Exception as e:
        print("ERROR loading:", e)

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
    inspect_model(f)
