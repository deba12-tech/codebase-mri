# Codebase MRI

Codebase MRI is a privacy-first, developer-centric software intelligence platform designed to diagnose codebase architectures like a medical MRI scanner. It maps directory coupling indexes, builds local developer learning roadmaps, assesses technical debt logs, and runs interactive impact simulations—all powered by **100% browser-local AI inference** running on ONNX WebAssembly.

---

## The Problem
As software systems scale, they accumulate hidden structural rot:
- **Architectural Drift**: Implicit couplings bypass defined layer boundaries (e.g. client views importing server db utils directly).
- **Onboarding Friction**: New developers spend days mapping complex directory relationships and tracing where logic resides.
- **Commit Fear**: Deleting or replacing a core utility risks breaking transitively connected upstream modules, resulting in regression cascades.
- **Privacy Tradeoffs**: Modern AI developer assistants require scanning codebases using external cloud APIs, violating enterprise security standards.

---

## The Solution
Codebase MRI provides static, deterministic, and local AI codebase diagnostics:
1. **Command Center**: A unified KPI cockpit summarizing repository health, stack statistics, and actionable refactoring tasks.
2. **Interactive Dependency Mapping**: A react-flow modular canvas illustrating client, server, database, and utility coupling zones.
3. **Local AI Roadmap Pipeline**: Client-side Transformers.js execution mapping module responsibilities and developer paths locally.
4. **MRI Health Diagnostics**: Weighted indicators rating architecture layer separations, cyclomatic file structures, and code health logs.
5. **Impact Simulator**: Upstream BFS dependency traversal simulating the regression radius of modifying, deleting, or replacing modules.

---

## Core Features

- **Ingestion Timeline Engine**: Pulsing timelines tracking `Connecting` $\rightarrow$ `Scanning` $\rightarrow$ `Mapping` $\rightarrow$ `AI Analysis` $\rightarrow$ `Calculating Health` operations.
- **Apple Liquid Glass UI**: Dark-mode console aesthetics combining Vercel-style typography and Linear-style panels.
- **Command Spotlight dialog**: Spotlight search (`⌘K` or `Ctrl+K`) for lightning-fast command palette triggers and workspace navigation.
- **Built-in Hackathon Demo Mode**: Built-in mock Next.js workspace options (`demo-repo`) allowing judges to simulate graph layouts, run simulations, and review findings instantly without API configurations or database keys.

---

## Privacy-First Local AI Approach

Unlike tools that transmit code snippets to external LLM providers (Gemini, OpenAI, or Claude), Codebase MRI executes all vector embeddings and classifier traversals locally inside the browser sandbox:
- **ONNX WebAssembly Pipeline**: Loads the lightweight `Xenova/all-MiniLM-L6-v2` (~23MB) NLP model directly into the browser Cache API.
- **Local Feature Extraction**: Performs tensor embeddings of directories and modules locally inside WebAssembly.
- **Zero-Data-Leakage**: Secure by design. Your codebase remains private and never leaves your local sandbox.

---

## System Architecture

Codebase MRI follows **Feature-Based Architecture** layout standards:

```
app/                      # Next.js App Router Page layouts
components/               # Shared global UI elements (Frosted panels, empty states)
features/
  ├── auth/               # User account authentication and Supabase middleware
  ├── repositories/       # Ingestion interfaces, GitHub integrations, and details
  ├── scanner/            # File structure compilers and statistics aggregators
  ├── architecture/       # Layer mapping engines and xyflow layout boards
  ├── intelligence/       # Transformers.js ONNX models and AI paths generator
  ├── health/             # MRI scores, Findings logs, and technical debt diagnostics
  └── simulator/          # Upstream BFS graph traversal impact calculators
lib/                      # Helper libraries, Supabase clients, and Demo Data mockups
providers/                # Next-themes, Supabase session providers
```

*For a detailed breakdown of codebase mechanics, pipelines, and schema designs, see our [System Architecture Documentation](docs/architecture.md).*

---

## Technology Stack

- **Framework**: Next.js 15 (App Router, Strict TypeScript)
- **Styling**: Tailwind CSS v4 (Curated sleek palettes, Apple Liquid Glass elements)
- **Local Inference**: Transformers.js (ONNX Runtime Web, WebAssembly)
- **Graphing**: @xyflow/react (React Flow nodes and layout boards)
- **Database**: Supabase PostgreSQL (Enable RLS, cascade triggers, indexes)
- **State/Forms**: React Hook Form, Zod

---

## Installation & Setup

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/your-username/codebase-mri.git
cd codebase-mri
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env.local` file at the project root matching `.env.example`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GITHUB_ACCESS_TOKEN=your-optional-github-token
```

### 4. Apply database schemas
Apply the migrations found inside `supabase/migrations/` sequentially, or let Supabase automatically track them.

### 5. Run local server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application console.

---

## Hackathon Demo Instructions

To experience the platform's features instantly without Supabase database configurations:
1. Load the login portal at `/login` and sign in (or click bypass).
2. Press **`⌘K`** (Mac) or **`Ctrl+K`** (Windows/Linux) to trigger the spotlight command palette.
3. Select **⚡ Hackathon Demo Mode** from the commands.
4. The dashboard will instantly load and populate all sub-sections (Blueprints, Roadmaps, Health MRI, Impact Simulator) for the mock `vercel/next.js` codebase.
5. In the top header of the Command Center, click **Simulate Scan Ingestion** to watch the scanning stages animate.

---

## Future Roadmap

- **Bidirectional Ingestion Hook**: Automated webhook ingestion runs triggered on GitHub Pull Requests.
- **Language support extension**: Static analyzers for Rust, Go, Python, and C++ directory trees.
- **Local LLM integrations**: WebLLM or local Llamafile server adapters to support natural language chatbot querying.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
