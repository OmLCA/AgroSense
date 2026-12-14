"""
AgroSense - Soil pH Based Crop Recommendation System
Training script for the Random Forest Classifier using ONLY soil pH as input.

Note:
    Model scores and predictions reflect patterns in the dataset for soil pH only.
    They are model-ranked predictions, not guaranteed farming outcomes or calibrated
    crop success probabilities.
"""

from datetime import datetime, timezone
import json
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")  # Use non-interactive backend so charts save cleanly in scripts
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split


# Resolve paths relative to this script so it works from any working directory
BACKEND_DIR = Path(__file__).resolve().parent
DATASET_PATH = BACKEND_DIR / "dataset" / "crop_data.csv"
MODELS_DIR = BACKEND_DIR / "models"

MODEL_PATH = MODELS_DIR / "crop_model.pkl"
METADATA_PATH = MODELS_DIR / "model_metadata.json"
METRICS_PATH = MODELS_DIR / "evaluation_metrics.json"
CLASS_NAMES_PATH = MODELS_DIR / "class_names.json"

CONFUSION_MATRIX_IMG = MODELS_DIR / "confusion_matrix.png"
CROP_DIST_IMG = MODELS_DIR / "crop_distribution.png"
EVAL_SUMMARY_IMG = MODELS_DIR / "model_evaluation_summary.png"


def load_and_clean_dataset(csv_path: Path):
    """
    Load the dataset and keep ONLY the 'ph' feature and 'label' target.
    Removes missing or invalid records (pH outside 0-14 or empty labels) and
    returns both the cleaned DataFrame and a summary of any removed rows.
    """
    raw_df = pd.read_csv(csv_path)
    total_raw_rows = len(raw_df)

    # Keep only soil pH and crop label; ignore N, P, K, temperature, humidity, rainfall
    df = raw_df[["ph", "label"]].copy()

    # Convert pH to numeric (non-numeric strings become NaN)
    df["ph"] = pd.to_numeric(df["ph"], errors="coerce")

    # Clean label strings
    df["label"] = df["label"].astype("string").str.strip()

    missing_ph_mask = df["ph"].isna()
    missing_label_mask = df["label"].isna() | (df["label"] == "")
    invalid_ph_mask = (~missing_ph_mask) & ((df["ph"] < 0) | (df["ph"] > 14))

    remove_mask = missing_ph_mask | missing_label_mask | invalid_ph_mask
    cleaned_df = df.loc[~remove_mask].reset_index(drop=True)

    preprocessing_log = {
        "raw_row_count": int(total_raw_rows),
        "cleaned_row_count": int(len(cleaned_df)),
        "removed_total": int(remove_mask.sum()),
        "removed_missing_ph": int(missing_ph_mask.sum()),
        "removed_missing_label": int(missing_label_mask.sum()),
        "removed_invalid_ph_outside_0_14": int(invalid_ph_mask.sum()),
    }
    return cleaned_df, preprocessing_log


def evaluate_classifier(name: str, model, X_test, y_test, class_names):
    """Compute standard classification metrics for a fitted classifier."""
    y_pred = model.predict(X_test)

    accuracy = float(accuracy_score(y_test, y_pred))
    macro_precision = float(
        precision_score(y_test, y_pred, average="macro", zero_division=0)
    )
    macro_recall = float(
        recall_score(y_test, y_pred, average="macro", zero_division=0)
    )
    macro_f1 = float(f1_score(y_test, y_pred, average="macro", zero_division=0))

    report_text = classification_report(
        y_test, y_pred, labels=class_names, zero_division=0
    )
    report_dict = classification_report(
        y_test, y_pred, labels=class_names, output_dict=True, zero_division=0
    )
    cm = confusion_matrix(y_test, y_pred, labels=class_names)

    metrics = {
        "model_name": name,
        "accuracy": round(accuracy, 4),
        "macro_precision": round(macro_precision, 4),
        "macro_recall": round(macro_recall, 4),
        "macro_f1": round(macro_f1, 4),
        "classification_report": report_dict,
        "confusion_matrix": cm.tolist(),
    }
    return metrics, report_text, cm


