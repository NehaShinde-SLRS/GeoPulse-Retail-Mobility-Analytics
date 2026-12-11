🌍 GeoPulse – Retail Mobility & Location Intelligence

<p align="center">
  <strong>Turning Mobility Data into Smarter Retail Decisions</strong><br/>
  An intelligent geospatial analytics project for mobility insights, retail coverage analysis, and location-based opportunities.
</p>🚀 About the Project

GeoPulse is a geospatial analytics project that combines synthetic GPS mobility data, spatial processing, and retail intelligence to understand movement patterns and evaluate potential retail opportunities.

The project analyzes mobility hotspots, store catchment areas, customer movement patterns, competitor proximity, store cannibalization risk, and underserved retail locations.

The ultimate goal is to develop an intelligent retail location platform with an interactive dashboard, explainable location scoring, and a what-if scenario simulator.

Current progress: Days 1–14 completed.

✨ Implemented Features

- 📍 Mobility Intelligence – Analyze simulated GPS movement patterns and activity levels.
- 🗺️ H3 Mobility Grid – Aggregate mobility observations into H3 geographic cells.
- 🔥 Hotspot Detection – Identify mobility clusters using DBSCAN.
- 🏬 Store Catchment Analysis – Generate store coverage areas using spatial buffers.
- 🔗 GPS-to-Store Spatial Join – Associate GPS observations with store catchment areas.
- ⏰ Time-Based Mobility Intelligence – Analyze hourly, weekday, and weekend mobility patterns.
- 🔄 Dynamic Catchment Intelligence – Compare fixed and mobility-informed store catchments.
- ⚔️ Cannibalization Intelligence – Estimate potential store overlap and cannibalization risk.
- 💡 Retail White-Space Detection – Identify mobility-active areas with limited nearby retail coverage.
- 📊 White-Space Opportunity Score – Rank candidate areas using a weighted heuristic score.

🛠️ Technology Stack

Area| Technologies
Programming| Python, SQL
Data Analysis| Pandas, NumPy
Data Visualization| Matplotlib, Seaborn, Folium
Geospatial| GeoPandas, H3, Apache Sedona
Big Data| PySpark
Machine Learning| Scikit-learn, DBSCAN
Data Warehouse| Snowflake
Notebooks| Google Colab, Jupyter Notebook
Version Control| Git, GitHub
Backend| FastAPI (planned)
Frontend| React, Vite (planned)
Workflow Automation| Apache Airflow (planned)

🏗️ Project Architecture

Synthetic GPS & Retail Data
          ↓
Data Processing – Python / Pandas
          ↓
Geospatial Processing – PySpark / Apache Sedona
          ↓
Mobility Aggregation – H3
          ↓
Mobility Hotspot Detection – DBSCAN
          ↓
Retail Intelligence & Spatial Analytics
          ↓
Catchment & Cannibalization Analysis
          ↓
Retail White-Space Detection
          ↓
Candidate Zone Ranking & Visualization
          ↓
Future API & Interactive Dashboard

📅 20-Day Project Roadmap

Days| Milestones| Status
1–5| Data generation, retail datasets, and Snowflake integration| ✅ Completed
6–10| Apache Sedona, PySpark, catchments, spatial joins, H3, and DBSCAN| ✅ Completed
11| Time-Based Mobility Intelligence| ✅ Completed
12| Dynamic Catchment Intelligence| ✅ Completed
13| Competitor & Cannibalization Intelligence| ✅ Completed
14| Retail White-Space Detection| ✅ Completed
15| PulseScore / Retail Opportunity Ranking| ✅ Completed
16–18| FastAPI backend, React dashboard, and interactive maps| 🔜 Planned
19–20| Airflow automation, testing, documentation, and final demo| 🔜 Planned

📁 Repository Structure

GeoPulse-Retail-Mobility-Analytics/
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── synthetic/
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
│   └── 14_retail_white_space_detection.ipynb
│
├── data_generator/
├── spatial_engine/
├── snowflake/
├── dbt_project/
├── analytics/
├── tests/
├── frontend/
├── airflow/
├── scripts/
│
├── requirements.txt
└── README.md

📊 Key Analytical Outputs

Dataset / Output| Description
"synthetic_gps_data.csv"| Synthetic GPS observations
"realistic_urban_mobility.csv"| Simulated urban mobility patterns
"store_locations.csv"| Fictional retail store locations
"competitor_locations.csv"| Fictional competitor locations
"store_catchments_500m.csv"| Store catchment areas
"store_mobility_analysis.csv"| Aggregated store-level mobility analysis
"h3_mobility_grid.csv"| H3-based mobility aggregation
"mobility_hotspots.csv"| DBSCAN-based hotspot results
"hourly_mobility_analytics.csv"| Hourly and weekday/weekend mobility analysis
"dynamic_store_catchments.csv"| Fixed and adaptive catchment analysis
"retail_competitor_analysis.csv"| Store cannibalization risk analysis
"underserved_retail_zones.csv"| Ranked underserved retail candidate zones
"retail_white_space_dashboard.png"| Retail white-space analytical dashboard

💡 Day 14 – Retail White-Space Detection

The Day 14 analysis identifies potentially underserved retail locations by combining mobility intensity, store proximity, competitor proximity, and category coverage.

Key analytical results:

- 96 H3 mobility cells analyzed.
- 94 cells classified as underserved based on the 500-meter store coverage criterion.
- 3 cells classified as high-opportunity zones using the selected heuristic thresholds.
- Top candidate zone achieved a white-space score of 91.62/100.
- 94 underserved candidate zones exported to CSV.
- An analytical dashboard and an interactive Folium map were generated.

White-Space Score components:

- Mobility intensity – 45%
- Distance from nearest store – 35%
- Missing retail categories – 10%
- Distance from nearest competitor – 10%

The score is a weighted analytical heuristic for exploratory ranking, not a validated commercial site-selection prediction.

🌟 Upcoming Development

1. PulseScore Engine – Develop an explainable retail opportunity ranking system.
2. What-if Scenario Simulator – Explore alternative store-location scenarios.
3. FastAPI Backend – Build APIs to serve analytical results.
4. React Dashboard – Develop an interactive user interface.
5. Interactive Maps – Integrate geospatial results into the dashboard.
6. Apache Airflow – Automate data processing and analytical workflows.
7. Testing & Documentation – Validate the project and prepare the final demonstration.

⚙️ Getting Started

Clone the repository:

git clone https://github.com/NehaShinde-SLRS/GeoPulse-Retail-Mobility-Analytics.git

cd GeoPulse-Retail-Mobility-Analytics

Install dependencies:

pip install -r requirements.txt

Open the notebooks using Google Colab or Jupyter Notebook to explore the analysis.

⚠️ Data Disclaimer

This project uses synthetic GPS mobility data and fictional retail locations for experimentation and development.

The mobility patterns, coverage metrics, hotspot results, and retail opportunity scores are simulated analytical outputs. They should not be interpreted as verified real-world footfall measurements or validated commercial predictions.

---

<p align="center">
  <strong>🌍 GeoPulse – Discover the Pulse of Every Location.</strong>
</p>
