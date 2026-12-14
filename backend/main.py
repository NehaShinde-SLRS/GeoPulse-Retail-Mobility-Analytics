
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




@app.get("/api/competitors")
def get_competitors(category: Optional[str] = None):
    """Return competitor locations for live retail analytics."""
    competitors_path = BASE_DIR / "data" / "synthetic" / "competitor_locations.csv"

    if not competitors_path.exists():
        raise HTTPException(
            status_code=500,
            detail="Competitor dataset not found."
        )

    records = pd.read_csv(competitors_path).to_dict(orient="records")

    if category:
        records = [
            row for row in records
            if str(row.get("Category", "")).lower() == category.lower()
        ]

    return {
        "count": len(records),
        "data": records
    }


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


# Day 18: GeoJSON layers for MapLibre
from pyproj import Transformer
from shapely import wkt
from shapely.geometry import mapping
from shapely.ops import transform as shapely_transform


@app.get("/api/map-geojson")
def get_map_geojson():
    """Return real geographic layers in WGS84 GeoJSON format."""

    try:
        stores_df = pd.read_csv(DATA_DIR / "dynamic_store_catchments.csv")
        competitors_df = pd.read_csv(
            BASE_DIR / "data" / "synthetic" / "competitor_locations.csv"
        )
        mobility_df = pd.read_csv(
            DATA_DIR / "underserved_retail_zones.csv"
        )

        # Catchments are stored in UTM Zone 43N.
        transformer = Transformer.from_crs(
            "EPSG:32643", "EPSG:4326", always_xy=True
        )

        def feature(geometry, properties):
            return {
                "type": "Feature",
                "geometry": geometry,
                "properties": properties
            }

        # Store point locations
        store_features = []
        for _, row in stores_df.iterrows():
            store_features.append(feature(
                {
                    "type": "Point",
                    "coordinates": [
                        float(row["longitude"]),
                        float(row["latitude"])
                    ]
                },
                {
                    "store_id": str(row["StoreID"]),
                    "name": str(row["StoreName"]),
                    "category": str(row["Category"])
                }
            ))

        # Reproject and convert catchment polygons to GeoJSON
        catchment_features = []
        for _, row in stores_df.iterrows():
            geometry_text = row.get("Adaptive_Catchment_WKT")

            if pd.isna(geometry_text):
                continue

            polygon = wkt.loads(geometry_text)
            polygon_wgs84 = shapely_transform(
                transformer.transform, polygon
            )

            catchment_features.append(feature(
                mapping(polygon_wgs84),
                {
                    "store_id": str(row["StoreID"]),
                    "name": str(row["StoreName"]),
                    "category": str(row["Category"])
                }
            ))

        # Actual competitor point locations
        competitor_features = []
        for _, row in competitors_df.iterrows():
            competitor_features.append(feature(
                {
                    "type": "Point",
                    "coordinates": [
                        float(row["longitude"]),
                        float(row["latitude"])
                    ]
                },
                {
                    "competitor_id": str(row["CompetitorID"]),
                    "name": str(row["CompetitorName"]),
                    "category": str(row["Category"]),
                    "size_sqft": int(row["CompetitorSize_sqft"])
                }
            ))

        # Aggregated H3 mobility points, not raw GPS trajectories
        mobility_features = []
        for _, row in mobility_df.iterrows():
            mobility_features.append(feature(
                {
                    "type": "Point",
                    "coordinates": [
                        float(row["longitude"]),
                        float(row["latitude"])
                    ]
                },
                {
                    "h3_cell": str(row["h3_cell"]),
                    "gps_ping_count": int(row["gps_ping_count"]),
                    "mobility_score": float(
                        row["mobility_intensity_score"]
                    ),
                    "mobility_level": str(row["mobility_level"])
                }
            ))

        def collection(features):
            return {
                "type": "FeatureCollection",
                "features": features
            }

        return {
            "crs": "EPSG:4326",
            "stores": collection(store_features),
            "catchments": collection(catchment_features),
            "competitors": collection(competitor_features),
            "mobility": collection(mobility_features),
            "counts": {
                "stores": len(store_features),
                "catchments": len(catchment_features),
                "competitors": len(competitor_features),
                "mobility_cells": len(mobility_features)
            }
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not generate map GeoJSON: {str(exc)}"
        )


@app.get("/api/hotspots")
def get_hotspots():
    """Return the six verified mobility hotspot records."""
    try:
        hotspots_path = BASE_DIR / "data" / "synthetic" / "mobility_hotspots.csv"
        if not hotspots_path.exists():
            raise HTTPException(status_code=500, detail="Hotspot dataset not found.")

        hotspots_df = pd.read_csv(hotspots_path)
        hotspots_df = hotspots_df.astype(object).where(
            pd.notna(hotspots_df), None
        )

        records = hotspots_df.where(
            pd.notnull(hotspots_df), None
        ).to_dict(orient="records")

        return {
            "count": len(records),
            "hotspots": records
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not load mobility hotspots: {str(exc)}"
        )



@app.get("/api/pipeline/status")
def get_pipeline_status():
    """Return the latest GeoPulse pipeline execution report."""

    import json

    status_path = BASE_DIR / "data" / "processed" / "pipeline_status.json"

    if not status_path.exists():
        return {
            "status": "NOT_RUN",
            "message": "No pipeline execution report is available yet."
        }

    try:
        with open(status_path, "r", encoding="utf-8") as file:
            return json.load(file)
    except (OSError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to read pipeline status: {exc}"
        )
