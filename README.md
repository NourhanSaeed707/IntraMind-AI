# 🧠 IntraMind AI

### Your Company's Knowledge, One Conversation Away.

IntraMind is an AI-powered company knowledge assistant that helps employees access internal company information, understand organizational policies, and get answers to work-related questions through natural language conversations.

Instead of manually searching through PDFs and documents, employees can simply ask questions and receive AI-generated answers grounded in relevant document content.

IntraMind also supports external knowledge retrieval for questions that require information beyond the uploaded company documents, including Egyptian labor law.

---

## ✨ What Is IntraMind?

IntraMind combines **Retrieval-Augmented Generation (RAG)** with Large Language Models (LLMs) to transform company documents into searchable knowledge.

It provides two main knowledge sources:

- 📚 **Internal Knowledge:** Upload company PDF documents, extract their content, generate embeddings, and retrieve relevant information when employees ask questions.
- 🌐 **External Knowledge:** Use Tavily search to retrieve information from external websites when a question requires information beyond the internal knowledge base.

Employees interact with the system through a chat interface instead of searching through documents manually.

### 🎯 Core Features

| Feature | Description |
|---|---|
| 📄 PDF Upload | Upload company documents and policies. |
| 🔍 Document Processing | Extract and split PDF content into smaller chunks. |
| 🧠 Embeddings Generation | Convert text chunks into numerical vector representations using Gemini. |
| 🗄️ Vector Storage | Store document embeddings and metadata in PostgreSQL with pgvector. |
| 💬 AI Chat | Ask natural language questions about company documents. |
| 🎯 Semantic Search | Retrieve relevant document chunks based on meaning rather than exact keyword matching. |
| 🌐 External Search | Retrieve external information using Tavily. |
| 🤖 AI Responses | Generate contextual answers using Google's Gemini models. |
| 🔐 Authentication | Provide authenticated access to the application. |
| 📚 Chat History | Access previous conversations. |
| ⚙️ Dashboard | Access the application's document and administrative interfaces. |

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| React | Building the user interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable UI components |

### Backend

| Technology | Purpose |
|---|---|
| NestJS | Backend framework and REST API |
| TypeScript | Type-safe backend development |
| PostgreSQL | Relational database |
| pgvector | Vector storage and similarity search |
| bcryptjs | Password hashing |
| Docker | Application containerization |
| Docker Compose | Running application services |

### AI & LLM Integration

| Technology | Purpose |
|---|---|
| LangChain | Building AI processing workflows and integrating AI components |
| Google Gemini | LLM for generating conversational answers |
| Gemini Embeddings (`gemini-embedding-001`) | Generating vector embeddings |
| Tavily | External web search |
| PDFLoader | Extracting text from PDF documents |
| RecursiveCharacterTextSplitter | Splitting documents into smaller chunks |
| PostgreSQL + pgvector | Storing and retrieving vector embeddings |

---

## 🧠 AI Concepts & Techniques

IntraMind implements several important AI engineering concepts.

### 1. 🤖 Large Language Models (LLMs)

An LLM is an AI model trained to understand and generate human language.

In IntraMind, Google's Gemini models are used to generate responses based on the user's questions and retrieved information.

### 2. 📚 Retrieval-Augmented Generation (RAG)

RAG combines information retrieval with language generation.

Instead of relying only on the knowledge learned during model training, the application retrieves relevant information from an external knowledge source and provides it to the LLM as context.

IntraMind uses RAG to answer questions using uploaded company documents.

### 3. 🔢 Text Embeddings

Embeddings convert text into numerical vectors that represent its semantic meaning.

IntraMind uses Google's `gemini-embedding-001` embedding model to convert document chunks and user queries into vectors.

This allows the system to identify semantically similar content even when the wording is different.

### 4. 🎯 Semantic Search

Traditional keyword search looks for matching words.

Semantic search focuses on the meaning of the query.

IntraMind uses pgvector and cosine distance to retrieve document chunks that are semantically relevant to the user's question.

### 5. ✂️ Document Chunking

Large documents are divided into smaller pieces called chunks.

IntraMind uses LangChain's `RecursiveCharacterTextSplitter` to split PDF content into manageable text segments.

This helps retrieve relevant sections without sending entire documents to the LLM.

### 6. 🌐 External Information Retrieval

Not every question can be answered using uploaded company documents.

IntraMind integrates Tavily to search external websites and retrieve information that can be used to answer questions outside the internal knowledge base.

