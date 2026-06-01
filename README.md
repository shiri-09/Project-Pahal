# Project Pahal (Welfare Integrity & Inclusion Layer)

Project Pahal is an AI-assisted welfare accountability and inclusion infrastructure for India. It introduces the **Welfare Integrity & Inclusion Layer (WIIL)**—a trilingual, citizen-centric portal designed to address algorithmic exclusion, improve welfare discovery, and streamline grievance logging in rural and low-connectivity environments.

The project is structured with a FastAPI backend, an SQLite database seeded with real indicators, and a Vite + React frontend styled using premium glassmorphic aesthetics.

---

## 🌟 Key Features

* **Unified Welfare Discovery Hub:** A trilingual discovery portal supporting English, Hindi, and Kannada. Allows users to search schemes, check eligibility parameters (age, income, gender, disability), and view required documentation and steps.
* **Multilingual Voice-to-Welfare Forms:** Voice-assisted form-filling powered by intent classification and entity mapping, enabling elderly and low-literacy beneficiaries to apply without typing.
* **Exclusion Bias Analytics:** Heatmaps and disparity charts powered by a Hierarchical Bias-Aware Clustering (HBAC-WIIL) model, automatically detecting systemic exclusion patterns across Karnataka's districts.
* **Participatory Grievance Wizard:** A step-by-step grievance filing wizard with automated priority routing (e.g., critical priority for elderly citizens) and QR-based progress tracking.
* **Live India Indicators:** Integration with the World Bank Open Data API fetching real-time GNI per capita, poverty headcount ratios, literacy rates, and life expectancy.
* **Offline-First Architecture:** Local request buffering, cryptographic signature logging for offline overrides, and Conflict-Free Replicated Data Type (CRDT) merging to ensure zero data loss during rural connectivity outages.

---

## 📊 Data Sourcing & Provenance

Every data point inside the Pahal system is traceable to documented public sources:
1. **Welfare Schemes:** 20 real schemes extracted from [MyScheme.gov.in](https://www.myscheme.gov.in/) (including PM-KISAN, PM-JAY, MGNREGA, and Karnataka Sandhya Suraksha).
2. **Health Metrics:** District-level literacy, infant mortality, and immunization rates from the **National Family Health Survey (NFHS-5)**.
3. **Poverty Scores:** Multidimensional Poverty Index (MPI) scores from **NITI Aayog National MPI 2023**.
4. **Grievance Distributions:** Complaint type distributions modeled from **CPGRAMS Portal** and parliamentary PAC reports.
5. **Real-time Indicators:** Population, poverty rates, and life expectancy retrieved live from the **World Bank API**.
6. **Failure Calibration:** Exclusion algorithms calibrated against **UIDAI Aadhaar authentication failure rates** (6.5% national average).

---

## 🛠️ Tech Stack

### Backend
* **FastAPI (Python 3):** High-performance asynchronous API layer with auto-generated OpenAPI documentation.
* **SQLAlchemy:** SQL Toolkit and Object-Relational Mapper.
* **SQLite:** Local relational database with FTS5 search index.
* **httpx:** Asynchronous HTTP client for World Bank API calls.

### Frontend
* **Vite + React:** Modern, blazing-fast React build system.
* **Framer Motion:** High-fidelity fluid transitions and step-by-step wizard animations.
* **Recharts:** Interactive SVG-based data visualizations and trends.
* **Lucide Icons:** Curated UI icons.

---

## 🚀 Getting Started

### Prerequisites
* Python 3.10+
* Node.js 18+

### Setup & Run Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server (automatically seeds database on first run):
   ```bash
   python -m uvicorn main:app --reload --port 8001
   ```

The backend API will be available at `http://localhost:8001/` and API documentation can be accessed at `http://localhost:8001/docs`.

### Setup & Run Frontend

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev -- --port 5173
   ```

The web interface will open at `http://localhost:5173/`.

---

## 📂 Project Structure

```
├── backend/
│   ├── data/                 # Raw NFHS-5, MPI, CPGRAMS, and MyScheme CSVs
│   ├── routers/              # API router files (schemes, grievances, analytics)
│   ├── database.py           # SQLAlchemy configuration
│   ├── live_api.py           # World Bank live client
│   ├── main.py               # FastAPI application gateway
│   ├── models.py             # SQLAlchemy models
│   ├── schemas.py            # Pydantic validation schemas
│   └── seed_data.py          # Data loader & exclusion multiplier algorithms
├── frontend/
│   ├── src/
│   │   ├── components/       # UI Components (Sidebar)
│   │   ├── data/             # Localization and Scheme translations
│   │   ├── pages/            # View pages (Dashboard, Hub, Detail, Grievance, Analytics)
│   │   ├── utils/            # Axios API wrappers
│   │   ├── App.jsx           # Main routing & state controller
│   │   └── index.css         # Custom premium CSS design token system
│   ├── index.html
│   └── vite.config.js
```
