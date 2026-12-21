# KIG technical reference

From local OpenAPI and ORM metadata. Check handler dependencies for permissions and the deployed database for actual schema. An asterisk marks required API inputs.

## HTTP operations

| Method | Path | Action | Parameters and body | Success response |
|---|---|---|---|---|
| GET | `/` | Root |  | 200 unspecified |
| GET | `/api/v1/access/admin` | Admin Access |  | 200 unspecified |
| GET | `/api/v1/access/farmer` | Farmer Access |  | 200 unspecified |
| GET | `/api/v1/access/officer` | Officer Access |  | 200 unspecified |
| GET | `/api/v1/admin/audit-logs` | Get Audit Logs |  | 200 unspecified |
| GET | `/api/v1/admin/officers/pending` | Get Pending Officers |  | 200 UserResponse[] |
| PATCH | `/api/v1/admin/officers/{officer_id}/approve` | Approve Officer | officer_id\* | 200 UserResponse |
| PATCH | `/api/v1/admin/officers/{officer_id}/reject` | Reject Officer | officer_id\* | 200 UserResponse |
| POST | `/api/v1/assistant/query` | Query Assistant | AssistantRequest | 200 unspecified |
| POST | `/api/v1/auth/admin/login` | Start Admin Login | LoginRequest | 200 OTPStartResponse |
| POST | `/api/v1/auth/admin/login/verify` | Verify Admin Login | OTPVerifyRequest | 200 AuthResponse |
| POST | `/api/v1/auth/farmer/verification/confirm` | Confirm Farmer Verification | OTPVerifyRequest | 200 UserResponse |
| POST | `/api/v1/auth/farmer/verification/start` | Start Farmer Verification |  | 200 OTPStartResponse |
| POST | `/api/v1/auth/login` | Farmer Login | LoginRequest | 200 AuthResponse or OTPStartResponse or FarmerSMSOTPStartResponse |
| POST | `/api/v1/auth/login/verify` | Verify Officer Login | OTPVerifyRequest | 200 AuthResponse |
| GET | `/api/v1/auth/me` | Get My Profile |  | 200 CurrentUserResponse |
| PATCH | `/api/v1/auth/me/language` | Update My Language | LanguagePreferenceRequest | 200 UserResponse |
| POST | `/api/v1/auth/officers` | Create Officer Account | OfficerCreateRequest | 201 UserResponse |
| POST | `/api/v1/auth/password/forgot` | Start Password Reset | PasswordForgotRequest | 200 PasswordForgotResponse |
| POST | `/api/v1/auth/password/reset` | Reset Farmer Password | PasswordResetRequest | 200 unspecified |
| POST | `/api/v1/auth/register` | Farmer Register | FarmerRegisterRequest | 201 UserResponse |
| POST | `/api/v1/auth/register/complete` | Farmer Register Complete | Body_farmer_register_complete_api_v1_auth_register_complete_post | 201 UserResponse |
| POST | `/api/v1/auth/resend-otp` | Resend Farmer Sms Login | OTPResendRequest | 200 FarmerSMSOTPStartResponse |
| POST | `/api/v1/auth/verify-otp` | Verify Farmer Sms Login | OTPVerifyRequest | 200 AuthResponse |
| POST | `/api/v1/commodities` | Create Commodity | CommodityCreate | 201 CommodityResponse |
| GET | `/api/v1/commodities` | List Commodities | search, category, active_only | 200 CommodityResponse[] |
| GET | `/api/v1/commodities/{commodity_id}` | Get Commodity | commodity_id\* | 200 CommodityResponse |
| POST | `/api/v1/external-mandi/import` | Trigger Mandi Import | state, commodity | 200 unspecified |
| GET | `/api/v1/farmer/crops` | List Crops |  | 200 CropResponse[] |
| GET | `/api/v1/farmer/lands` | List Lands |  | 200 LandResponse[] |
| POST | `/api/v1/farmer/lands` | Add Land | LandCreate | 201 LandResponse |
| POST | `/api/v1/farmer/lands/{land_id}/crops` | Add Crop | land_id\*, CropCreate | 201 CropResponse |
| GET | `/api/v1/farmer/lands/{land_id}/documents/{document_id}/download` | Download Own Land Document | land_id\*, document_id\* | 200 unspecified |
| GET | `/api/v1/farmer/officer/verification/pending` | List Farmer Verification Queue |  | 200 unspecified |
| GET | `/api/v1/farmer/officer/verification/{farmer_user_id}/documents/{document_id}/download` | Download Farmer Verification Document | farmer_user_id\*, document_id\* | 200 unspecified |
| PATCH | `/api/v1/farmer/officer/verification/{farmer_user_id}/verify` | Verify Farmer Account | farmer_user_id\* | 200 unspecified |
| GET | `/api/v1/farmer/profile` | View Profile |  | 200 FarmerProfileResponse |
| PATCH | `/api/v1/farmer/profile` | Update Profile | FarmerProfileUpdate | 200 FarmerProfileResponse |
| GET | `/api/v1/forecasting/dataset` | Prepare Forecasting Dataset | commodity_id\*, market_id\*, start_date, end_date | 200 ForecastDatasetResponse |
| GET | `/api/v1/health/live` | Live |  | 200 unspecified |
| GET | `/api/v1/health/ready` | Ready |  | 200 unspecified |
| GET | `/api/v1/insurance/claim-draft` | Get Claim Draft |  | 200 unspecified |
| PUT | `/api/v1/insurance/claim-draft` | Save Claim Draft | ClaimDraftRequest | 200 unspecified |
| GET | `/api/v1/insurance/claims` | List My Claims |  | 200 ClaimResponse[] |
| POST | `/api/v1/insurance/claims` | Submit Claim | ClaimCreate | 201 ClaimResponse |
| GET | `/api/v1/insurance/claims/{claim_id}` | Get My Claim | claim_id\* | 200 ClaimResponse |
| POST | `/api/v1/insurance/claims/{claim_id}/documents` | Upload Claim Document | claim_id\*, Body_upload_claim_document_api_v1_insurance_claims__claim_id__documents_post | 201 unspecified |
| GET | `/api/v1/insurance/claims/{claim_id}/documents` | Get Claim Documents | claim_id\* | 200 unspecified |
| GET | `/api/v1/insurance/claims/{claim_id}/documents/{document_id}/download` | Farmer Download Claim Document | claim_id\*, document_id\* | 200 unspecified |
| GET | `/api/v1/insurance/claims/{claim_id}/history` | Get My Claim History | claim_id\* | 200 ClaimHistoryResponse[] |
| GET | `/api/v1/insurance/officer/claims` | List Officer Claims |  | 200 ClaimResponse[] |
| POST | `/api/v1/insurance/officer/claims/{claim_id}/assess` | Assess Insurance Claim | claim_id\* | 200 unspecified |
| GET | `/api/v1/insurance/officer/claims/{claim_id}/documents` | Officer Get Claim Documents | claim_id\* | 200 unspecified |
| GET | `/api/v1/insurance/officer/claims/{claim_id}/documents/{document_id}/download` | Officer Download Claim Document | claim_id\*, document_id\* | 200 unspecified |
| PATCH | `/api/v1/insurance/officer/claims/{claim_id}/documents/{document_id}/verify` | Verify Claim Document | claim_id\*, document_id\*, ClaimDocumentReviewRequest | 200 unspecified |
| GET | `/api/v1/insurance/officer/claims/{claim_id}/farmer-details` | Get Claim Farmer Details | claim_id\* | 200 unspecified |
| PATCH | `/api/v1/insurance/officer/claims/{claim_id}/review` | Review Claim | claim_id\*, ClaimReviewRequest | 200 ClaimResponse |
| GET | `/api/v1/insurance/officer/reports/summary` | Officer Reports Summary |  | 200 unspecified |
| POST | `/api/v1/mandi-markets` | Create Mandi Market | MandiMarketCreate | 201 MandiMarketResponse |
| GET | `/api/v1/mandi-markets` | List Mandi Markets | search, state, district, active_only | 200 MandiMarketResponse[] |
| GET | `/api/v1/mandi-markets/{mandi_id}` | Get Mandi Market | mandi_id\* | 200 MandiMarketResponse |
| POST | `/api/v1/mandi-sync/run` | Run Mandi Sync | state, commodity | 200 unspecified |
| GET | `/api/v1/mandi/commodities` | List Live Commodities | search | 200 unspecified |
| GET | `/api/v1/mandi/live-prices` | Get Live Mandi Prices | commodity\*, state, search, district, market, variety, date_from, date_to, period_days, limit | 200 unspecified |
| GET | `/api/v1/market-analytics/compare` | Compare Mandi Prices | commodity_id\*, state, district, start_date, end_date | 200 MandiPriceComparisonItem[] |
| GET | `/api/v1/market-analytics/history` | Get Price History | commodity_id\*, market_id\*, start_date, end_date | 200 MarketPriceHistoryItem[] |
| GET | `/api/v1/market-analytics/summary` | Get Price Summary | commodity_id\*, market_id\*, start_date, end_date | 200 MarketPriceSummary |
| GET | `/api/v1/market-price-search` | Search Market Prices | commodity, commodity_id, state, district, market_id, start_date, end_date | 200 FarmerMarketPriceResponse[] |
| POST | `/api/v1/market-prices` | Create Market Price | MarketPriceCreate | 201 MarketPriceResponse |
| GET | `/api/v1/market-prices` | List Market Prices | commodity_id, market_id, state, district, start_date, end_date | 200 MarketPriceResponse[] |
| GET | `/api/v1/market-prices/{price_id}` | Get Market Price | price_id\* | 200 MarketPriceResponse |
| GET | `/api/v1/price-prediction/tomato` | Predict Tomato Price | market_id\* | 200 unspecified |
| GET | `/api/v1/schemes/recommended` | Get Recommended Schemes |  | 200 unspecified |
| GET | `/api/v1/weather/current` | Current Weather | latitude, longitude | 200 unspecified |

