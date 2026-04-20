from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from scipy import stats
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
import json
import traceback

app = Flask(__name__)
CORS(app)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "ML Analysis Engine"})

@app.route("/analyze/summary", methods=["POST"])
def data_summary():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        summary = {
            "totalRows": len(df),
            "totalColumns": len(df.columns),
            "columns": list(df.columns),
            "dtypes": {col: str(df[col].dtype) for col in df.columns},
            "missingValues": df.isnull().sum().to_dict(),
            "totalMissing": int(df.isnull().sum().sum()),
            "duplicateRows": int(df.duplicated().sum()),
        }
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if numeric_cols:
            stats_dict = {}
            for col in numeric_cols:
                stats_dict[col] = {
                    "mean": round(float(df[col].mean()), 4),
                    "median": round(float(df[col].median()), 4),
                    "std": round(float(df[col].std()), 4),
                    "min": round(float(df[col].min()), 4),
                    "max": round(float(df[col].max()), 4),
                    "q1": round(float(df[col].quantile(0.25)), 4),
                    "q3": round(float(df[col].quantile(0.75)), 4),
                }
            summary["statistics"] = stats_dict
        return jsonify({"success": True, "summary": summary})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/insights", methods=["POST"])
def ai_insights():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        insights = []
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()

        if numeric_cols:
            for col in numeric_cols:
                skewness = df[col].skew()
                if abs(skewness) > 1:
                    direction = "right" if skewness > 0 else "left"
                    insights.append({
                        "type": "distribution",
                        "severity": "info",
                        "message": f"'{col}' is heavily skewed to the {direction} (skewness: {skewness:.2f}). Consider log transformation.",
                    })
                cv = (df[col].std() / df[col].mean() * 100) if df[col].mean() != 0 else 0
                if cv > 100:
                    insights.append({
                        "type": "variability",
                        "severity": "warning",
                        "message": f"'{col}' has very high variability (CV: {cv:.1f}%). Data may contain outliers or mixed populations.",
                    })

            if len(numeric_cols) >= 2:
                corr_matrix = df[numeric_cols].corr()
                for i in range(len(numeric_cols)):
                    for j in range(i + 1, len(numeric_cols)):
                        corr_val = corr_matrix.iloc[i, j]
                        if abs(corr_val) > 0.8:
                            insights.append({
                                "type": "correlation",
                                "severity": "important",
                                "message": f"Strong {'positive' if corr_val > 0 else 'negative'} correlation ({corr_val:.2f}) between '{numeric_cols[i]}' and '{numeric_cols[j]}'.",
                            })

        missing_pct = (df.isnull().sum() / len(df) * 100)
        high_missing = missing_pct[missing_pct > 20]
        for col, pct in high_missing.items():
            insights.append({
                "type": "data_quality",
                "severity": "warning",
                "message": f"'{col}' has {pct:.1f}% missing values. Consider imputation or removal.",
            })

        if df.duplicated().sum() > 0:
            dup_pct = df.duplicated().sum() / len(df) * 100
            insights.append({
                "type": "data_quality",
                "severity": "warning",
                "message": f"Dataset contains {df.duplicated().sum()} duplicate rows ({dup_pct:.1f}%).",
            })

        return jsonify({"success": True, "insights": insights})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/cleaning", methods=["POST"])
def cleaning_suggestions():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        suggestions = []

        for col in df.columns:
            missing = df[col].isnull().sum()
            if missing > 0:
                pct = missing / len(df) * 100
                if pct > 50:
                    suggestions.append({"column": col, "issue": "high_missing", "action": f"Drop column (>{pct:.0f}% missing)", "priority": "high"})
                elif df[col].dtype in ["float64", "int64"]:
                    suggestions.append({"column": col, "issue": "missing_numeric", "action": f"Fill with median ({df[col].median():.2f})", "priority": "medium"})
                else:
                    suggestions.append({"column": col, "issue": "missing_categorical", "action": f"Fill with mode ('{df[col].mode().iloc[0] if not df[col].mode().empty else 'N/A'}')", "priority": "medium"})

        if df.duplicated().sum() > 0:
            suggestions.append({"column": "ALL", "issue": "duplicates", "action": f"Remove {df.duplicated().sum()} duplicate rows", "priority": "high"})

        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            q1 = df[col].quantile(0.25)
            q3 = df[col].quantile(0.75)
            iqr = q3 - q1
            outliers = ((df[col] < q1 - 1.5 * iqr) | (df[col] > q3 + 1.5 * iqr)).sum()
            if outliers > 0:
                suggestions.append({"column": col, "issue": "outliers", "action": f"Review {outliers} outlier(s) using IQR method", "priority": "medium"})

        return jsonify({"success": True, "suggestions": suggestions})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/correlation", methods=["POST"])
def correlation_analysis():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if len(numeric_cols) < 2:
            return jsonify({"success": False, "error": "Need at least 2 numeric columns"})
        corr_matrix = df[numeric_cols].corr().round(4)
        heatmap_data = []
        for i, row_col in enumerate(numeric_cols):
            for j, col_col in enumerate(numeric_cols):
                heatmap_data.append({"x": col_col, "y": row_col, "value": corr_matrix.iloc[i, j]})
        return jsonify({"success": True, "columns": numeric_cols, "matrix": corr_matrix.to_dict(), "heatmapData": heatmap_data})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/outliers", methods=["POST"])
