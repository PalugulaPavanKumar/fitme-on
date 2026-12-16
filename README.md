#  FitMe AI — Secure AI Virtual Outfit Try-On Platform

> **"Try It On Before You Buy It."**  
> *Visualize your favorite online outfits on you with privacy-first virtual fitting room technology.*

FitMe AI is a full-stack fashion-tech web platform that enables online shoppers to visualize clothing directly on their own photos before purchasing. The platform pairs high-fidelity server-side AI virtual try-on orchestration with strict, enterprise-grade privacy and application security standards.

---

##  Key Features

1. **Interactive Virtual Fitting Room**:
   - **Person Photo Upload**: Drag-and-drop or browse JPG, JPEG, PNG, or WebP portraits (up to 10 MB). Validated in both client and server.
   - **Clothing Selection**:
     - *Option A*: Paste an e-commerce clothing link (Zara, ASOS, Nordstrom, Amazon, etc.). Our backend securely extracts the garment image and title with SSRF protection.
     - *Option B*: Directly upload a garment photo or screenshot.
2. **Interactive Before-and-After Slider**:
   - Smooth draggable split-screen comparison slider with touch and keyboard navigation.
   - Side-by-side comparison view.
3. **Genuine Replaceable AI Provider Architecture**:
   - Pluggable virtual try-on engines (**Fashn.ai** and **Replicate IDM-VTON**).
   - Server-side secret management — API keys are never exposed to the frontend.
   - Clear setup alerts when AI credentials are not yet configured; strictly refuses to fabricate fake mock results.
