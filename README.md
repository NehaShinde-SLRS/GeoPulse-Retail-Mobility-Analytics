# 🌍 GeoPulse — Retail Mobility & Location Intelligence

<p align="center">
  <strong>Turning Mobility Data into Smarter Retail Decisions</strong>
  <br />
  An end-to-end geospatial analytics platform for understanding urban mobility, evaluating retail coverage, and discovering location-based business opportunities.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-Analytics-blue?logo=python" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/Apache%20Sedona-Geospatial-orange" />
  <img src="https://img.shields.io/badge/Status-Project%20Complete-success" />
</p>

---

## 🚀 Project Overview

**GeoPulse** is an end-to-end retail mobility and location intelligence platform that transforms simulated GPS mobility data and retail location information into actionable geospatial insights.

It combines distributed geospatial processing, H3-based mobility aggregation, spatial analytics, retail intelligence, explainable opportunity scoring, and interactive visualization.

The platform helps explore questions such as:

- Where are mobility-intensive areas located?
- Which retail locations have strong surrounding coverage?
- Where are potential retail white spaces?
- How do competitor locations influence retail opportunities?
- Which candidate locations receive the highest opportunity scores?
- How do different scoring priorities change location rankings?

GeoPulse brings these analytical capabilities together through a React dashboard powered by a FastAPI backend.

## ✨ Key Features

### 📍 Mobility Intelligence
- Synthetic urban GPS mobility analysis.
- H3-based geographic aggregation.
- Mobility hotspot detection using DBSCAN.
- Hourly, weekday, and weekend mobility analysis.

### 🏬 Retail & Spatial Intelligence
- Store catchment area generation.
- GPS-to-store spatial joins.
- Dynamic catchment intelligence.
- Competitor proximity and cannibalization analysis.
- Retail white-space detection.

### 💡 PulseScore Recommendation Engine
- Weighted retail opportunity scoring.
- Candidate location ranking.
- High, Medium, and Low opportunity classification.
- Explainable scoring components.

### 🗺️ Interactive Geospatial Dashboard
- React and Vite frontend.
- FastAPI-powered analytical endpoints.
- MapLibre interactive maps.
- Mobility heatmaps and spatial overlays.
- Store, catchment, competitor, and mobility layers.

### 🎛️ Scenario Simulator
- Adjustable opportunity scoring weights.
- Baseline versus scenario score comparison.
- Dynamic candidate ranking.
- Exploration of alternative retail-location priorities.

### ⚙️ Pipeline Automation & Monitoring
- Automated hourly mobility aggregation.
- Source file validation.
- Data quality checks.
- Pipeline execution status and monitoring dashboard.
- Apache Airflow DAG definition for scheduled execution.

## 📊 GeoPulse — Project at a Glance

| Metric | Result |
|---|---:|
| Synthetic GPS records processed | 140,000 |
| Retail stores | 20 |
| Competitor locations | 30 |
| Mobility candidate cells | 94 |
| Underserved retail zones | 94 |
| PulseScore recommendations | 94 |
| Mobility hotspots | 6 |
| Hourly mobility records | 18 |
| Interactive dashboard pages | 6 |

## 🧠 PulseScore — Retail Opportunity Ranking

GeoPulse includes an explainable weighted scoring engine to prioritize potential retail locations.

The scoring formula is:

**PulseScore =**

- 35% Mobility Score
- 30% Underserved Score
- 20% Competitor Opportunity Score
- 15% Category Fit Score

The final score is used to rank candidate H3 cells and classify their opportunity levels.

### Recommendation Results

| Classification | Candidates |
|---|---:|
| High | 2 |
| Medium | 32 |
| Low | 60 |
| **Total** | **94** |

**Top candidate score:** 84.10 / 100

The category-fit component is a market-structure proxy rather than a measurement of actual consumer demand. PulseScore is an exploratory decision-support heuristic, not a validated commercial prediction.

## 🏗️ System Architecture