def save_crop_distribution_chart(df: pd.DataFrame, output_path: Path):
    """Generate and save a bar chart showing sample counts per crop class."""
    counts = df["label"].value_counts().sort_index()

    fig, ax = plt.subplots(figsize=(12, 6))
    bars = ax.bar(counts.index, counts.values, color="#5B8C51", edgecolor="#234D35")
    ax.set_title(
        "AgroSense Dataset: Sample Count per Crop Class",
        fontsize=14,
        fontweight="bold",
        color="#234D35",
        pad=14,
    )
    ax.set_xlabel("Crop Class", fontsize=11, color="#26352B")
    ax.set_ylabel("Number of Samples", fontsize=11, color="#26352B")
    ax.set_ylim(0, max(counts.values) * 1.15)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    plt.xticks(rotation=45, ha="right", fontsize=9)

    for bar in bars:
        height = bar.get_height()
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            height + 1.5,
            f"{int(height)}",
            ha="center",
            va="bottom",
            fontsize=8,
            color="#26352B",
        )

    fig.tight_layout()
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def save_confusion_matrix_chart(cm: np.ndarray, class_names, output_path: Path):
    """Generate and save a visual confusion matrix heatmap for the test split."""
    fig, ax = plt.subplots(figsize=(12, 10))
    im = ax.imshow(cm, interpolation="nearest", cmap="YlGn")
    cbar = fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    cbar.set_label("Test Sample Count", rotation=270, labelpad=15)

    ax.set_title(
        "Random Forest Confusion Matrix (pH-Only Test Set)",
        fontsize=14,
        fontweight="bold",
        color="#234D35",
        pad=14,
    )
    ax.set_xlabel("Predicted Crop Label", fontsize=11, color="#26352B")
    ax.set_ylabel("True Crop Label", fontsize=11, color="#26352B")

    ticks = np.arange(len(class_names))
    ax.set_xticks(ticks)
    ax.set_yticks(ticks)
    ax.set_xticklabels(class_names, rotation=45, ha="right", fontsize=8)
    ax.set_yticklabels(class_names, fontsize=8)

    # Annotate each cell with its integer count
    threshold = cm.max() / 2.0 if cm.max() > 0 else 0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            value = cm[i, j]
            text_color = "white" if value > threshold else "#26352B"
            ax.text(j, i, str(value), ha="center", va="center", color=text_color, fontsize=7)

    fig.tight_layout()
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def save_evaluation_summary_chart(rf_metrics: dict, dummy_metrics: dict, output_path: Path):
    """Generate and save a side-by-side metric comparison chart (Random Forest vs Dummy)."""
    metric_keys = ["accuracy", "macro_precision", "macro_recall", "macro_f1"]
    metric_labels = ["Accuracy", "Macro Precision", "Macro Recall", "Macro F1-Score"]

    rf_scores = [rf_metrics[k] * 100 for k in metric_keys]
    dummy_scores = [dummy_metrics[k] * 100 for k in metric_keys]

    x = np.arange(len(metric_labels))
    width = 0.35

    fig, ax = plt.subplots(figsize=(9, 5.5))
    rf_bars = ax.bar(
        x - width / 2,
        rf_scores,
        width,
        label="RandomForestClassifier (pH-only)",
        color="#234D35",
    )
    dummy_bars = ax.bar(
        x + width / 2,
        dummy_scores,
        width,
        label="DummyClassifier (most_frequent)",
        color="#A8B99A",
    )

    ax.set_title(
        "Model Evaluation Summary: Random Forest vs Baseline",
        fontsize=13,
        fontweight="bold",
        color="#234D35",
        pad=14,
    )
    ax.set_ylabel("Score (%)", fontsize=11, color="#26352B")
    ax.set_xticks(x)
    ax.set_xticklabels(metric_labels, fontsize=10)
    ax.set_ylim(0, max(max(rf_scores), max(dummy_scores), 10) * 1.25)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    ax.legend(frameon=True)

    for bars in (rf_bars, dummy_bars):
        for bar in bars:
            val = bar.get_height()
            ax.text(
                bar.get_x() + bar.get_width() / 2,
                val + 0.5,
                f"{val:.2f}%",
                ha="center",
                va="bottom",
                fontsize=9,
                color="#26352B",
            )

    fig.tight_layout()
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def main():
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Load & preprocess dataset (soil pH only)
    print(f"Loading dataset from: {DATASET_PATH}")
    df, preprocessing_log = load_and_clean_dataset(DATASET_PATH)

    print("\n--- Preprocessing Summary ---")
    for key, val in preprocessing_log.items():
        print(f"  {key}: {val}")

    X = df[["ph"]]
    y = df["label"]
    class_names = sorted(y.unique().tolist())

    # 2. Stratified 80:20 train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        stratify=y,
        random_state=42,
    )
    print(f"\nTrain samples: {len(X_train)} | Test samples: {len(X_test)}")

    # 3. Train RandomForestClassifier (using ONLY soil pH)
    rf_model = RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced",
    )
    rf_model.fit(X_train, y_train)

    # 4. Train DummyClassifier baseline on the exact same split
    dummy_model = DummyClassifier(strategy="most_frequent", random_state=42)
    dummy_model.fit(X_train, y_train)

    # 5. Evaluate both models
    rf_metrics, rf_report_text, rf_cm = evaluate_classifier(
        "RandomForestClassifier", rf_model, X_test, y_test, class_names
    )
    dummy_metrics, _, _ = evaluate_classifier(
        "DummyClassifier (most_frequent)", dummy_model, X_test, y_test, class_names
    )

    print("\n=== RandomForestClassifier Evaluation (80:20 Stratified Test Split) ===")
    print(f"Accuracy       : {rf_metrics['accuracy']:.4f} ({rf_metrics['accuracy'] * 100:.2f}%)")
    print(f"Macro Precision: {rf_metrics['macro_precision']:.4f} ({rf_metrics['macro_precision'] * 100:.2f}%)")
    print(f"Macro Recall   : {rf_metrics['macro_recall']:.4f} ({rf_metrics['macro_recall'] * 100:.2f}%)")
    print(f"Macro F1-Score : {rf_metrics['macro_f1']:.4f} ({rf_metrics['macro_f1'] * 100:.2f}%)")

    print("\n=== DummyClassifier Baseline Evaluation (same split) ===")
    print(f"Accuracy       : {dummy_metrics['accuracy']:.4f} ({dummy_metrics['accuracy'] * 100:.2f}%)")
    print(f"Macro Precision: {dummy_metrics['macro_precision']:.4f} ({dummy_metrics['macro_precision'] * 100:.2f}%)")
    print(f"Macro Recall   : {dummy_metrics['macro_recall']:.4f} ({dummy_metrics['macro_recall'] * 100:.2f}%)")
    print(f"Macro F1-Score : {dummy_metrics['macro_f1']:.4f} ({dummy_metrics['macro_f1'] * 100:.2f}%)")

    print("\n=== RandomForest Classification Report ===")
    print(rf_report_text)

    # 6. Save trained model with Joblib compression (lossless, reduces size for GitHub)
    joblib.dump(rf_model, MODEL_PATH, compress=3)
    model_size_bytes = MODEL_PATH.stat().st_size

    with open(CLASS_NAMES_PATH, "w", encoding="utf-8") as f:
        json.dump(class_names, f, indent=2)

    metadata = {
        "project": "AgroSense - Soil pH Based Crop Recommendation System",
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "algorithm": "RandomForestClassifier",
        "hyperparameters": {
            "n_estimators": 200,
            "random_state": 42,
            "class_weight": "balanced",
        },
        "serialization": {
            "library": "joblib",
            "compress": 3,
            "file_size_bytes": int(model_size_bytes),
            "file_size_mb": round(model_size_bytes / (1024 * 1024), 2),
        },
        "input_features": ["ph"],
        "target_column": "label",
        "train_test_split": {
            "test_size": 0.20,
            "stratified": True,
            "random_state": 42,
            "train_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
        },
        "preprocessing": preprocessing_log,
        "num_classes": len(class_names),
        "class_names": class_names,
        "model_note": (
            "Predictions use soil pH only. Class scores are model-ranked predictions "
            "from RandomForestClassifier.predict_proba(), not guaranteed suitable crops "
            "or calibrated farming success probabilities."
        ),
    }
    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    evaluation_payload = {
        "random_forest": rf_metrics,
        "dummy_baseline": dummy_metrics,
        "class_names": class_names,
    }
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(evaluation_payload, f, indent=2)

    # 7. Generate and save visualizations
    save_crop_distribution_chart(df, CROP_DIST_IMG)
    save_confusion_matrix_chart(rf_cm, class_names, CONFUSION_MATRIX_IMG)
    save_evaluation_summary_chart(rf_metrics, dummy_metrics, EVAL_SUMMARY_IMG)

    print("Saved artifacts:")
    print(f"  - Model        : {MODEL_PATH} ({model_size_bytes / (1024 * 1024):.2f} MB)")
    print(f"  - Metadata     : {METADATA_PATH}")
    print(f"  - Class names  : {CLASS_NAMES_PATH}")
    print(f"  - Metrics      : {METRICS_PATH}")
    print(f"  - Distribution : {CROP_DIST_IMG}")
    print(f"  - Confusion Mx : {CONFUSION_MATRIX_IMG}")
    print(f"  - Eval Summary : {EVAL_SUMMARY_IMG}")


if __name__ == "__main__":
    main()