4. **Privacy & Security First**:
   - **Ephemeral Guest Sessions**: Cryptographic 256-bit session tokens isolate users without requiring mandatory account creation.
   - **Isolated Storage**: Temporary files reside in private session directories (`backend/storage/temp/{session_id}`).
   - **Verified Deletion**: 1-click **"Delete My Photos"** immediately purges uploaded portraits, garment images, outputs, and job records.
   - **Automatic 30-Minute Purge**: Periodic background worker automatically purges files older than 30 minutes.
   - **SSRF Defense**: URL fetching restricts protocols to `http`/`https`, resolves DNS, blocks private/internal IP ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8`, etc.), blocks cloud metadata (`169.254.169.254`, `metadata.google.internal`), enforces redirect checks, size caps (5 MB), and 7-second timeouts.
   - **Accurate Disclaimers**: Clarifies that AI visualizations do not guarantee physical garment size or tailoring drape.

---

##  Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite | Fast, typed, modern UI client |
| **Styling** | Tailwind CSS, Lucide Icons | Warm-neutral backgrounds, violet accents, responsive design |
| **Backend** | Python 3.13+, FastAPI, Uvicorn | High-performance asynchronous REST API |
| **Validation** | Pydantic v2, Pillow | Type-safe schemas and image format/content validation |
| **HTTP & Parsing** | HTTPX, BeautifulSoup4 | Asynchronous SSRF-safe URL fetching and metadata extraction |
| **AI Engines** | Fashn.ai / Replicate (IDM-VTON) | Replaceable virtual outfit neural synthesis |
| **Testing** | Pytest, Pytest-Asyncio | 16 automated tests covering security, uploads, and sessions |

---

##  Project Structure

```text
fitme on/
├── backend/
│   ├── app/
│   │   ├── config.py             # Pydantic v2 environment settings
│   │   ├── dependencies.py       # Session token auth dependencies
│   │   ├── main.py               # FastAPI entrypoint, CORS, lifespan
│   │   ├── routers/
│   │   │   ├── health.py         # System health & privacy status
│   │   │   ├── product.py        # SSRF-protected product link extraction
│   │   │   ├── session.py        # Session init & verified instant deletion
│   │   │   └── try_on.py         # Try-on workflow, background pipeline, result streaming
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   └── services/
│   │       ├── ai_provider.py    # Replaceable AI interface (Fashn.ai & Replicate)
│   │       ├── session_manager.py# Cryptographic guest session manager
│   │       ├── ssrf_validator.py # SSRF protection & product extractor
│   │       └── storage_service.py# In-memory + isolated temp file storage & sweeper
│   ├── storage/temp/             # Private, git-ignored temporary images
│   ├── tests/                    # 16 automated unit & integration tests
│   ├── requirements.txt          # Python dependencies
│   ├── .env.example              # Environment variable documentation
│   └── .env                      # Local development environment file
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ComparisonSlider.tsx # Interactive before/after split slider
│   │   │   ├── ConsentModal.tsx     # Explicit AI processing consent section
│   │   │   ├── Footer.tsx           # Premium footer & trust links
│   │   │   ├── GarmentSelector.tsx  # Product URL tab & Garment upload tab
│   │   │   ├── Navbar.tsx           # Responsive brand navigation
│   │   │   ├── NotificationToast.tsx# Global alert toasts & setup wizard
│   │   │   ├── PersonUpload.tsx     # Drag & drop photo upload with preview
│   │   │   └── TryOnResults.tsx     # Results screen with download & delete
│   │   ├── pages/
│   │   │   ├── HomePage.tsx         # Hero, interactive demo, 3 features, steps
│   │   │   ├── PrivacyPage.tsx      # Comprehensive data policy & checklist
│   │   │   └── TryOnPage.tsx        # Virtual try-on orchestration
│   │   ├── services/api.ts          # API client with session tokens
│   │   └── types/index.ts           # Shared TypeScript interfaces
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── pytest.ini                    # Automated test configuration
├── .gitignore
└── README.md
```

---

##  Beginner-Friendly VS Code Local Run Guide

Follow these simple step-by-step instructions to run FitMe AI on your computer.

### Prerequisites

Ensure you have installed:
1. **Node.js** (v18 or higher) — [Download Node.js](https://nodejs.org/)
2. **Python** (v3.10 or higher) — [Download Python](https://www.python.org/)
3. **Visual Studio Code** — [Download VS Code](https://code.visualstudio.com/)

---

###  Option A: Easiest 1-Click Launch (Recommended)

Just double-click **`start.bat`** in the project folder (or run `.\start.ps1` in PowerShell).  
It will automatically launch both the Backend and Frontend servers and open **http://localhost:5173/** in your browser!

---

###  Option B: Manual Launch via VS Code Terminals

### Step 1: Open the Project in VS Code

1. Launch VS Code.
2. Click **File > Open Folder...**
3. Select the `fitme on` folder.

---

### Step 2: Start the Backend Server (Terminal 1)

1. Open a new terminal in VS Code: Press `Ctrl + ~` (or click **Terminal > New Terminal**).
2. Run the following commands (Windows PowerShell):

```powershell
# Activate the virtual environment
.\backend\venv\Scripts\Activate.ps1

# Start the FastAPI backend server
uvicorn app.main:app --app-dir backend --reload --port 8000
```

> **Note (macOS/Linux)**: If running on bash/zsh, use:
> ```bash
> source backend/venv/bin/activate
> uvicorn app.main:app --app-dir backend --reload --port 8000
> ```

You should see:
```text
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Application startup complete.
```
Your backend API is now running at `http://127.0.0.1:8000`. You can inspect the interactive OpenAPI documentation at [http://127.0.0.1:8000/api/docs](http://127.0.0.1:8000/api/docs).

---

### Step 3: Start the Frontend Client (Terminal 2)

1. In VS Code, open a second terminal tab by clicking the **`+`** icon on the top right of the terminal panel.
2. Navigate to the `frontend` folder and start Vite:

```powershell
cd frontend
npm run dev
```