### 7. 📝 Prompt Engineering

Prompt engineering involves designing instructions that guide an LLM's behavior.

IntraMind uses system and human messages to provide instructions, user questions, and retrieved context to Gemini.

### 8. 🔗 AI Orchestration with LangChain

LangChain provides integrations and abstractions for working with language models, document loaders, text splitters, and search tools.

It is used in IntraMind to connect the different components of the AI workflow.

---

## 🏗️ How IntraMind Works

### Document Ingestion Pipeline

When an administrator uploads a PDF, the application processes it and prepares its content for semantic retrieval.

1. 📤 The administrator uploads a PDF.
2. 📖 `PDFLoader` extracts the document's text.
3. ✂️ `RecursiveCharacterTextSplitter` divides the extracted text into smaller chunks.
4. 🔢 Gemini Embeddings converts each chunk into a vector.
5. 💾 PostgreSQL stores the chunks, embeddings, and associated metadata.
6. 📁 The original PDF is stored locally in the application's storage directory.

### RAG Question-Answering Pipeline

When an employee asks a question:

1. 💬 The employee submits a question through the chat interface.
2. 🔢 The question is converted into an embedding.
3. 🔍 The backend searches PostgreSQL using pgvector similarity search.
4. 📚 The most relevant document chunks are retrieved.
5. 📝 The retrieved context and user question are passed to Gemini.
6. 🤖 Gemini generates a contextual answer.
7. 💬 The answer is returned to the chat interface.

### External Search Pipeline

When a question requires external information:

1. 💬 The user submits a question.
2. 🌐 The backend invokes the Tavily search integration.
3. 🔎 Relevant external search results are retrieved.
4. 📝 The results are provided as context to the LLM.
5. 🤖 Gemini generates a response using the retrieved information.

---

## 🧩 Architecture Overview

The application follows a frontend/backend architecture.

| Layer | Responsibility |
|---|---|
| Next.js Frontend | User interface, authentication screens, dashboard, document management, and chat |
| NestJS Backend | REST APIs, authentication, document processing, AI orchestration, and chat handling |
| LangChain | PDF loading, text splitting, AI integrations, and external search integration |
| Gemini | Embedding generation and answer generation |
| Tavily | External web search |
| PostgreSQL | Persistent application data |
| pgvector | Vector similarity search |
| Local Storage | Original uploaded PDF files |
| Docker Compose | Running the application services |

**Docker Compose services:**

- `web` – Next.js frontend.
- `api` – NestJS backend.
- `postgres` – PostgreSQL database with the pgvector extension.

---

## 📂 Project Structure

The repository uses a monorepo structure with separate frontend and backend applications.

```text
IntraMind/
│
├── apps/
│   ├── api/                      # NestJS Backend
│   │   └── src/
│   │       ├── auth/             # Authentication
│   │       ├── users/            # User-related functionality
│   │       ├── documents/        # Document management
│   │       ├── chat/             # AI chat and RAG workflow
│   │       ├── ai/               # Gemini and AI integrations
│   │       └── database/         # Database configuration
│   │
│   └── web/                      # Next.js Frontend
│       ├── app/
│       ├── components/
│       └── ...
│
├── storage/                      # Uploaded original PDF files
│
├── docker-compose.yml            # Docker services configuration
├── package.json
├── package-lock.json
└── README.md
```

*Note: The structure above describes the main application areas; individual files and additional folders may vary in the repository.*

---

## 🚀 Getting Started

Follow these instructions to run IntraMind locally.

