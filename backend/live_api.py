"""
Live API client for World Bank Open Data API.
No authentication required - completely free and public.
Documentation: https://datahelpdesk.worldbank.org/knowledgebase/articles/889392
"""

import httpx
import time
from typing import Optional

# Cache with TTL
_cache = {}
_cache_ttl = 3600 * 6  # 6 hours

WORLD_BANK_BASE = "https://api.worldbank.org/v2"

# India development indicators relevant to welfare exclusion (6 key ones)
INDIA_INDICATORS = {
    "population": "SP.POP.TOTL",
    "poverty_ratio": "SI.POV.DDAY",
    "literacy_rate": "SE.ADT.LITR.ZS",
    "life_expectancy": "SP.DYN.LE00.IN",
    "infant_mortality": "SP.DYN.IMRT.IN",
    "gni_per_capita": "NY.GNP.PCAP.CD",
}


def _get_cached(key: str) -> Optional[dict]:
    """Get value from cache if not expired."""
    if key in _cache:
        data, timestamp = _cache[key]
        if time.time() - timestamp < _cache_ttl:
            return data
    return None


def _set_cache(key: str, data: dict):
    """Set value in cache with timestamp."""
    _cache[key] = (data, time.time())


def fetch_indicator(indicator_id: str, country: str = "IND", date_range: str = "2015:2024") -> list:
    """
    Fetch a single World Bank indicator for a country.

    Args:
        indicator_id: World Bank indicator code (e.g., 'SP.POP.TOTL')
        country: ISO3 country code (default: 'IND' for India)
        date_range: Year range (e.g., '2015:2024')

    Returns:
        List of {year, value} dicts with non-null values
    """
    cache_key = f"{country}_{indicator_id}_{date_range}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    url = f"{WORLD_BANK_BASE}/country/{country}/indicator/{indicator_id}"
    params = {
        "format": "json",
        "per_page": 50,
        "date": date_range,
    }

    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.get(url, params=params)
            response.raise_for_status()
            data = response.json()

            if not data or len(data) < 2 or not data[1]:
                return []

            results = []
            for entry in data[1]:
                if entry.get("value") is not None:
                    results.append({
                        "year": int(entry["date"]),
                        "value": round(float(entry["value"]), 2),
                        "indicator": entry["indicator"]["value"],
                    })

            results.sort(key=lambda x: x["year"], reverse=True)
            _set_cache(cache_key, results)
            return results

    except Exception as e:
        print(f"[WorldBank API] Error fetching {indicator_id}: {e}")
        return []


def fetch_all_india_indicators() -> dict:
    """
    Fetch all relevant India indicators from World Bank API.
    Returns dict with indicator name -> latest value + time series.

    This is called by the /api/analytics/live-indicators endpoint.
    """
    cache_key = "all_india_indicators"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    results = {}
    for name, indicator_id in INDIA_INDICATORS.items():
        series = fetch_indicator(indicator_id)
        if series:
            latest = series[0]
            results[name] = {
                "indicator_name": latest["indicator"],
                "latest_value": latest["value"],
                "latest_year": latest["year"],
                "time_series": series[:5],  # Last 5 data points
                "source": "World Bank Open Data API",
                "api_url": f"{WORLD_BANK_BASE}/country/IND/indicator/{indicator_id}?format=json",
            }
        else:
            results[name] = {
                "indicator_name": name.replace("_", " ").title(),
                "latest_value": None,
                "latest_year": None,
                "time_series": [],
                "source": "World Bank Open Data API (no data available)",
                "api_url": f"{WORLD_BANK_BASE}/country/IND/indicator/{indicator_id}?format=json",
            }

    _set_cache(cache_key, results)
    return results


def get_data_sources_info() -> list:
    """
    Returns metadata about all data sources used in Project Pahal.
    Used by /api/analytics/data-sources endpoint.
    """
    return [
        {
            "name": "MyScheme.gov.in",
            "type": "government_portal",
            "description": "Official Government of India welfare scheme discovery portal. 20 schemes extracted with eligibility, benefits, documents, and application steps.",
            "url": "https://www.myscheme.gov.in",
            "data_file": "data/schemes_myscheme.csv",
            "records": 20,
            "last_updated": "2025-02",
            "license": "Government Open Data License - India",
        },
        {
            "name": "NFHS-5 (National Family Health Survey 2019-21)",
            "type": "survey_dataset",
            "description": "District-level health indicators for Karnataka including literacy, infant mortality, immunization, nutrition, and sanitation data from India's largest demographic health survey.",
            "url": "https://rchiips.org/nfhs/NFHS-5Reports/NFHS-5_INDIA_REPORT.pdf",
            "data_file": "data/nfhs5_karnataka_districts.csv",
            "records": 13,
            "last_updated": "2021-12",
            "license": "Public Domain (Government of India)",
        },
        {
            "name": "NITI Aayog National MPI 2023",
            "type": "government_report",
            "description": "Multidimensional Poverty Index at district level based on NFHS-5 data. Covers 12 indicators across health, education, and standard of living dimensions.",
            "url": "https://niti.gov.in/national-multidimensional-poverty-index",
            "data_file": "data/mpi_karnataka_districts.csv",
            "records": 12,
            "last_updated": "2023-07",
            "license": "Public Domain (Government of India)",
        },
        {
            "name": "CPGRAMS / PAC Grievance Patterns",
            "type": "compiled_research",
            "description": "Grievance category distributions compiled from CPGRAMS portal analysis, PAC report July 2025, UIDAI Annual Report 2023-24, Right to Food Campaign documentation, and investigative journalism (The Wire, Scroll.in, The Hindu, IndiaSpend).",
            "url": "https://pgportal.gov.in",
            "data_file": "data/cpgrams_grievance_patterns.csv",
            "records": 6,
            "last_updated": "2025-07",
            "license": "Public Domain / Fair Use (Research)",
        },
        {
            "name": "World Bank Open Data API",
            "type": "live_api",
            "description": "Real-time development indicators for India including population, poverty ratio, literacy rate, life expectancy, GNI per capita, and internet penetration. Updated quarterly. No authentication required.",
            "url": "https://api.worldbank.org/v2/country/IND?format=json",
            "data_file": None,
            "records": "14 indicators x 10 years",
            "last_updated": "Live (API)",
            "license": "Creative Commons Attribution 4.0 (CC-BY 4.0)",
        },
        {
            "name": "UIDAI Aadhaar Statistics",
            "type": "government_statistics",
            "description": "Aadhaar authentication failure rates used to calibrate exclusion analytics. 6.5% national aggregate failure rate, 312M monthly attempts, 20.3M monthly failures. Demographic-specific rates from PAC testimony.",
            "url": "https://uidai.gov.in/en/aadhaar-dashboard.html",
            "data_file": "Embedded in analytics computation",
            "records": "N/A (statistical parameters)",
            "last_updated": "2024-03",
            "license": "Public Domain (Government of India)",
        },
    ]
