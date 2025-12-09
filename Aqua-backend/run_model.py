import json
import os
import pandas as pd
import numpy as np
import joblib
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

# === Paths ===
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")

# Load your real DWLR CSV
DWLR_CSV = os.path.join(BASE_DIR, "dwlr_data.csv")

def load(name):
    return joblib.load(os.path.join(MODELS_DIR, name))


# === Load trained ML models ===
xgb_recharge = load("xgb_recharge_estimator.pkl")
rf_water_budget = load("rf_water_budget.pkl")
logistic_risk = load("logistic_risk_index.pkl")
risk_scaler = load("risk_scaler.pkl")
if_anomaly = load("if_anomaly_detector.pkl")
lstm_scaler = load("lstm_scaler.pkl")


# === NEW: CLEAN + PREPARE DWLR data ===
def prepare_dwlr():
    if not os.path.exists(DWLR_CSV):
        raise Exception("dwlr_data.csv missing in backend folder")

    df = pd.read_csv(DWLR_CSV)

    # Fix column names
    df.columns = df.columns.str.strip()

    # Convert Timestamp → datetime
    df["TIMESTAMP"] = pd.to_datetime(df["TIMESTAMP"], dayfirst=True, errors="coerce")

    # Sort properly
    df = df.sort_values("TIMESTAMP")

    # Rename for model compatibility
    df = df.rename(
        columns={
            "WATER LEVEL": "Water_Level",
            "BATTERY LEVE": "Battery",
            "LATITUDE": "Lat",
            "LONGITUDE": "Lon",
        }
    )

    # Add Prev Level (lag)
    df["Prev_Level"] = df["Water_Level"].shift(1).fillna(df["Water_Level"])

    # Add realistic placeholder values for missing fields
    df["Rainfall_30days"] = 120  # mm
    df["PET_30days"] = 85
    df["Avg_Temp_C"] = 29
    df["Elevation"] = 50
    df["Rainfall_mm"] = 15
    df["Rainfall_7day"] = 40
    df["PET_mm"] = 80
    df["Target_Recharge"] = 50

    # Categorical placeholders
    df["Soil_Type_Clay"] = 1
    df["Soil_Type_Loam"] = 0
    df["Soil_Type_Sand"] = 0
    df["LULC_Agri"] = 1
    df["LULC_Forest"] = 0
    df["LULC_Urban"] = 0

    return df


# === Build model features ===
def build_features(df):
    # Add rate of change column
    df["Level_Change_Rate"] = df["Water_Level"] - df["Prev_Level"]

    # 13-feature input
    X_13 = df[
        [
            "Water_Level",
            "Rainfall_30days",
            "PET_30days",
            "Avg_Temp_C",
            "Elevation",
            "Lat",
            "Lon",
            "Soil_Type_Clay",
            "Soil_Type_Loam",
            "Soil_Type_Sand",
            "LULC_Agri",
            "LULC_Forest",
            "LULC_Urban",
        ]
    ].values

    # Risk index input
    X_risk = df[
        ["Water_Level", "Rainfall_30days", "PET_30days", "Target_Recharge"]
    ].values

    # Anomaly detection input
    X_anom = df[["Water_Level", "Level_Change_Rate", "Rainfall_mm"]].values

    # LSTM input
    X_lstm_input = df[
        ["Water_Level", "Rainfall_7day", "PET_mm", "Avg_Temp_C", "Prev_Level"]
    ].values

    X_lstm_scaled = lstm_scaler.transform(X_lstm_input)

    return X_13, X_risk, X_anom, X_lstm_scaled


# === Run All Models ===
def run_all():
    df = prepare_dwlr()
    X_13, X_risk, X_anom, X_lstm_scaled = build_features(df)

    return {
        "dates": df["TIMESTAMP"].astype(str).tolist(),
        "water_levels": df["Water_Level"].tolist(),
        "lat": df["Lat"].tolist(),
        "lon": df["Lon"].tolist(),
        "recharge": xgb_recharge.predict(X_13).tolist(),
        "water_budget": rf_water_budget.predict(X_13).tolist(),
        "risk_raw": logistic_risk.predict_proba(X_risk)[:, 1].tolist(),
        "anomaly": if_anomaly.predict(X_anom).tolist(),
    }


# === Main output: CLEAN JSON ONLY ===
if __name__ == "__main__":
    try:
        result = run_all()
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