### 📋 Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) – JavaScript runtime.
- [Git](https://git-scm.com/) – Version control.
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) – Containerization.
- [Google AI Studio API Key](https://aistudio.google.com/apikey) – Gemini API access.
- [Tavily API Key](https://app.tavily.com/) – External search integration.

### 1. 📥 Clone the Repository

Open your terminal and run:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd IntraMind
```

### 2. ⚙️ Configure Environment Variables

Create the environment files required by the backend and frontend.

Use the existing environment examples in the repository if available:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Configure your API credentials and application settings.

The backend needs:

| Configuration | Description |
|---|---|
| Gemini API Key | Access to Google's Gemini models |
| Tavily API Key | Access to external search |
| Database Configuration | PostgreSQL connection settings |
| Application Port | NestJS API port |
| Authentication Configuration | JWT and authentication settings |

The frontend needs the backend API URL and its application configuration.

**Important:** Never commit `.env` files or expose API keys publicly.

### 3. 🐳 Start the Application with Docker

From the project root, run:

```bash
docker compose up --build -d
```

This builds and starts the configured services:

- PostgreSQL with pgvector.
- NestJS API.
- Next.js frontend.

Check running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

### 4. 🗄️ Access PostgreSQL

To access the PostgreSQL database inside Docker:

```bash
docker exec -it intramind-postgres psql -U intramind -d intramind
```

Check available tables:

```sql
\dt
```

Check the installed pgvector extension:

```sql
SELECT * FROM pg_extension WHERE extname = 'vector';
```

Exit PostgreSQL:

```sql
\q
```

### 5. 🌐 Access the Application

Once the containers are running, open the frontend using the port configured in Docker Compose.

The backend API is available using its configured API port.

---

## 💬 Application Pages

The application includes the following main routes:

| Route | Description |
|---|---|
| `/login` | User authentication |
| `/dashboard` | Main dashboard |
| `/dashboard/documents` | Document management |
| `/dashboard/documents/upload` | Upload company documents |
| `/dashboard/chat` | Dashboard chat interface |
| `/chat` | Chat interface |
| `/chat/history` | Previous conversations |
| `/admin/users` | User management interface |
| `/admin/settings` | Administrative settings interface |

---

## 🔌 API Endpoints

The main implemented API operations include:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload and process a PDF document |
| POST | `/api/chat` | Submit a question to the AI assistant |

### 📄 Upload a Document

```http
POST /api/documents/upload
```

Uploads a PDF document for ingestion and vector storage.

### 💬 Ask a Question

```http
POST /api/chat
```

Submits a question to the AI assistant, which retrieves relevant knowledge and generates a response.

*The request and response payloads depend on the corresponding DTOs implemented in the backend.*

---

## 🔍 Database & Vector Search

IntraMind uses PostgreSQL with the pgvector extension.

The database stores:

- 📄 Document information and metadata.
- 📝 Extracted document chunks.
- 🔢 Vector embeddings.
- 💬 Application conversation data.

The application uses PostgreSQL's vector similarity operators to retrieve relevant content.

For cosine-distance-based retrieval, the SQL operator is:

```sql
<=>
```

This operator calculates cosine distance between vectors when used with the appropriate vector index/operator configuration.

The smaller the cosine distance, the more similar the vectors are.

---

## 🧰 Important Libraries

| Package | Usage |
|---|---|
| `@nestjs/common` | NestJS core functionality |
| `pg` | PostgreSQL database connection |
| `pgvector` | Vector conversion and PostgreSQL integration |
| `@langchain/core` | LangChain core abstractions and messages |
| `@langchain/community` | PDF document loader |
| `@langchain/textsplitters` | Document chunking |
| `@langchain/google-genai` | Gemini model and embedding integration |
| `@langchain/tavily` | Tavily search integration |
| `bcryptjs` | Password hashing |

---

## 🎓 What This Project Demonstrates

IntraMind demonstrates practical implementation of AI-powered application development, including:

- Building a Retrieval-Augmented Generation (RAG) application.
- Integrating Large Language Models into a backend application.
- Generating and storing text embeddings.
- Implementing semantic search using vector databases.
- Processing and indexing PDF documents.
- Integrating external web search into an AI workflow.
- Using LangChain for AI component integration.
- Connecting Gemini models to a NestJS backend.
- Designing REST APIs for AI-powered applications.
- Working with PostgreSQL and pgvector.
- Containerizing a full-stack application using Docker Compose.

---

## 🔐 Security Notes

- API keys should be stored in environment variables.
- Passwords are hashed rather than stored as plain text.
- Database credentials should not be exposed to the frontend.
- Uploaded files should be validated before processing.
- Production deployments require properly enforced authorization and access isolation.

---

<img width="1788" height="979" alt="chat-intramind" src="https://github.com/user-attachments/assets/14747b0a-b3d8-49ce-92f5-3d6bdae1b3c3" />
<img width="1779" height="965" alt="documents-intramind" src="https://github.com/user-attachments/assets/fe3bab7d-e86e-4ffb-b107-6259d52621e4" />



Developed as a practical AI engineering project to explore the integration of modern LLM technologies, RAG architectures, vector databases, and full-stack development.

**IntraMind AI — Making Company Knowledge Accessible.** 🧠
