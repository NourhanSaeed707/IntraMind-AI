# IntraMind — AI Company Knowledge Assistant

A runnable learning-oriented full-stack MVP: Next.js App Router + shadcn/ui, NestJS, PostgreSQL + pgvector, LangChain, Gemini, Tavily, Docker Compose.

## Features
- Admin login (seeded credentials), protected admin/employee pages.
- Upload PDF/TXT/MD company documents; persist originals in `./storage`; extract, chunk, embed, and index into PostgreSQL/pgvector.
- Employee chat with company-document RAG, conversation persistence, source citations, and optional external Tavily research for Egyptian labour-law questions.
- Clear source separation: company policy vs external law/search; abstains when company documents do not support an answer.

## Free-tier setup
1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and (optionally) `TAVILY_API_KEY`.
2. Get Gemini API key from https://aistudio.google.com/app/apikey. Tavily currently lists a free Researcher tier (1,000 credits/month, no card): https://www.tavily.com/pricing.
3. Run `docker compose up --build`.
4. Open http://localhost:3000. Demo login: `admin@intramind.local` / `ChangeMe123!`.
5. Upload a company PDF at `/dashboard/documents/upload`, then ask questions at `/chat`.

No paid cloud services are required for local development. Gemini and Tavily free tiers have quotas and can change. If Tavily is not configured, internal-document RAG still works. PostgreSQL and uploaded files are persisted in Docker volumes/local storage.

## Routes
- `/login` login
- `/dashboard` admin overview
- `/dashboard/documents` document library
- `/dashboard/documents/upload` upload and index documents
- `/dashboard/chat` admin chat
- `/chat` employee assistant
- `/chat/history` conversation history
- `/admin/users` demo user administration placeholder
- `/admin/settings` configuration guidance

## Important legal and security notes
- Egypt's Labour Law No. 14 of 2025 is the current starting point; it entered into force 1 September 2025. The official gazette text is the controlling source. This app does **not** bundle the law as a complete legal database: it uses Tavily search results and should be configured to prefer official sources. Always verify legal advice with a qualified Egyptian labour lawyer and the official text.
- Do not upload confidential employee records to third-party model APIs without company approval. Gemini/Tavily requests leave your local machine.
- Demo authentication is intentionally simple and must be replaced before deployment. Add real user provisioning, password hashing, refresh-token rotation, rate limits, CSRF/CORS hardening, audit logs, malware scanning, file size limits, backups, and secrets management.
- For multi-tenant production, enforce `company_id` in every query and vector filter; the demo schema includes `company_id` as a starting point.
- This is an MVP scaffold, not a compliance-certified HR/legal product.

## Useful commands
- `docker compose up --build`
- `docker compose down`
- `docker compose down -v` (DESTROYS local database data)
- API health: http://localhost:4000/api/health

## How RAG works here
1. Upload: Nest receives a file and saves it under `storage/`.
2. Load: LangChain `PDFLoader` extracts page text (TXT/MD are read directly).
3. Split: `RecursiveCharacterTextSplitter` creates overlapping chunks.
4. Embed: Gemini `gemini-embedding-001` converts each chunk into a vector.
5. Store: PostgreSQL `document_chunks.embedding vector(768)` stores vectors and metadata.
6. Ask: embed the employee question and run cosine-distance retrieval with company filter.
7. Generate: Gemini receives retrieved excerpts and must cite chunk/document sources; if context is insufficient it says so.
8. Legal web research: for Egypt-law queries, Tavily is called as a separate external source and results are cited separately from company policy.
