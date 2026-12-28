CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, full_name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'EMPLOYEE',
 company_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS documents (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), company_id UUID NOT NULL,
 title TEXT NOT NULL, original_name TEXT NOT NULL, storage_path TEXT NOT NULL,
 mime_type TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'PROCESSING', chunk_count INT NOT NULL DEFAULT 0,
 uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS document_chunks (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), company_id UUID NOT NULL,
 document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
 chunk_index INT NOT NULL, content TEXT NOT NULL, page_number INT,
 embedding vector(768) NOT NULL, metadata JSONB NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS document_chunks_company_idx ON document_chunks(company_id);
CREATE INDEX IF NOT EXISTS document_chunks_document_idx ON document_chunks(document_id);
CREATE INDEX IF NOT EXISTS document_chunks_embedding_idx ON document_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE TABLE IF NOT EXISTS conversations (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), company_id UUID NOT NULL,
 user_id UUID REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL DEFAULT 'New conversation',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS messages (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
 role TEXT NOT NULL, content TEXT NOT NULL, sources JSONB NOT NULL DEFAULT '[]', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Demo admin. Change this password immediately; seeded only when the database is first initialized.
INSERT INTO users(email,password_hash,full_name,role)
VALUES ('admin@intramind.local', '$2b$10$zfDELv1vzMoC/WL.IgJE2OBAKercvYjtE.PM0hCmPGyjen8jBwEfe', 'IntraMind Admin', 'ADMIN')
ON CONFLICT (email) DO NOTHING;
