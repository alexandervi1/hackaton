# Business IT — Plataforma de Experiencia del Colaborador

Hackathon ESPOCH | Equipo: Los Antigravedad

## Stack Tecnológico

| Componente | Tecnología |
|---|---|
| Backend | NestJS (Node.js 20+) |
| Frontend | React 18 + Vite |
| Base de Datos | PostgreSQL + PostGIS |
| Autenticación | Supabase Auth |
| ORM | Prisma |
| Infraestructura | Docker & Docker Compose |

## Estructura del Proyecto

```
Los-antigravity/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── modules/  # auth, users, roles, attendance, absences, locations, schedules
│   │   └── common/   # guards, decorators, filters, interceptors
│   └── prisma/       # schema, migrations, seed
├── frontend/         # React 18 SPA
│   └── src/
│       ├── pages/    # auth, dashboard, attendance, absences, admin
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── store/
│       ├── router/
│       └── utils/
├── infra/            # Docker, Nginx
└── docs/             # Documentación
```

## Setup

### Requisitos
- Node.js 20+
- Docker & Docker Compose
- pnpm (recomendado)

### Levantar el entorno completo
```bash
docker compose up -d
```

### Backend
```bash
cd backend
pnpm install
pnpm prisma migrate dev
pnpm start:dev
```

### Frontend
```bash
cd frontend
pnpm install
pnpm dev
```

## Equipo

| Nombre | Rol |
|---|---|
| Jefferson | Frontend |
| Alexander | Backend |
| Alejandro | Backend |
| Jordan | Infraestructura / BD |
