# AI Job Application Copilot

AI-powered tool that generates tailored resumes, cover letters, and application answers from your existing resume using a RAG (Retrieval-Augmented Generation) pipeline powered by Google Gemini and Qdrant vector search.

## Architecture

```mermaid
graph LR
    U[User Browser] --> FE[React Frontend<br/>Vite + nginx]
    FE -->|/api/*| BE[Node.js Backend<br/>Express]
    BE --> Q[Qdrant<br/>Vector DB]
    BE --> G[Gemini API<br/>Embeddings + Generation]
```

**How it works:**

1. User uploads a resume (PDF/DOCX/TXT)
2. Backend parses text → chunks it → embeds chunks via Gemini → stores in Qdrant
3. User pastes a job description
4. Backend embeds the JD → retrieves the most relevant resume chunks → sends them + JD to Gemini
5. Gemini generates tailored content as structured JSON (resume bullets, cover letter, Q&A, match score)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 6 |
| Backend | Node.js 22 + Express (ESM) |
| LLM | Google Gemini (`@google/genai`) |
| Vector DB | Qdrant (`@qdrant/js-client-rest`) |
| Validation | Zod |
| File Parsing | pdf-parse, mammoth |
| Containers | Docker + docker-compose |
| Orchestration | Kubernetes (target: AWS EKS) |
| CI/CD | GitHub Actions (OIDC → ECR → EKS) |

## Local Development (docker-compose)

### Prerequisites

- Docker Desktop installed and running
- A [Google AI Studio](https://aistudio.google.com/) API key

### Quick Start

```bash
# 1. Clone the repo
git clone <your-repo-url> && cd ai-job-application-copilot

# 2. Create backend .env from the template
cp backend/.env.example backend/.env
# Edit backend/.env and set GEMINI_API_KEY=<your-key>

# 3. Start all services
docker-compose up --build

# Frontend: http://localhost:8080
# Backend:  http://localhost:3001
# Qdrant:   http://localhost:6333/dashboard
```

### Running Without Docker

```bash
# Terminal 1 — start Qdrant (requires Docker)
docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant:v1.13.2

# Terminal 2 — backend
cd backend
cp .env.example .env  # edit and add your GEMINI_API_KEY
npm install
npm run dev

# Terminal 3 — frontend
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/upload-resume` | Upload resume (multipart, 8MB max). Returns `{ resumeId, filename, chunkCount }` |
| `POST` | `/api/generate-application` | Body: `{ resumeId, jobDescription }`. Returns tailored application content |
| `GET` | `/api/match-score` | Query: `resumeId`, `jobDescription`. Returns heuristic match score |
| `GET` | `/api/health` | Health check for k8s probes |

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | ✅ | — | Google AI API key |
| `GEMINI_EMBEDDING_MODEL` | | `text-embedding-004` | Embedding model name |
| `GEMINI_GENERATION_MODEL` | | `gemini-2.5-flash` | Generation model name |
| `QDRANT_URL` | | `http://localhost:6333` | Qdrant server URL |
| `QDRANT_COLLECTION` | | `resume_chunks` | Qdrant collection name |
| `PORT` | | `3001` | Backend server port |
| `NODE_ENV` | | `development` | Environment |
| `LOG_LEVEL` | | `info` | Logging level |
| `S3_BUCKET` | | — | Optional S3 bucket for resume backup |

## EKS Deployment Prerequisites

Before deploying to AWS EKS, ensure the following are set up:

- [ ] **EKS Cluster** created and `kubectl` configured
- [ ] **ACM Certificate** for your domain (update ARN in `k8s/ingress.yaml`)
- [ ] **EBS CSI Driver** addon installed (for Qdrant PVC with `gp3`)
- [ ] **Metrics Server** installed (required for HPA)
- [ ] **AWS Load Balancer Controller** installed (for ALB Ingress)
- [ ] **GitHub OIDC IAM Role** with ECR push + EKS access permissions
- [ ] **ECR Repositories** created: `job-copilot-backend`, `job-copilot-frontend`
- [ ] **GitHub Repository Variables** set:
  - `ECR_REGISTRY` — your ECR registry URL
  - `EKS_CLUSTER_NAME` — your EKS cluster name
  - `AWS_ROLE_ARN` — IAM role ARN for OIDC
- [ ] **Kubernetes Secret** updated with real values (see `k8s/secret.yaml`)
- [ ] **Domain + Route53** pointing to the ALB
- [ ] **(Optional)** S3 bucket for resume file backup

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/           # Environment config
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/        # Error handler, upload
│   │   ├── parsers/           # PDF, DOCX, TXT extractors
│   │   ├── rag/               # Embeddings, vector store, generator
│   │   ├── routes/            # Express routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Logger, chunker
│   │   └── server.js          # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/               # Fetch-based API client
│   │   ├── components/        # ResumeUpload, JobDescriptionForm, ResultsDisplay
│   │   ├── pages/             # HomePage, ResultsPage
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── k8s/                       # Kubernetes manifests
├── .github/workflows/         # CI/CD
├── docker-compose.yml
└── README.md
```

## License

MIT
