"""
GeoPulse Analytics Pipeline - Apache Airflow DAG.

Runs source validation, hourly mobility processing,
data-quality checks, and pipeline status reporting.
"""

import sys
from pathlib import Path
from datetime import datetime, timezone

from airflow import DAG
from airflow.operators.python import PythonOperator

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.pipeline import run_pipeline


def execute_geopulse_pipeline():
    """Execute the complete GeoPulse analytics workflow."""
    result = run_pipeline()

    if result.get("status") != "SUCCESS":
        raise RuntimeError(
            f"GeoPulse pipeline failed: {result}"
        )

    print("GeoPulse pipeline completed successfully.")
    print(f"Duration: {result.get('duration_seconds')} seconds")
    print(f"Record counts: {result.get('record_counts')}")

    return result


with DAG(
    dag_id="geopulse_analytics_pipeline",
    description="Automated GeoPulse mobility analytics and data-quality workflow",
    start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
    schedule="0 6 * * *",
    catchup=False,
    tags=["geopulse", "retail-analytics", "mobility"],
) as dag:

    run_geopulse = PythonOperator(
        task_id="run_geopulse_analytics",
        python_callable=execute_geopulse_pipeline,
    )
