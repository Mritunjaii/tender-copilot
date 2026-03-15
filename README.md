# Tender Intelligence Platform

AI-powered platform to discover tenders, analyze documents via OCR, and evaluate eligibility based on company profile.

---

## 🗂 Project Structure

```
tender/
├── backend/          # Node.js + Express + MongoDB API
└── frontend/         # Next.js + TailwindCSS UI
```

---

## ⚙️ Backend Setup

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure `.env`
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/tender_intelligence

# GST Verification API (URL: /check/{token}/{gstin})
GST_CHECK_BASE_URL=http://sheet.gstincheck.co.in/check
GST_TOKEN=your_actual_token_here       # ← FILL THIS IN

# OCR Pipeline Webhook
OCR_WEBHOOK_URL=https://n8n.brahmaastra.ai/webhook/ocr-pipeline

FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

> **GST API format:** `GET http://sheet.gstincheck.co.in/check/{token}/{gstin}`
> The service reads `data.nba` for business activities, `data.sts` for status, `data.pradr.adr` for address.

### 3. Run backend
```bash
npm run dev       # with nodemon (recommended)
npm start         # production
```

Backend runs at: `http://localhost:5000`
Health check: `http://localhost:5000/api/health`

---

## 🖥️ Frontend Setup

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Configure `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Run frontend
```bash
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## 📡 API Endpoints

| Method | Endpoint                     | Description              |
|--------|------------------------------|--------------------------|
| GET    | /api/health                  | Health check             |
| POST   | /api/users                   | Create company profile   |
| GET    | /api/users                   | Get all users            |
| GET    | /api/users/:id               | Get user by ID           |
| PUT    | /api/users/:id               | Update user              |
| POST   | /api/users/:id/verify-gst    | Verify GSTIN             |
| GET    | /api/tenders                 | Get all tenders (filterable) |
| POST   | /api/tenders                 | Create tender            |
| POST   | /api/tenders/seed            | Seed sample data         |
| GET    | /api/tenders/:id             | Get tender by ID         |
| POST   | /api/tenders/:id/process-ocr | Run OCR on document      |
| POST   | /api/evaluate-tender         | Full eligibility evaluation |
| GET    | /api/evaluations             | Get all evaluations      |

---

## 📊 Scoring Algorithm

| Criterion            | Points |
|----------------------|--------|
| Sector Match         | 40     |
| Experience Match     | 20     |
| Turnover Match       | 20     |
| Certification Match  | 10     |
| Mandatory Conditions | 10     |
| **Total**            | **100**|

**Recommendations:**
- ≥70 → Highly Eligible ✅
- ≥50 → Partially Eligible ⚠️
- <50  → Not Eligible ❌

---

## 🚀 Feature Flow

1. **Profile** — Enter company details, sectors, certifications
2. **Verify GST** — Calls GST API to confirm your GSTIN
3. **Browse Tenders** — Filter by sector, status, keyword
4. **Evaluate** — One click sends GST + OCR + scoring pipeline
5. **Results** — Score, breakdown, reasons, and full HTML report
