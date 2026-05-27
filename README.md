# ArchiCode

ArchiCode is a small frontend application to design and validate software architecture components.

Features:
- Create, list and remove components
- Validate architectural rules (including circular dependency detection)
- Persist data to `localStorage`
- Zod-based validation for forms and architecture
- Clean separation between `core` (domain) and `infrastructure` (adapters)

Quick start

1. Install dependencies:

```fish
npm install
```

2. Start dev server:

```fish
npm run dev
```

Open `http://localhost:5173`.

Notes

- The project uses TypeScript `strict: true`.
- Domain logic is in `src/core`.
- Storage, validation and UI adapters are in `src/infrastructure`.
