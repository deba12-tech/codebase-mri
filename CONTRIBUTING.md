# Contributing to Codebase MRI

We welcome contributions from open-source developers to help expand codebase intelligence capabilities. Please review this guide to align your workflows with our development standards.

---

## Code of Conduct

Maintain professional, respectful communication. Be helpful to new contributors and keep discussions constructive and technically focused.

---

## Getting Started

1. **Fork the Repository**: Create a personal fork on GitHub.
2. **Setup Dev Environment**:
   ```bash
   git clone https://github.com/your-username/codebase-mri.git
   cd codebase-mri
   npm install
   ```
3. **Branch Naming Conventions**:
   - Features: `feat/feature-name`
   - Bug Fixes: `fix/bug-description`
   - Documentation: `docs/doc-topic`

---

## Coding Standards

To ensure a production-grade codebase, we enforce strict guidelines:

- **Strict TypeScript**:
  - Avoid using the `any` type. Define interfaces or types for all structures.
  - Keep parameters typed. Return typed payloads from Server Actions.
- **Feature-Based Architecture**:
  - Place code inside its matching domain under `features/<module>/` (e.g. `auth/`, `health/`, `simulator/`).
  - Do not create flat, monolithic utility files. Group helpers under `utils/` or `services/` within their respective modules.
- **Apple Liquid Glass CSS**:
  - Keep styling consistent with our dark frosted layouts using curated Tailwind CSS v4 variables.
  - Avoid inline styling. Rely on global token variables defined in `index.css`.
- **Base UI Constraints**:
  - Do not use the `asChild` property on shadcn/ui Dropdowns or Breadcrumbs (it triggers type errors). Use the `render` prop instead.

---

## Quality Gates

Before opening a Pull Request, verify that your changes compile successfully:

```bash
# Run ESLint validation checks
npm run lint

# Compile production bundle
npm run build
```

The production compiler must output 0 type errors, 0 lints, and 0 page generation failures.

---

## Pull Request Guidelines

1. **Atomic Commits**: Keep commits small and focus on a single feature or bug fix.
2. **Describe Changes**: Provide a clear summary explaining *why* the changes were introduced and what was verified.
3. **Update Documentation**: Update `README.md` or `docs/` if modifying ingestion pipelines or APIs.
