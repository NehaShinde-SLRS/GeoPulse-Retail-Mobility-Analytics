# 🌍 GeoPulse – Retail Mobility & Location Intelligence

<p align="center">
  <strong>Turning Mobility Data into Smarter Retail Decisions</strong><br/>
  An intelligent geospatial analytics platform for mobility insights, retail coverage, and location opportunities.
</p>

<p align="center">
  ![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
  ![PySpark](https://img.shields.io/badge/PySpark-E25A1C?style=for-the-badge)
  ![Snowflake](https://img.shields.io/badge/Snowflake-29B5E8?style=for-the-badge&logo=snowflake&logoColor=white)
  ![Status](https://img.shields.io/badge/Status-In%20Development-success?style=for-the-badge)
</p>

---

## 🚀 About the Project

**GeoPulse** combines geospatial engineering, simulated GPS mobility data, and retail analytics to identify mobility hotspots, evaluate store coverage, explore competition, and discover potential retail expansion opportunities.

The goal is to build an interactive platform with intelligent recommendations and a what-if scenario simulator.

## ✨ Key Features

- 📍 **Mobility Intelligence** – Analyze simulated GPS movement patterns.
- 🗺️ **H3 Mobility Grid** – Aggregate activity into hexagonal geographic cells.
- 🔥 **Hotspot Detection** – Identify mobility clusters using DBSCAN.
- 🏬 **Store Catchment Analysis** – Evaluate retail coverage.
- ⚔️ **Cannibalization Intelligence** – Estimate potential store overlap.
- 💡 **Retail White-Space Detection** – Identify areas with limited retail coverage.
- 📊 **PulseScore** – Rank potential retail locations.
- 🎛️ **Scenario Simulator** – Explore alternative retail scenarios.
- 🖥️ **Interactive Dashboard** – Visualize insights through maps and analytics.

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, SQL |
| Data Analysis | Pandas, NumPy |
| Geospatial | GeoPandas, H3, Apache Sedona |
| Big Data | PySpark |
| Machine Learning | Scikit-learn, DBSCAN |
| Warehouse | Snowflake |
| Backend | FastAPI (planned) |
| Frontend | React, Vite (planned) |
| Automation | Apache Airflow (planned) |

## 🏗️ Project Architecture

```text
Synthetic GPS & Retail Data
          ↓
Data Processing – Python / Pandas
          ↓
Geospatial Processing – PySpark / Sedona
          ↓
Mobility Intelligence – H3 / DBSCAN
          ↓
Retail Analytics & PulseScore
          ↓
FastAPI Backend
          ↓
React Interactive Dashboard
```

## 📊 20-Day Project Roadmap

| Days | Milestones | Status |
|---|---|---|
| 1–5 | Data generation, retail datasets, Snowflake | ✅ Completed |
| 6–10 | Sedona, catchments, spatial joins, H3, DBSCAN | ✅ Completed |
| 11–15 | Mobility trends, catchments, competition, PulseScore | 🔜 Planned |
| 16–18 | React dashboard, API, interactive maps | 🔜 Planned |
| 19–20 | Airflow, testing, documentation, final demo | 🔜 Planned |

## 📁 Repository Structure

```text
GeoPulse/
├── data/
│   ├── raw/
│   ├── processed/
│   └── synthetic/
├── notebooks/
├── data_generator/
├── spatial_engine/
├── snowflake/
├── dbt_project/
├── analytics/
├── tests/
├── frontend/
├── airflow/
├── scripts/
└── README.md
```

## 📈 Current Analytical Outputs

| Dataset | Description |
|---|---|
| `synthetic_gps_data.csv` | Synthetic GPS observations |
| `realistic_urban_mobility.csv` | Simulated mobility patterns |
| `store_locations.csv` | Fictional retail stores |
| `competitor_locations.csv` | Fictional competitors |
| `store_catchments_500m.csv` | Store catchment areas |
| `store_mobility_analysis.csv` | Store mobility analysis |
| `h3_mobility_grid.csv` | H3 mobility aggregation |
| `mobility_hotspots.csv` | DBSCAN hotspot results |

## 🌟 Upcoming Innovations

1. **Dynamic Catchment Engine** – Mobility-informed retail coverage.
2. **Cannibalization Risk Score** – Potential competition and store overlap.
3. **White-Space Detector** – Identify underserved areas.
4. **PulseScore Engine** – Explainable retail opportunity ranking.
5. **What-if Simulator** – Evaluate alternative location scenarios.

## ⚙️ Getting Started

```bash
git clone https://github.com/NehaShinde-SLRS/GeoPulse-Retail-Mobility-Analytics.git
cd GeoPulse-Retail-Mobility-Analytics
pip install -r requirements.txt
```

Explore the notebooks using Jupyter Notebook or Google Colab.

## ⚠️ Data Disclaimer

This project uses **synthetic GPS mobility data and fictional retail locations** for experimentation and development. Results are simulated analytical estimates, not verified real-world footfall or commercial predictions.

---

<p align="center">
  <strong>🌍 GeoPulse – Discover the Pulse of Every Location.</strong>
</p>