## Database dictionary

PK means primary key. FK identifies the referenced column. Required columns disallow nulls.

### commodities

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| name | VARCHAR(100) | required, unique |
| category | VARCHAR(100) |  |
| unit | VARCHAR(30) | required |
| is_active | BOOLEAN | required |

### crop_seasons

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| name | VARCHAR(100) | required |
| year | INTEGER | required |
| start_date | DATE |  |
| end_date | DATE |  |
| created_at | DATETIME | required |

### mandi_markets

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| name | VARCHAR(200) | required |
| market_code | VARCHAR(50) | unique |
| state | VARCHAR(100) | required |
| district | VARCHAR(100) | required |
| village_or_city | VARCHAR(100) |  |
| is_active | BOOLEAN | required |

### roles

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| name | VARCHAR(30) | required, unique |
| description | VARCHAR(255) |  |

### market_prices

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| commodity_id | INTEGER | required, FK commodities.id |
| market_id | INTEGER | required, FK mandi_markets.id |
| price_date | DATE | required |
| min_price | FLOAT | required |
| modal_price | FLOAT | required |
| max_price | FLOAT | required |
| price_unit | VARCHAR(30) | required |
| source | VARCHAR(100) | required |
| created_at | DATETIME | required |

### users

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| role_id | INTEGER | required, FK roles.id |
| full_name | VARCHAR(150) | required |
| email | VARCHAR(255) | unique |
| phone_number | VARCHAR(20) | required, unique |
| password_hash | VARCHAR(255) | required |
| preferred_language | VARCHAR(10) | required |
| is_active | BOOLEAN | required |
| is_verified | BOOLEAN | required |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