```text
             SYNTHETIC GPS & RETAIL DATA
                         |
                         v
              DATA PROCESSING LAYER
                 Python / Pandas
                         |
                         v
          DISTRIBUTED GEOSPATIAL PROCESSING
              PySpark / Apache Sedona
                         |
                         v
              H3 MOBILITY AGGREGATION
                         |
                         v
               MOBILITY INTELLIGENCE
                 DBSCAN / Analytics
                         |
                         v
               RETAIL SPATIAL ANALYTICS
       Catchments / Competitors / Cannibalization
                         |
                         v
              WHITE-SPACE DETECTION
                         |
                         v
              PULSESCORE ENGINE
                         |
                         v
               FASTAPI BACKEND
                         |
                         v
             REACT + VITE DASHBOARD
                         |
                         v
              MAPLIBRE VISUALIZATION
                         |
                         v
             SCENARIO SIMULATOR
                         |
                         v
              PIPELINE MONITORING
```

## 🖥️ Interactive Dashboard

The GeoPulse application contains six main sections:

| Dashboard Page | Functionality |
|---|---|
| Overview | Key metrics and analytical summaries |
| Mobility Map | Interactive geospatial layers and mobility heatmaps |
| Store Analytics | Store and competitor analysis |
| Hotspots | Mobility hotspot exploration |
| PulseScore | Ranked retail opportunity recommendations |
| Pipeline Monitor | Pipeline execution and data quality monitoring |

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming | Python, SQL, JavaScript |
| Data Analysis | Pandas, NumPy |
| Geospatial Processing | GeoPandas, H3, Apache Sedona |
| Distributed Computing | PySpark |
| Machine Learning | Scikit-learn, DBSCAN |
| Visualization | Matplotlib, Seaborn, Folium |
| Interactive Maps | MapLibre GL JS |
| Backend | FastAPI |
| Frontend | React, Vite |
| Workflow Orchestration | Apache Airflow DAG |
| Data Warehouse | Snowflake |
| Development | Google Colab, Jupyter Notebook |
| Version Control | Git, GitHub |

## 📁 Repository Structure

```text
GeoPulse-Retail-Mobility-Analytics/
│
├── airflow/
│   └── dags/
│       └── geopulse_pipeline.py
│
├── backend/
│   ├── main.py
│   └── pipeline.py
│
├── data/
│   ├── raw/
│   ├── synthetic/
│   └── processed/
│
├── notebooks/
│   ├── 06_apache_sedona_pyspark_integration.ipynb
│   ├── 07_store_catchment_area_generation.ipynb
│   ├── 08_gps_to_store_spatial_join.ipynb
│   ├── 09_h3_mobility_intelligence.ipynb
│   ├── 10_mobility_hotspot_detection.ipynb
│   ├── 11_time_based_mobility_intelligence.ipynb
│   ├── 12_dynamic_catchment_intelligence.ipynb
│   ├── 13_competitor_cannibalization_intelligence.ipynb
│   ├── 14_retail_white_space_detection.ipynb
│   └── 15_pulse_score_recommendation_engine.ipynb
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── spatial_engine/
├── data_generator/
├── analytics/
├── snowflake/
├── dbt_project/
├── scripts/
├── tests/
├── requirements.txt
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/NehaShinde-SLRS/GeoPulse-Retail-Mobility-Analytics.git

cd GeoPulse-Retail-Mobility-Analytics
```

### 2. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 3. Start the FastAPI backend

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend health check:

