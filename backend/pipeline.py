"""
GeoPulse automated analytics pipeline.
Reusable processing and monitoring functions.
"""

from pathlib import Path
import json
import pandas as pd
from datetime import datetime, timezone

BASE_DIR = Path(__file__).resolve().parent.parent
PROCESSED_DIR = BASE_DIR / "data" / "processed"
SYNTHETIC_DIR = BASE_DIR / "data" / "synthetic"
STATUS_FILE = PROCESSED_DIR / "pipeline_status.json"


def get_pipeline_config():
    """Return the datasets required by the GeoPulse pipeline."""

    return {
        "required_processed": [
            "dynamic_store_catchments.csv",
            "hourly_mobility_analytics.csv",
            "retail_competitor_analysis.csv",
            "underserved_retail_zones.csv",
            "pulse_score_recommendations.csv",
        ],
        "required_synthetic": [
            "store_locations.csv",
            "competitor_locations.csv",
            "mobility_hotspots.csv",
        ],
    }


def validate_source_files():
    """Check whether all required pipeline input files exist."""

    config = get_pipeline_config()
    missing = []

    for filename in config["required_processed"]:
        if not (PROCESSED_DIR / filename).exists():
            missing.append(f"processed/{filename}")

    for filename in config["required_synthetic"]:
        if not (SYNTHETIC_DIR / filename).exists():
            missing.append(f"synthetic/{filename}")

    return {
        "passed": len(missing) == 0,
        "missing_files": missing,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }


if __name__ == "__main__":
    result = validate_source_files()
    print(json.dumps(result, indent=2))



def run_data_quality_checks():
    """Validate the core GeoPulse analytics datasets."""

    checks = {}

    datasets = {
        "hourly_mobility": {
            "file": "hourly_mobility_analytics.csv",
            "required": ["hour", "total_pings", "unique_devices"],
            "unique": ["hour"],
        },
        "underserved_zones": {
            "file": "underserved_retail_zones.csv",
            "required": [
                "h3_cell", "latitude", "longitude",
                "gps_ping_count", "white_space_score"
            ],
            "unique": ["h3_cell"],
        },
        "pulse_recommendations": {
            "file": "pulse_score_recommendations.csv",
            "required": [
                "h3_cell", "latitude", "longitude",
                "PulseScore", "recommendation_rank"
            ],
            "unique": ["h3_cell", "recommendation_rank"],
        },
    }

    for name, config in datasets.items():
        path = PROCESSED_DIR / config["file"]
        result = {"passed": True, "errors": [], "rows": 0}

        try:
            if not path.exists():
                raise FileNotFoundError(config["file"])

            df = pd.read_csv(path)
            result["rows"] = len(df)

            if df.empty:
                result["errors"].append("Dataset is empty")

            missing_columns = [
                col for col in config["required"]
                if col not in df.columns
            ]

            if missing_columns:
                result["errors"].append(
                    f"Missing required columns: {missing_columns}"
                )
            else:
                null_columns = [
                    col for col in config["required"]
                    if df[col].isna().any()
                ]

                if null_columns:
                    result["errors"].append(
                        f"Null values in required fields: {null_columns}"
                    )

                for col in config["unique"]:
                    if col in df.columns and df[col].duplicated().any():
                        result["errors"].append(
                            f"Duplicate values in {col}"
                        )

                for col in ["latitude", "longitude"]:
                    if col in df.columns:
                        values = pd.to_numeric(df[col], errors="coerce")

                        if values.isna().any():
                            result["errors"].append(
                                f"Invalid coordinates in {col}"
                            )
                        elif col == "latitude" and not values.between(-90, 90).all():
                            result["errors"].append("Latitude out of range")
                        elif col == "longitude" and not values.between(-180, 180).all():
                            result["errors"].append("Longitude out of range")

                if "PulseScore" in df.columns:
                    scores = pd.to_numeric(
                        df["PulseScore"], errors="coerce"
                    )

                    if scores.isna().any() or not scores.between(0, 100).all():
                        result["errors"].append(
                            "PulseScore must be numeric and between 0 and 100"
                        )

        except Exception as exc:
            result["errors"].append(str(exc))

        result["passed"] = len(result["errors"]) == 0
        checks[name] = result

    return {
        "passed": all(item["passed"] for item in checks.values()),
        "checks": checks,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }



def run_data_quality_checks():
    """Validate the core GeoPulse analytics datasets."""

    checks = {}

    datasets = {
        "hourly_mobility": {
            "file": "hourly_mobility_analytics.csv",
            "required": ["hour", "total_pings", "unique_devices"],
            "unique": ["hour"],
        },
        "underserved_zones": {
            "file": "underserved_retail_zones.csv",
            "required": [
                "h3_cell", "latitude", "longitude",
                "gps_ping_count", "white_space_score"
            ],
            "unique": ["h3_cell"],
        },
        "pulse_recommendations": {
            "file": "pulse_score_recommendations.csv",
            "required": [
                "h3_cell", "latitude", "longitude",
                "PulseScore", "recommendation_rank"
            ],
            "unique": ["h3_cell", "recommendation_rank"],
        },
    }

    for name, config in datasets.items():
        path = PROCESSED_DIR / config["file"]
        result = {"passed": True, "errors": [], "rows": 0}

        try:
            if not path.exists():
                raise FileNotFoundError(config["file"])

            df = pd.read_csv(path)
            result["rows"] = len(df)

            if df.empty:
                result["errors"].append("Dataset is empty")

            missing_columns = [
                col for col in config["required"]
                if col not in df.columns
            ]

            if missing_columns:
                result["errors"].append(
                    f"Missing required columns: {missing_columns}"
                )
            else:
                null_columns = [
                    col for col in config["required"]
                    if df[col].isna().any()
                ]

                if null_columns:
                    result["errors"].append(
                        f"Null values in required fields: {null_columns}"
                    )

                for col in config["unique"]:
                    if col in df.columns and df[col].duplicated().any():
                        result["errors"].append(
                            f"Duplicate values in {col}"
                        )

                for col in ["latitude", "longitude"]:
                    if col in df.columns:
                        values = pd.to_numeric(df[col], errors="coerce")

                        if values.isna().any():
                            result["errors"].append(
                                f"Invalid coordinates in {col}"
                            )
                        elif col == "latitude" and not values.between(-90, 90).all():
                            result["errors"].append("Latitude out of range")
                        elif col == "longitude" and not values.between(-180, 180).all():
                            result["errors"].append("Longitude out of range")

                if "PulseScore" in df.columns:
                    scores = pd.to_numeric(
                        df["PulseScore"], errors="coerce"
                    )

                    if scores.isna().any() or not scores.between(0, 100).all():
                        result["errors"].append(
                            "PulseScore must be numeric and between 0 and 100"
                        )

        except Exception as exc:
            result["errors"].append(str(exc))

        result["passed"] = len(result["errors"]) == 0
        checks[name] = result

    return {
        "passed": all(item["passed"] for item in checks.values()),
        "checks": checks,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }



def run_pipeline():
    """Execute GeoPulse validation workflow and record its status."""

    import time

    started_at = datetime.now(timezone.utc)
    start_time = time.time()

    source_result = validate_source_files()

    processing_result = None
    processing_error = None

    if source_result["passed"]:
        try:
            processing_result = process_hourly_mobility()
        except Exception as exc:
            processing_error = str(exc)

    quality_result = run_data_quality_checks()

    processing_passed = (
        processing_result is not None
        and processing_result.get("passed", False)
        and processing_error is None
    )

    success = (
        source_result["passed"]
        and quality_result["passed"]
        and processing_passed
    )

    status = {
        "pipeline_name": "GeoPulse Analytics Pipeline",
        "status": "SUCCESS" if success else "FAILED",
        "started_at": started_at.isoformat(),
        "completed_at": datetime.now(timezone.utc).isoformat(),
        "duration_seconds": round(time.time() - start_time, 3),
        "source_validation": source_result,
        "processing": {
            "passed": processing_passed,
            "hourly_mobility": processing_result,
            "error": processing_error
        },
        "data_quality": quality_result,
        "record_counts": {
            name: result["rows"]
            for name, result in quality_result["checks"].items()
        },
    }

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    with open(STATUS_FILE, "w", encoding="utf-8") as output:
        json.dump(status, output, indent=2)

    return status


def process_hourly_mobility():
    """Rebuild hourly mobility analytics from raw synthetic GPS records."""
    source_file = SYNTHETIC_DIR / "realistic_urban_mobility.csv"
    output_file = PROCESSED_DIR / "hourly_mobility_analytics.csv"

    if not source_file.exists():
        raise FileNotFoundError(f"Missing mobility source: {source_file}")

    df = pd.read_csv(source_file)

    required = {"DeviceID", "timestamp", "day_type"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Mobility source is missing columns: {sorted(missing)}")

    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df = df.dropna(subset=["timestamp", "DeviceID", "day_type"]).copy()
    df["hour"] = df["timestamp"].dt.hour
    df["date"] = df["timestamp"].dt.date

    hourly = df.groupby("hour").agg(
        total_pings=("DeviceID", "size"),
        unique_devices=("DeviceID", "nunique"),
        active_days=("date", "nunique")
    ).reset_index()

    hourly["avg_pings_per_day"] = (
        hourly["total_pings"] / hourly["active_days"].replace(0, pd.NA)
    ).fillna(0).round(2)

    def classify_period(hour):
        if 6 <= hour <= 11:
            return "Morning"
        if 12 <= hour <= 16:
            return "Afternoon"
        if 17 <= hour <= 20:
            return "Evening"
        return "Night"

    hourly["time_period"] = hourly["hour"].apply(classify_period)

    day_counts = (
        df.groupby(["hour", "day_type"])
        .size()
        .unstack(fill_value=0)
    )

    hourly["Weekday"] = hourly["hour"].map(day_counts["Weekday"]) if "Weekday" in day_counts else 0
    hourly["Weekend"] = hourly["hour"].map(day_counts["Weekend"]) if "Weekend" in day_counts else 0

    hourly["stronger_period"] = hourly.apply(
        lambda row: "Weekday" if row["Weekday"] >= row["Weekend"] else "Weekend",
        axis=1
    )

    columns = [
        "hour", "total_pings", "unique_devices", "active_days",
        "avg_pings_per_day", "time_period", "Weekday",
        "Weekend", "stronger_period"
    ]

    hourly = hourly[columns].sort_values("hour")
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    hourly.to_csv(output_file, index=False)

    return {
        "passed": True,
        "source_rows": len(df),
        "output_rows": len(hourly),
        "output_file": str(output_file)
    }