### audit_logs

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| admin_id | INTEGER | required, FK users.id |
| target_user_id | INTEGER | required, FK users.id |
| action | VARCHAR(50) | required |
| details | TEXT |  |
| created_at | DATETIME | required |

### farmer_profiles

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| user_id | INTEGER | required, unique, FK users.id |
| father_or_guardian_name | VARCHAR(150) |  |
| village | VARCHAR(150) |  |
| taluk | VARCHAR(150) |  |
| district | VARCHAR(150) |  |
| state | VARCHAR(100) | required |
| postal_code | VARCHAR(10) |  |
| total_land_acres | NUMERIC(10, 2) |  |
| created_at | DATETIME | required |

### otp_challenges

| Column | Type | Constraints |
|---|---|---|
| id | VARCHAR(36) | PK, required |
| user_id | INTEGER | FK users.id |
| purpose | VARCHAR(32) | required |
| otp_digest | VARCHAR(64) | required |
| expires_at | DATETIME | required |
| failed_attempts | INTEGER | required |
| consumed_at | DATETIME |  |
| created_at | DATETIME | required |

### claim_drafts

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| farmer_id | INTEGER | required, FK farmer_profiles.id |
| draft_data | JSON | required |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

### land_records

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| farmer_id | INTEGER | required, FK farmer_profiles.id |
| survey_number | VARCHAR(100) |  |
| village | VARCHAR(150) | required |
| taluk | VARCHAR(150) | required |
| district | VARCHAR(150) | required |
| state | VARCHAR(100) | required |
| area_acres | NUMERIC(10, 2) | required |
| soil_type | VARCHAR(100) |  |
| irrigation_source | VARCHAR(100) |  |
| created_at | DATETIME | required |