```text
http://127.0.0.1:8000/health
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Start the React frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the Vite development URL displayed in the terminal.

### 5. Explore the application

Use the dashboard to explore mobility patterns, retail analytics, spatial overlays, PulseScore recommendations, scenario simulations, and pipeline monitoring.

**Note:** The backend expects the project's processed and synthetic data files to be available in their repository locations.

## 🔌 API Endpoints

| Endpoint | Purpose |
|---|---|
| `/` | API root |
| `/health` | Backend health check |
| `/api/stores` | Store information |
| `/api/mobility` | Mobility analytics |
| `/api/recommendations` | PulseScore recommendations |
| `/api/white-space` | Underserved retail zones |
| `/api/map-data` | Combined dashboard data |
| `/api/map-geojson` | Spatial GeoJSON layers |
| `/api/hotspots` | Mobility hotspot results |
| `/api/competitors` | Competitor analytics |
| `/api/pipeline/status` | Latest pipeline execution status |

## ⚙️ Data Pipeline & Monitoring

The GeoPulse pipeline validates source files, processes hourly mobility data, and performs analytical data quality checks.

### Latest validation results

| Pipeline Check | Result |
|---|---|
| Source file validation | Passed |
| Hourly mobility processing | Passed |
| Hourly mobility data quality | Passed |
| Underserved-zone validation | Passed |
| PulseScore validation | Passed |
| Overall pipeline | SUCCESS |

The latest verified run processed 140,000 synthetic GPS records into 18 hourly analytical records in approximately 0.94 seconds.

An Apache Airflow DAG is included with a daily scheduling configuration. The DAG definition has been checked, but deployment and execution through a live Airflow scheduler have not yet been verified.

## 🧪 Final Application Testing

The final project validation included:

- All 11 backend API endpoints returned HTTP 200.
- 20 store point features validated.
- 20 catchment polygon features validated.
- 30 competitor point features validated.
- 94 mobility point features validated.
- 94 unique PulseScore candidates validated.
- No missing PulseScore values or duplicate ranks.
- Complete data pipeline executed successfully.
- React production build completed successfully.
- All six dashboard pages verified in the browser.

## 📅 20-Day Development Journey

| Development Phase | Milestone | Status |
|---|---|---|
| Days 1–5 | Data generation and initial analytics | Completed |
| Days 6–10 | Sedona, PySpark, catchments, H3 and hotspots | Completed |
| Day 11 | Time-Based Mobility Intelligence | Completed |
| Day 12 | Dynamic Catchment Intelligence | Completed |
| Day 13 | Competitor & Cannibalization Intelligence | Completed |
| Day 14 | Retail White-Space Detection | Completed |
| Day 15 | PulseScore Recommendation Engine | Completed |
| Day 16 | React Dashboard Development | Completed |
| Day 17 | FastAPI Backend Integration | Completed |
| Day 18 | Interactive Maps & Scenario Simulator | Completed |
| Day 19 | Pipeline Automation & Monitoring | Completed |
| Day 20 | End-to-End Testing & Final Showcase | Completed |

## ⚠️ Data Disclaimer & Limitations

GeoPulse is developed using synthetic GPS mobility observations and fictional retail and competitor locations.

- GPS mobility records do not represent actual customer trajectories or verified real-world footfall.
- Store catchments and competitor relationships are analytical estimates.
- White-space and PulseScore rankings are heuristic decision-support outputs.
- Category fit is a market-structure proxy, not measured consumer demand.
- Airflow scheduling is defined in code but has not been verified in a deployed scheduler environment.

The platform is intended for geospatial analytics experimentation, technical demonstration, and decision-support exploration. Its outputs should not be treated as validated commercial site-selection recommendations.

## 🌟 Project Outcome

GeoPulse demonstrates an end-to-end geospatial analytics workflow, from synthetic mobility data processing to interactive retail location intelligence.

It brings together distributed geospatial processing, mobility analytics, spatial decision support, explainable recommendation scoring, REST API development, interactive visualization, and pipeline monitoring in one application.

**The result: a complete working GeoPulse application demonstrating how location intelligence can support smarter retail exploration.**

---

<p align="center">
  <strong>🌍 GeoPulse — Discover the Pulse of Every Location.</strong>
  <br />
  <sub>Built with Python, Geospatial Analytics, FastAPI, React, and a passion for location intelligence.</sub>
</p>
