# Krishi Intelligence Grid (KIG)

Project guide for the local working tree on main, including uncommitted changes after commit 4c7da47. The API configuration defaults to version 0.1.0. This guide describes source behavior and local checks. It does not certify a deployed release.

[Technical reference](KIG_REFERENCE.md) · [Earlier integration audit](KIG_FINAL_INTEGRATION_AUDIT.md) · [Original README](../README.md)

## 1. Purpose and scope

KIG brings farm records, crop insurance casework and agricultural information into one web application. It targets Indian farming workflows, particularly Karnataka. A farmer can register land and crops once, reuse those records in an insurance claim and see information relevant to the farm. Field officers verify supporting records and review claims. Administrators manage officer access and inspect audit logs.

The project also answers practical questions such as which market reported a commodity price, what weather is expected near a farm, which programs may fit a farmer and what happened to a submitted claim. Its strongest shared dependency is accurate farm data. Incorrect acreage, crop records or location can affect several screens at once.

The repository shows an application for recording and reviewing claims. The mounted API has no insurer settlement, bank transfer or government benefit disbursement operation. Approval records an internal decision. No verified adoption, financial impact, forecast accuracy or production availability figures were established.

## 2. How the system fits together

```text
Browser (React routes, forms, microphone, camera, optional location)
    | HTTP requests, bearer token, JSON or multipart files
FastAPI /api/v1
    |-- authentication, role checks, validation and business logic
    |-- async SQLAlchemy -> PostgreSQL
    |-- file handlers -> local land and claim storage
    |-- model inference -> local joblib and pickle artifacts
    |-- data.gov.in and Open-Meteo
    |-- SMTP, console or Fast2SMS
    '--- assistant routing and optional language model provider
```

| Area | Implementation | Start reading here |
|---|---|---|
| Web client | React 19, TypeScript 5.9, React Router 7, Vite 8, Tailwind CSS, Lucide icons | [Routes](../apps/web/src/App.tsx), [dependencies](../apps/web/package.json) |
| Session | Shared auth context, browser local storage and HTTP error handling | [Auth context](../apps/web/src/context/AuthContext.tsx), [API client](../apps/web/src/services/api.ts) |
| API | Python 3.12, FastAPI, Uvicorn, Pydantic, CORS middleware | [Application](../services/api/app/main.py), [dependencies](../services/api/requirements.txt) |
| Persistence | PostgreSQL, asyncpg or psycopg, SQLAlchemy, Alembic | [Connection](../services/api/app/database/postgres.py), [migrations](../services/api/migrations/versions) |
| Analytics | NumPy, pandas, scikit-learn, joblib | [Model code](../services/api/app/ml) |
| Integrations | HTTPX, SMTP, browser speech and geolocation | [Backend services](../services/api/app/services), [browser services](../apps/web/src/services) |

The browser controls visible pages. Backend dependencies enforce access to protected resources. The API initializes database connectivity during startup and closes it on shutdown. The root response is a basic running message. Use the readiness endpoint to investigate database availability.

## 3. Users, screens and sign-in

| User | Browser routes | Main activities |
|---|---|---|
| Visitor | `/`, `/register`, `/login`, `/login/:role`, `/adminlogin` | Learn about the service, register or sign in |
| Farmer | `/farmer/dashboard`, `/farmer/profile`, `/farmer/insurance`, `/farmer/mandi`, `/farmer/schemes` | Manage records, check conditions, submit evidence and follow claims |
| Officer | `/officer/dashboard`, `/officer/farmers/verification`, `/officer/records`, `/officer/claims`, `/officer/reports` | Verify registrations, inspect documents, record decisions and review totals |
| Administrator | `/admindashboard` | Review pending officers, approve or reject access and inspect audit records |

The voice URL redirects to the farmer dashboard. The officer review and verification shortcuts under `/officer/claims` redirect to the claims page. Unknown browser routes return home.

### Authentication sequence