### crop_records

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| land_id | INTEGER | required, FK land_records.id |
| season_id | INTEGER | FK crop_seasons.id |
| crop_name | VARCHAR(150) | required |
| crop_variety | VARCHAR(150) |  |
| sowing_date | DATE |  |
| expected_harvest_date | DATE |  |
| cultivated_area_acres | NUMERIC(10, 2) | required |
| status | VARCHAR(30) | required |
| created_at | DATETIME | required |

### land_documents

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| land_id | INTEGER | required, FK land_records.id |
| document_type | VARCHAR(50) | required |
| original_filename | VARCHAR(255) | required |
| storage_key | VARCHAR(500) | required |
| mime_type | VARCHAR(100) |  |
| uploaded_at | DATETIME | required |

### insurance_claims

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| claim_number | VARCHAR(50) | required, unique |
| farmer_id | INTEGER | required, FK farmer_profiles.id |
| crop_id | INTEGER | required, FK crop_records.id |
| policy_number | VARCHAR(100) |  |
| insurance_provider | VARCHAR(150) |  |
| incident_type | VARCHAR(100) | required |
| incident_description | TEXT |  |
| estimated_loss_amount | NUMERIC(12, 2) |  |
| status | VARCHAR(30) | required |
| ai_risk_score | NUMERIC(5, 2) |  |
| ai_assessment_summary | TEXT |  |
| submitted_at | DATETIME | required |
| updated_at | DATETIME | required |

### claim_documents

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| claim_id | INTEGER | required, FK insurance_claims.id |
| document_type | VARCHAR(100) | required |
| original_filename | VARCHAR(255) | required |
| storage_key | VARCHAR(500) | required |
| mime_type | VARCHAR(100) |  |
| upload_latitude | FLOAT |  |
| upload_longitude | FLOAT |  |
| upload_gps_accuracy_meters | FLOAT |  |
| upload_location_captured_at | DATETIME |  |
| upload_location_source | VARCHAR(30) |  |
| upload_location_consent | BOOLEAN | required |
| verification_status | VARCHAR(30) | required |
| verification_remarks | VARCHAR(1000) |  |
| verified_by_user_id | INTEGER | FK users.id |
| verified_at | DATETIME |  |
| uploaded_at | DATETIME | required |

### claim_status_history

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, required |
| claim_id | INTEGER | required, FK insurance_claims.id |
| previous_status | VARCHAR(30) |  |
| new_status | VARCHAR(30) | required |
| changed_by_user_id | INTEGER | FK users.id |
| remarks | TEXT |  |
| changed_at | DATETIME | required |

## API data shapes

See interactive API docs for validation limits.

### AssistantRequest

`question`\* (string), `language` (string)

### AuthResponse

`access_token`\* (string), `token_type` (string), `user`\* (UserResponse)

