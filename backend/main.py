
from pathlib import Path
from typing import Optional

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

# Project data directory
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "processed"

app = FastAPI(
    title="GeoPulse Retail Analytics API",
    description="API for GeoPulse store, mobility, and retail recommendation analytics.",
    version="1.0.0"
)

# Allow the React development frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_csv(filename: str):
    """Load a processed CSV and return JSON-safe records."""
    file_path = DATA_DIR / filename

    if not file_path.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Dataset not found: {filename}"
        )

    try:
        df = pd.read_csv(file_path)
        df = df.astype(object).where(pd.notna(df), None)
        return df.to_dict(orient="records")
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not read {filename}: {str(exc)}"
        )


@app.get("/")
def home():
    return {
        "message": "Welcome to the GeoPulse Retail Analytics API",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
def health():
    return {"status": "healthy", "service": "GeoPulse API"}


@app.get("/api/stores")
def get_stores(
    category: Optional[str] = None,
    limit: Optional[int] = Query(default=None, ge=1, le=1000)
):
    records = load_csv("dynamic_store_catchments.csv")

    if category:
        records = [
            row for row in records
            if str(row.get("Category", "")).lower() == category.lower()
        ]

    if limit:
        records = records[:limit]

    return {"count": len(records), "data": records}


@app.get("/api/mobility")
def get_mobility():
    records = load_csv("hourly_mobility_analytics.csv")
    return {"count": len(records), "data": records}


@app.get("/api/recommendations")
def get_recommendations(
    category: Optional[str] = None,
    level: Optional[str] = None,
    limit: Optional[int] = Query(default=None, ge=1, le=1000)
):
    records = load_csv("pulse_score_recommendations.csv")

    if category:
        records = [
            row for row in records
            if str(row.get("recommended_category", "")).lower() == category.lower()
        ]

    if level:
        records = [
            row for row in records
            if str(row.get("recommendation_level", "")).lower() == level.lower()
        ]

    if limit:
        records = records[:limit]

    return {"count": len(records), "data": records}


@app.get("/api/white-space")
def get_white_space(
    limit: Optional[int] = Query(default=None, ge=1, le=1000)
):
    records = load_csv("underserved_retail_zones.csv")

    if limit:
        records = records[:limit]

    return {"count": len(records), "data": records}


@app.get("/api/map-data")
def get_map_data():
    """Return geographic datasets for the GeoPulse React map."""
    stores = load_csv("dynamic_store_catchments.csv")
    white_space = load_csv("underserved_retail_zones.csv")
    recommendations = load_csv("pulse_score_recommendations.csv")

    return {
        "stores": {
            "count": len(stores),
            "data": [
                {
                    "store_id": row.get("StoreID"),
                    "name": row.get("StoreName"),
                    "category": row.get("Category"),
                    "latitude": row.get("latitude"),
                    "longitude": row.get("longitude")
                }
                for row in stores
            ]
        },
        "white_space": {
            "count": len(white_space),
            "data": white_space
        },
        "recommendations": {
            "count": len(recommendations),
            "data": recommendations
        }
    }