All paths below use the API prefix `/api/v1`. The current [auth handlers](../services/api/app/api/v1/auth.py) differ from the password-only officer and admin instructions in the README.

1. Farmers enter phone and password at `POST /auth/login`. The server returns a challenge ID and masked number. Submit the six-digit SMS code to `POST /auth/verify-otp`. A resend endpoint is available.
2. Officers use the same login endpoint. They need administrator approval and a registered email. The email code goes to `POST /auth/login/verify`.
3. Administrators use `POST /auth/admin/login` and `POST /auth/admin/login/verify` with an email code.
4. After verification, the client uses a JWT for authenticated requests. The browser stores the token under `kig_token`. The profile endpoint is `/auth/me`. Separate routes handle preferred language, farmer verification and password recovery.

The project uses password hashing, timed challenges and role checks. Console SMS is for local development and prints sensitive codes. Email delivery requires SMTP configuration even when SMS uses the console. Avoid including credentials, OTPs, tokens or personal documents in screenshots and logs.

## 4. Farmer registration and records

The API offers basic registration and a multipart complete-registration workflow. The complete route parses registration JSON, a document manifest and uploaded files. It checks parcel and file indexes, duplicate file references, document type and required proofs. Each parcel needs RTC/Pahani and ownership or tenancy proof. Duplicate phone numbers and registered email addresses can cause a conflict. A farmer role row must already exist.

The complete flow creates an active, initially unverified user and associated profile. The officer workflow exposes pending registrations, document downloads and verification. A successful login code and review of land evidence answer different questions.

The profile captures identity and location details including village, taluk and district. A farmer can have several parcels. Crop records attach to a parcel and represent cultivated area and seasonal information such as Kharif or Rabi. Land documents have database metadata and file storage keys. For implementation details see [farmer routes](../services/api/app/api/v1/farmer.py).

## 5. Crop insurance from draft to decision

1. A farmer begins a claim against registered farm records. The draft endpoint supports reading and saving the current farmer's work. Saving a draft leaves the case outside the submitted queue.
2. The submitted record captures policy and provider details, the incident, description and estimated loss. The API creates a claim number and an initial history entry with status `submitted`.
3. The farmer can attach evidence and retrieve documents. The API supports PDF, JPEG and PNG. Optional consent-based location metadata describes where an upload occurred. It cannot establish where or when the photograph was taken.
4. An officer can inspect the linked farmer and crop details, download evidence and mark documents `verified` or `rejected`. Document review and claim review have separate endpoints.
5. The officer can request a model assessment. The review schema accepts `under_review`, `more_information_required`, `approved` and `rejected`. These are allowed values, with no mandatory order implied here.
6. The farmer can retrieve claim details and history. The officer summary aggregates case statuses, estimated losses and risk bands. Estimated loss is a reported amount, distinct from an actual payout.

See [claim handlers](../services/api/app/api/v1/insurance.py) and [validation schemas](../services/api/app/schemas/insurance.py).

### How the risk score works

The explicit officer assessment endpoint builds five inputs. They are claimed loss, land area in acres, previous claim count, cultivated area divided by land area, and a flag for location evidence. It calls the saved classifier's `predict_proba`, multiplies the positive-class result by 100 and stores a rounded score and explanation. Weather and seasonal benchmarks do not appear in this feature list. Submission and scoring are separate API actions.

| Score | Model label | Officer summary |
|---|---|---|
| Below 30 | Low | Low |
| 30 to below 35 | Medium | Low |
| 35 to below 70 | Medium | Medium |
| 70 or above | High | High |

For example, a score of 32 appears as medium in the assessment and low in the aggregate report. Missing scores have a separate unassessed bucket. Align the cutoffs and test boundary values before relying on counts.

**The classifier uses synthetic training data.** Its score has no demonstrated interpretation as a real fraud probability. The [model implementation](../services/api/app/ml/claim_assessment.py) explicitly warns against rejecting claims on this basis. Real-world validation would require representative labeled cases, independent evaluation, calibration and a review of false positives across farmer groups.