### Body_farmer_register_complete_api_v1_auth_register_complete_post

`registration`\* (string), `document_manifest`\* (string), `land_documents`\* (string[])

### Body_upload_claim_document_api_v1_insurance_claims__claim_id__documents_post

`document_type`\* (string), `file`\* (string), `upload_latitude` (number or null), `upload_longitude` (number or null), `upload_gps_accuracy_meters` (number or null), `upload_location_captured_at` (string or null), `upload_location_source` (string or null), `upload_location_consent` (boolean)

### ClaimCreate

`crop_id`\* (integer), `policy_number` (string or null), `insurance_provider` (string or null), `incident_type`\* (string), `incident_description` (string or null), `estimated_loss_amount` (number or string or null)

### ClaimDocumentReviewRequest

`verification_status`\* (string), `verification_remarks`\* (string)

### ClaimDraftRequest

`draft` (object or null)

### ClaimHistoryResponse

`id`\* (integer), `claim_id`\* (integer), `previous_status`\* (string or null), `new_status`\* (string), `changed_by_user_id`\* (integer or null), `remarks`\* (string or null), `changed_at`\* (string)

### ClaimResponse

`id`\* (integer), `claim_number`\* (string), `farmer_id`\* (integer), `crop_id`\* (integer), `policy_number`\* (string or null), `insurance_provider`\* (string or null), `incident_type`\* (string), `incident_description`\* (string or null), `estimated_loss_amount`\* (string or null), `status`\* (string), `ai_risk_score`\* (string or null), `ai_assessment_summary`\* (string or null), `submitted_at`\* (string), `updated_at`\* (string)

### ClaimReviewRequest

`status`\* (string), `remarks` (string or null)

### CommodityCreate

`name`\* (string), `category` (string or null), `unit` (string)

### CommodityResponse

`id`\* (integer), `name`\* (string), `category`\* (string or null), `unit`\* (string), `is_active`\* (boolean)

### CropCreate

`season_id` (integer or null), `crop_name`\* (string), `crop_variety` (string or null), `sowing_date` (string or null), `expected_harvest_date` (string or null), `cultivated_area_acres`\* (number or string), `status` (string)

### CropResponse

`id`\* (integer), `land_id`\* (integer), `season_id`\* (integer or null), `crop_name`\* (string), `crop_variety`\* (string or null), `sowing_date`\* (string or null), `expected_harvest_date`\* (string or null), `cultivated_area_acres`\* (string), `status`\* (string), `created_at`\* (string)

### CurrentUserResponse

`id`\* (integer), `full_name`\* (string), `email`\* (string or null), `phone_number`\* (string), `preferred_language`\* (string), `is_active`\* (boolean), `is_verified`\* (boolean), `role`\* (string)

### FarmerMarketPriceResponse

`commodity_id`\* (integer), `commodity_name`\* (string), `commodity_category`\* (string or null), `market_id`\* (integer), `market_name`\* (string), `state`\* (string), `district`\* (string), `village_or_city`\* (string or null), `price_date`\* (string), `min_price`\* (number), `modal_price`\* (number), `max_price`\* (number), `price_unit`\* (string), `source`\* (string)

### FarmerProfileResponse

`id`\* (integer), `user_id`\* (integer), `father_or_guardian_name`\* (string or null), `village`\* (string or null), `taluk`\* (string or null), `district`\* (string or null), `state`\* (string), `postal_code`\* (string or null), `total_land_acres`\* (string or null), `created_at`\* (string)

### FarmerProfileUpdate

`father_or_guardian_name` (string or null), `village` (string or null), `taluk` (string or null), `district` (string or null), `state` (string or null), `postal_code` (string or null)

### FarmerRegisterRequest

`full_name`\* (string), `phone_number`\* (string), `email` (string or null), `password`\* (string), `preferred_language` (string), `father_or_guardian_name` (string or null), `village` (string or null), `taluk` (string or null), `district` (string or null), `state` (string), `postal_code` (string or null)

### FarmerSMSOTPStartResponse

