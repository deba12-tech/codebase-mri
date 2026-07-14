# Codebase MRI - System Architecture & Data Flow

This document details the software architecture, data pipelines, local AI models, and database design systems of Codebase MRI.

---

## 1. System Architecture Overview

Codebase MRI operates as a **decentralized, browser-heavy static analysis platform**. By combining server-side repository metadata storage with browser-local WebAssembly tensor inference, the platform delivers private code insights without transmitting proprietary source files to third-party cloud AI vendors.

```mermaid
graph TD
    subgraph Browser Sandbox
        UI[Apple Liquid Glass UI]
        RF[React Flow Canvas]
        LocalAI[Transformers.js ONNX WebAssembly]
        Calc[Deterministic Health/Sim Calculators]
    end

    subgraph Server Layer
        SA[Next.js Server Actions]
        GH[GitHub REST API]
    end

    subgraph Database Layer
        Supabase[(Supabase PostgreSQL)]
    end

    UI -->|Navigate/Shortcuts| SA
    SA -->|Query Metadata| GH
    SA -->|Read/Write Reports| Supabase
    LocalAI -->|ONNX Features| UI
    Calc -->|MRI Scores & BFS Traversal| UI
    RF -->|Highlight Blast Radius| UI
```

---

## 2. Feature-Based Architecture

Codebase MRI separates boundary logic by feature modules inside the `features/` directory:

| Feature Module | Responsibilities | Core Files |
| :--- | :--- | :--- |
| **`auth`** | Supabase session tracking, sign-up, sign-in, and router middleware protection. | `providers/supabase-provider.tsx` |
| **`repositories`** | Import interfaces, Zod schema URL validations, and database inserts. | `features/repositories/actions.ts` |
| **`scanner`** | Recursive codebase folder tree compiling, file details drawer, and statistics. | `features/scanner/utils/scanner.ts` |
| **`architecture`** | Folder layer mapping (Client, API, DB, Helpers) and React Flow boards. | `features/architecture/components/architecture-canvas.tsx` |
| **`intelligence`** | ONNX WebAssembly loading, progress meters, and AI learning roadmaps. | `features/intelligence/services/generator.ts` |
| **`health`** | MRI score calculators, Findings severity weights, and debt logging. | `features/health/utils/calculator.ts` |
| **`simulator`** | Simulation controls, BFS upstream traversers, and risk alerts. | `features/simulator/utils/simulator.ts` |

---

## 3. Database Schema Layout

All database tables include cascading deletes to prevent orphaned rows and leverage Row Level Security (RLS) to enforce user isolation.

```
                  ┌─────────────────┐
                  │  repositories   │
                  └────────┬────────┘
                           │
         ┌─────────────────┼─────────────────┐
         ▼                 ▼                 ▼
┌────────────────┐ ┌───────────────┐ ┌───────────────┐
│repository_scans│ │  arch_maps    │ │ health_reports│
└────────────────┘ └───────────────┘ └───────────────┘
         │                 │                 │
         └─────────────────┼─────────────────┘
                           ▼
                  ┌─────────────────┐
                  │  intel_reports  │
                  └────────┬────────┘
                           ▼
                  ┌─────────────────┐
                  │ impact_reports  │
                  └─────────────────┘
```

---

## 4. End-to-End Data Ingestion Flow

The following sequence illustrates the pipeline from importing a new repository to generating Software Health ratings:

```mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant UI as Command Center UI
    participant SA as Server Actions
    participant GH as GitHub REST API
    participant DB as Supabase PostgreSQL
    participant AI as Local ONNX Engine

    Developer->>UI: Paste GitHub URL & Click Import
    UI->>SA: Trigger importRepositoryAction()
    SA->>GH: Fetch repository details (Stars, Forks, Owner)
    GH-->>SA: Returns Repository Metadata
    SA->>DB: Insert record to public.repositories
    DB-->>SA: Confirm insert
    SA-->>UI: Redirect to Repository detail view
    
    Developer->>UI: Click Run Codebase Scan
    UI->>SA: Trigger scanRepositoryAction()
    SA->>GH: Recursively fetch Repository Tree (Files, Sizes)
    GH-->>SA: Returns Tree payload
    SA->>DB: Insert Scan statistics and Tree to public.repository_scans
    DB-->>SA: Confirm insert
    
    Developer->>UI: Open Blueprints & Compile Map
    UI->>SA: Trigger generateArchitectureMapAction()
    SA->>DB: Retrieve scan file tree
    SA->>SA: Detect layers (Client, Backend, Database)
    SA->>DB: Insert node linkages to public.architecture_maps
    
    Developer->>UI: Open AI Intelligence & Compile
    UI->>AI: Load Xenova/all-MiniLM-L6-v2 ONNX Model
    AI-->>UI: Update model download progress bar
    UI->>AI: Extract semantic embeddings for module folders
    AI-->>UI: Return Local AI Onboarding Roadmap
    UI->>SA: Trigger saveIntelligenceReportAction()
    SA->>DB: Upsert to public.intelligence_reports
```

---

## 5. Local AI & Deterministic Diagnostics Pipelines

### Browser-based AI Roadmap Pipeline
1. **Model Retrieval**: Uses Transformers.js to retrieve `all-MiniLM-L6-v2` in ONNX format. The model is cached directly by the browser's Cache API for instant subsequent loads.
2. **Inference**: Performs mean-pooled WebAssembly tensor operations on the paths of identified codebase modules.
3. **Synthesis**: Classifies module directories (e.g. matching path tokens against semantic contexts) to build descriptions, responsibilities lists, and targeted developer onboarding tasks.

### Deterministic Health & Simulator calculations
- **Coupling BFS Traversal**: For impact simulation, the engine traverses the dependency graph upstream starting from the targeted node:
  $$\text{Queue} \leftarrow \text{Direct Dependents}$$
  $$\text{While } \text{Queue is not empty}:$$
  $$\quad n \leftarrow \text{Dequeue}$$
  $$\quad \text{If } n \text{ is not visited}:$$
  $$\quad\quad \text{Mark } n \text{ as Affected}$$
  $$\quad\quad \text{Enqueue upstream nodes depending on } n$$
- **Health MRI Scoring**: Weighted score calculations ensure that high directory nesting depth, excessive file sizes (>100KB), and missing licenses negatively impact the codebase score:
  $$\text{Health Rating} = 0.25 \cdot S_{Arch} + 0.25 \cdot S_{Comp} + 0.15 \cdot S_{Dep} + 0.20 \cdot S_{Maint} + 0.15 \cdot S_{Risk}$$