## 6. Market data and forecasting

The [live mandi routes](../services/api/app/api/v1/mandi_live.py) use the configured data.gov.in AGMARKNET resource. Users can search commodities and narrow results by geography or market. Check the arrival date, market, grade, variety and price unit before comparing prices. Minimum and maximum describe the reported range. Modal price describes the most commonly reported trading price. A missing quantity should remain unavailable, never zero by assumption.

The stored-data routes cover commodity and mandi directories, price records, imports, synchronization, search, historical summaries and comparisons. A live feed result and the stored historical series may have different coverage. An empty search can reflect filters, source availability or missing records.

The forecasting dataset endpoint prepares historical features. The [training script](../services/api/app/ml/train_price_model.py) uses NumPy linear regression. The [tomato prediction handler](../services/api/app/api/v1/price_prediction.py) requires at least seven records, uses lagged prices and a seven-observation average, applies saved scaling and coefficients, and predicts for the day after the latest observation. Seven observations can span more than seven calendar days. The repository includes a tomato model and a claim classifier. Their presence establishes neither freshness nor predictive quality.

## 7. Weather, schemes and language assistance

**Weather.** The [weather handler](../services/api/app/api/v1/weather.py) supports an authenticated dashboard forecast using Open-Meteo. The integration audit describes a single location reading, profile-based geocoding fallback, current, hourly and daily data, and a ten-minute in-process cache. Check the returned location and freshness before interpreting a forecast for a parcel.

**Government programs.** The [scheme handler](../services/api/app/api/v1/schemes.py) builds a profile summary and a fixed catalog covering PMFBY crop insurance, PM-KISAN income support, Kisan Credit Card and PMKSY micro-irrigation. It returns match indicators, reasons, documents and portal links. These are application rules. The relevant authority determines eligibility and current benefits.

**Assistant.** The [query endpoint](../services/api/app/api/v1/assistant.py) routes supported requests to backend functions. The browser supports speech recognition and synthesis, navigation, conversational claim fields and media actions. A configured OpenAI-compatible service or Gemini can supplement responses. The earlier audit records that profile and claim tool results bypass external generation. Recheck data sharing before adding providers. Browser permissions and installed voices affect speech. The audit records twelve language catalogs and Urdu right-to-left support, with gaps in dynamic translations and page layout.

## 8. Data model and storage

| Domain | Tables | Relationship |
|---|---|---|
| Accounts | roles, users, otp_challenges, audit_logs | Users have roles. Challenges and audit entries track account activity. |
| Farm | farmer_profiles, land_records, land_documents, crop_seasons, crop_records | Profiles link users to parcels. Parcels have evidence and seasonal crop records. |
| Insurance | claim_drafts, insurance_claims, claim_documents, claim_status_history | Drafts preserve incomplete work. Submitted cases link evidence and decision history. |
| Markets | commodities, mandi_markets, market_prices | Price observations connect commodities and markets over time. |