You should see:
```text
  VITE v8.3.4  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

3. Open your web browser and navigate to:
 **[http://localhost:5173/](http://localhost:5173/)**

You are now in FitMe AI!

---

##  AI Provider Configuration

FitMe AI is architected with a clean, replaceable AI provider interface. It connects to genuine virtual try-on providers and **strictly avoids returning fake mock results**.

### Option A: Fashn.ai (Recommended & Default)
1. Sign up for an API key at [fashn.ai](https://fashn.ai).
2. Open `backend/.env` in VS Code.
3. Add your key:
   ```env
   VTO_PROVIDER=fashn
   FASHN_API_KEY=your_fashn_api_key_here
   ```
4. Save the file. The backend will automatically reload.

### Option B: Replicate (IDM-VTON)
1. Sign up and obtain an API token at [replicate.com](https://replicate.com).
2. Open `backend/.env` in VS Code.
3. Configure Replicate:
   ```env
   VTO_PROVIDER=replicate
   REPLICATE_API_TOKEN=r8_your_replicate_token_here
   ```
4. Save the file.

> **What happens if no API key is set?**  
> FitMe AI displays an informative, non-blocking setup card and notification explaining how to add your API key in `backend/.env`. It will **never** display an artificial image claiming it was generated by AI.

---

##  Running Automated Tests

FitMe AI includes a comprehensive automated test suite testing SSRF defenses, session isolation, file format validations, and AI credential checks:

To run all 16 automated backend tests:
```powershell
backend\venv\Scripts\python -m pytest backend\tests -v
```

All 16 tests will execute:
```text
backend/tests/test_product.py::test_product_html_metadata_extraction PASSED
backend/tests/test_product.py::test_relative_image_url_resolution PASSED
backend/tests/test_product.py::test_product_endpoint_ssrf_blocked PASSED
backend/tests/test_product.py::test_product_endpoint_cloud_metadata_blocked PASSED
backend/tests/test_session.py::test_session_manager_creation PASSED
backend/tests/test_session.py::test_session_job_ownership PASSED
backend/tests/test_session.py::test_session_api_flow PASSED
backend/tests/test_ssrf.py::test_safe_ip_detection PASSED
backend/tests/test_ssrf.py::test_protocol_scheme_restriction PASSED
backend/tests/test_ssrf.py::test_cloud_metadata_hostname_restriction PASSED
backend/tests/test_ssrf.py::test_direct_private_ip_url PASSED
backend/tests/test_try_on.py::test_consent_validation PASSED
backend/tests/test_try_on.py::test_missing_inputs PASSED
backend/tests/test_try_on.py::test_invalid_image_format PASSED
backend/tests/test_try_on.py::test_missing_ai_credentials_handling PASSED
backend/tests/test_try_on.py::test_job_ownership_and_unauthorized_access PASSED

============================= 16 passed in 0.20s ==============================
```

To test frontend compilation:
```powershell
cd frontend
npm run build
```

---

##  Security & Production Deployment Checklist

Before deploying FitMe AI to public internet users, complete the following:

- [ ] **HTTPS / TLS 1.3**: Terminate SSL at your reverse proxy (e.g., Caddy, Nginx, Cloudflare) and enforce HTTPS.
- [ ] **CORS Lockdown**: Update `ALLOWED_ORIGINS` in `backend/.env` with your verified domain (e.g. `https://fitme.yourdomain.com`).
- [ ] **Secrets Management**: Store `FASHN_API_KEY` or `REPLICATE_API_TOKEN` in a secret store (e.g., AWS Secrets Manager, Doppler, or environment secrets) — never commit `.env` to Git.
- [ ] **AI Data Protection Agreement**: Confirm with your virtual try-on API provider that zero-retention / non-training terms apply to your organization.
- [ ] **Storage Sweeper Interval**: Confirm the automated background cleanup worker in `backend/app/main.py` is active.
- [ ] **Contact Updates**: Update `support@fitme.ai` and `privacy@fitme.ai` on the Privacy page with your company's actual contact email.

---

##  Legal & Fitting Disclaimer

FitMe AI is a visual styling tool designed to help online shoppers visualize garment combinations. **Visual try-on previews synthesized by neural models do not guarantee physical clothing size, fabric elasticity, or tailor-grade fit.** Customers should always consult the retailer's official sizing chart before ordering.