`otp_required` (boolean), `channel` (string), `role` (string), `challenge_id`\* (string), `masked_phone`\* (string), `message` (string)

### ForecastDatasetItem

`price_date`\* (string), `modal_price`\* (number), `day_of_week`\* (integer), `month`\* (integer), `lag_1`\* (number), `lag_7`\* (number), `rolling_mean_7`\* (number)

### ForecastDatasetResponse

`commodity_id`\* (integer), `market_id`\* (integer), `total_records`\* (integer), `usable_records`\* (integer), `sufficient_data`\* (boolean), `message`\* (string), `dataset`\* (ForecastDatasetItem[])

### HTTPValidationError

`detail` (ValidationError[])

### LandCreate

`survey_number` (string or null), `village`\* (string), `taluk`\* (string), `district`\* (string), `state` (string), `area_acres`\* (number or string), `soil_type` (string or null), `irrigation_source` (string or null)

### LandDocumentResponse

`id`\* (integer), `document_type`\* (string), `original_filename`\* (string), `mime_type`\* (string or null), `uploaded_at`\* (string)

### LandResponse

`id`\* (integer), `farmer_id`\* (integer), `survey_number`\* (string or null), `village`\* (string), `taluk`\* (string), `district`\* (string), `state`\* (string), `area_acres`\* (string), `soil_type`\* (string or null), `irrigation_source`\* (string or null), `created_at`\* (string), `documents` (LandDocumentResponse[])

### LanguagePreferenceRequest

`preferred_language`\* (string)

### LoginRequest

`phone_number`\* (string), `password`\* (string)

### MandiMarketCreate

`name`\* (string), `market_code` (string or null), `state`\* (string), `district`\* (string), `village_or_city` (string or null)

### MandiMarketResponse

`id`\* (integer), `name`\* (string), `market_code`\* (string or null), `state`\* (string), `district`\* (string), `village_or_city`\* (string or null), `is_active`\* (boolean)

### MandiPriceComparisonItem

`market_id`\* (integer), `market_name`\* (string), `state`\* (string), `district`\* (string), `average_modal_price`\* (number), `records_count`\* (integer), `price_unit`\* (string)

### MarketPriceCreate

`commodity_id`\* (integer), `market_id`\* (integer), `price_date`\* (string), `min_price`\* (number), `modal_price`\* (number), `max_price`\* (number), `price_unit` (string), `source` (string)

### MarketPriceHistoryItem

`price_date`\* (string), `min_price`\* (number), `modal_price`\* (number), `max_price`\* (number), `price_unit`\* (string)

### MarketPriceResponse

`id`\* (integer), `commodity_id`\* (integer), `market_id`\* (integer), `price_date`\* (string), `min_price`\* (number), `modal_price`\* (number), `max_price`\* (number), `price_unit`\* (string), `source`\* (string)

### MarketPriceSummary

`commodity_id`\* (integer), `market_id`\* (integer), `records_count`\* (integer), `average_modal_price`\* (number), `lowest_recorded_min_price`\* (number), `highest_recorded_max_price`\* (number), `price_unit`\* (string)

### OTPResendRequest

`challenge_id`\* (string)

### OTPStartResponse

`requires_otp` (boolean), `challenge_id`\* (string), `masked_email`\* (string), `message` (string)

### OTPVerifyRequest

`challenge_id`\* (string), `code`\* (string)

### OfficerCreateRequest

`full_name`\* (string), `phone_number`\* (string), `email`\* (string), `password`\* (string), `preferred_language` (string)

### PasswordForgotRequest

`phone_number`\* (string)

### PasswordForgotResponse

`challenge_id`\* (string), `message` (string)

### PasswordResetRequest

`challenge_id`\* (string), `code`\* (string), `new_password`\* (string)

### UserResponse

`id`\* (integer), `full_name`\* (string), `email`\* (string or null), `phone_number`\* (string), `preferred_language`\* (string), `is_active`\* (boolean), `is_verified`\* (boolean)

### ValidationError

`loc`\* (string or integer[]), `msg`\* (string), `type`\* (string), `input` (unspecified), `ctx` (object)