The [database dictionary](KIG_REFERENCE.md#database-dictionary) lists columns, types and foreign keys. Back up the database and local files together. Restoring only PostgreSQL can leave document references without files. Existing uploads were excluded from this review. Model artifacts are separate from user evidence.

## 9. Local setup and operation

Use PowerShell from the repository root. Python 3.12.10 was available in the existing virtual environment. Use a Node version compatible with the installed Vite 8 package. Check its local engine declaration before relying on the older README prerequisite.

```powershell
# Create the environment only on a fresh checkout
if (!(Test-Path .venv)) { py -3.12 -m venv .venv }
.\.venv\Scripts\python.exe -m pip install -r services\api\requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

[Configuration](../services/api/app/core/config.py) reads the repository-root `.env`. Existing environment variables can take precedence. The [example](../.env.example) lists settings without requiring access to private values.

| Purpose | Settings to review |
|---|---|
| Database and session | DATABASE_URL, DB_DRIVER, JWT_SECRET_KEY, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES |
| Web origins | CORS_ALLOWED_ORIGINS, VITE_API_BASE_URL or VITE_API_URL in the web environment |
| Email verification | SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, SMTP_FROM_EMAIL, SMTP_USE_TLS, LOGIN_OTP_TTL_MINUTES, LOGIN_OTP_MAX_ATTEMPTS |
| Farmer SMS | SMS_PROVIDER, FAST2SMS_API_KEY, FAST2SMS_ROUTE, OTP_EXPIRY_MINUTES |
| Market feed | DATA_GOV_API_KEY, DATA_GOV_RESOURCE_ID |
| Optional assistant | KIG_LLM_PROVIDER, KIG_LLM_API_KEY, KIG_LLM_BASE_URL, KIG_LLM_MODEL or corresponding GEMINI settings |

Point the configuration at a dedicated development database. Inspect migration state before applying changes. The repository has ten migration scripts. An existing database initialized with metadata creation may need reconciliation with Alembic history.

```powershell
.\.venv\Scripts\python.exe -m alembic heads
.\.venv\Scripts\python.exe -m alembic current
# For a prepared development database
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir services/api --reload --host 127.0.0.1 --port 8000
```

In a second terminal from the root, use the existing installation or install dependencies on a fresh checkout.

```powershell
Set-Location apps\web
if (!(Test-Path node_modules)) { npm install }
npm run dev -- --host 127.0.0.1
```

Open [the web app](http://127.0.0.1:5173), [interactive API docs](http://127.0.0.1:8000/docs), [liveness](http://127.0.0.1:8000/api/v1/health/live) and [readiness](http://127.0.0.1:8000/api/v1/health/ready). The web API client defaults to port 8000. Set its base URL to the server origin.

### Setup issues to check

- The Vite configuration imports `@tailwindcss/vite`. The installed modules and lockfile contain it, while package.json omits that dependency and Tailwind CSS. Reconcile the manifest and lockfile and verify a clean install.
- Confirm role rows and the initial administrator exist. The file named `create_initial_admin.py` contains role-checking code and does not provide an administrator creation workflow.
- The root Docker Compose file is empty. The commands above describe local processes. A fresh installation, migration and deployment were not performed for this guide.

## 10. Verification and next steps

The application imported successfully and emitted OpenAPI for 66 distinct paths, 74 operations including the root, and 44 component schemas. SQLAlchemy exposed 16 tables. The generated [reference](KIG_REFERENCE.md) lists all operations and declared schemas. An unspecified response means OpenAPI provided no concrete shape. Consult the handler for dynamic responses and downloads.

Seven focused unit tests passed using the following command from the repository root.

```powershell
Push-Location services\api
..\..\.venv\Scripts\python.exe -m unittest discover -s tests
Pop-Location
```

Five cover Indian mobile number handling, console mode and mocked Fast2SMS outcomes. Two cover assistant navigation, claim field collection and media actions. This run excludes the separate app/tests directory and root market experiments. It did not exercise live SMS, SMTP, the database, external feeds, a browser, uploads or model inference.

The [12 December 2026 audit](KIG_FINAL_INTEGRATION_AUDIT.md) records earlier Neon migration, market feed and weather checks. Those observations are historical. Current credentials, deployed schema and provider availability remain unverified.

### Recommended acceptance checks

1. Reproduce a fresh install, provision roles and an administrator, then test all three login flows including expired codes and pending officer access.
2. Use two test farmers. Confirm that each can access only their own drafts, evidence and claim history. Check officer and admin boundaries separately.
3. Register multiple parcels, attach the required proofs, verify the farmer, add a crop, save and reopen a draft, submit a claim, request more information and record the final decision. Compare the farmer history with the officer report.
4. Exercise denied location permission, missing market rows, stale data, insufficient price history and unavailable assistant providers. Check Kannada speech and Urdu layouts on target devices.
5. Align risk thresholds, validate models independently and document model versions. Check file recovery, access logs and retention before storing real evidence in a deployed environment.