def detect_outliers():
    try:
        data = request.json.get("data", [])
        method = request.json.get("method", "iqr")
        df = pd.DataFrame(data)
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        results = {}
        for col in numeric_cols:
            if method == "zscore":
                z_scores = np.abs(stats.zscore(df[col].dropna()))
                outlier_mask = z_scores > 3
                outlier_indices = df[col].dropna().index[outlier_mask].tolist()
            else:
                q1 = df[col].quantile(0.25)
                q3 = df[col].quantile(0.75)
                iqr = q3 - q1
                outlier_mask = (df[col] < q1 - 1.5 * iqr) | (df[col] > q3 + 1.5 * iqr)
                outlier_indices = df.index[outlier_mask].tolist()
            results[col] = {
                "count": len(outlier_indices),
                "indices": outlier_indices[:50],
                "values": df[col].iloc[outlier_indices[:50]].tolist() if outlier_indices else [],
            }
        return jsonify({"success": True, "method": method, "outliers": results})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/predict", methods=["POST"])
def predictive_analysis():
    try:
        data = request.json.get("data", [])
        target = request.json.get("target")
        df = pd.DataFrame(data)
        if target not in df.columns:
            return jsonify({"success": False, "error": f"Target column '{target}' not found"})
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if target not in numeric_cols:
            return jsonify({"success": False, "error": "Target must be numeric"})
        features = [c for c in numeric_cols if c != target]
        if not features:
            return jsonify({"success": False, "error": "No feature columns available"})
        df_clean = df[features + [target]].dropna()
        if len(df_clean) < 10:
            return jsonify({"success": False, "error": "Need at least 10 clean rows"})
        X = df_clean[features].values
        y = df_clean[target].values
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        model = LinearRegression()
        model.fit(X_train, y_train)
        train_score = round(model.score(X_train, y_train), 4)
        test_score = round(model.score(X_test, y_test), 4)
        predictions = model.predict(X_test).tolist()
        feature_importance = {features[i]: round(abs(float(model.coef_[i])), 4) for i in range(len(features))}
        return jsonify({
            "success": True,
            "model": "Linear Regression",
            "trainScore": train_score,
            "testScore": test_score,
            "predictions": predictions[:20],
            "actual": y_test.tolist()[:20],
            "featureImportance": feature_importance,
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/visualize", methods=["POST"])
def auto_visualize():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        charts = []
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        cat_cols = df.select_dtypes(include=["object"]).columns.tolist()

        for col in numeric_cols[:4]:
            hist_data = pd.cut(df[col].dropna(), bins=10).value_counts().sort_index()
            charts.append({
                "type": "bar",
                "title": f"Distribution of {col}",
                "data": [{"name": str(k), "value": int(v)} for k, v in hist_data.items()],
                "xKey": "name",
                "yKey": "value",
            })

        if len(numeric_cols) >= 2:
            charts.append({
                "type": "line",
                "title": f"Trend: {numeric_cols[0]} vs {numeric_cols[1]}",
                "data": [{"x": float(row[numeric_cols[0]]), "y": float(row[numeric_cols[1]])} for _, row in df[numeric_cols[:2]].dropna().head(100).iterrows()],
                "xKey": "x",
                "yKey": "y",
            })

        for col in cat_cols[:2]:
            value_counts = df[col].value_counts().head(8)
            charts.append({
                "type": "pie",
                "title": f"Distribution of {col}",
                "data": [{"name": str(k), "value": int(v)} for k, v in value_counts.items()],
            })

        return jsonify({"success": True, "charts": charts})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/recommendations", methods=["POST"])
def recommendations():
    try:
        data = request.json.get("data", [])
        df = pd.DataFrame(data)
        recs = []
        missing_total = df.isnull().sum().sum()
        if missing_total > 0:
            recs.append({"category": "Data Quality", "priority": "high", "recommendation": f"Address {missing_total} missing values before analysis for more accurate results.", "impact": "Improves model accuracy by 10-30%"})
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if len(numeric_cols) >= 3:
            recs.append({"category": "Analysis", "priority": "medium", "recommendation": "Run correlation analysis to identify redundant features and reduce dimensionality.", "impact": "Simplifies models and reduces overfitting"})
        if len(df) > 1000:
            recs.append({"category": "Performance", "priority": "low", "recommendation": "Consider sampling for exploratory analysis, then use full dataset for final models.", "impact": "Reduces processing time by 50-80%"})
        if len(numeric_cols) >= 2:
            recs.append({"category": "Modeling", "priority": "medium", "recommendation": "Try predictive modeling to forecast trends in your numeric variables.", "impact": "Enables data-driven decision making"})
        return jsonify({"success": True, "recommendations": recs})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/analyze/query", methods=["POST"])
def custom_query():
    try:
        data = request.json.get("data", [])
        query_str = request.json.get("query", "")
        df = pd.DataFrame(data)
        if not query_str.strip():
            return jsonify({"success": False, "error": "Empty query"})
        result_df = df.query(query_str)
        return jsonify({
            "success": True,
            "query": query_str,
            "resultCount": len(result_df),
            "totalCount": len(df),
            "data": result_df.head(100).to_dict(orient="records"),
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

if __name__ == "__main__":
    app.run(port=5001, debug=True)
