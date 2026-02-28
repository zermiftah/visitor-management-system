# VMS Angular - Visitor Management System

Converted from React to Angular 17 with pure Tailwind CSS (via CDN).

## Project Structure

```
src/
├── app/
│   ├── app.component.ts        # Root component
│   ├── app.config.ts           # App config (providers)
│   ├── app.routes.ts           # Routes
│   ├── core/
│   │   └── auth.service.ts     # Auth service (localStorage)
│   ├── features/
│   │   ├── login/
│   │   │   └── login.component.ts
│   │   ├── sidebar/
│   │   │   └── sidebar.component.ts
│   │   ├── dashboard/
│   │   │   └── main-dashboard.component.ts
│   │   ├── visitor-list/
│   │   │   └── visitor-list.component.ts
│   │   └── visitor-request-form/
│   │       └── visitor-request-form.component.ts
│   └── shared/
│       └── components/
│           └── alert/
│               └── alert.component.ts
├── main.ts
├── index.html                  # Tailwind CDN loaded here
└── styles.css
```

## Routes

| Path | Component | Notes |
|------|-----------|-------|
| `/` | LoginComponent | |
| `/dashboard-visitor` | MainDashboardComponent | Auth required |
| `/visitor-list` | VisitorListComponent | Auth required |
| `/visitor-request-form` | VisitorRequestFormComponent | Public |
| `/visitor-request-form-security` | VisitorRequestFormComponent | Auth required |

## Setup

```bash
npm install
ng serve --port 4200
```

## API Base URL
All API calls point to: `http://172.16.200.26:5002/api`

## Notes
- Tailwind CSS loaded via CDN in `index.html`
- All components are standalone (Angular 17 style)
- Logic, design, and class names preserved exactly from React
- Not implemented (as requested): DeptList, SecurityList, DownloadInstaller
