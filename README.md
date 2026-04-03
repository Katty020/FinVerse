# FinVerse: Finance Dashboard UI Assignment

A premium frontend-only finance product built with Next.js + TypeScript.

- Exclusive landing page
- Feature-complete finance dashboard
- Frontend role simulation (Viewer/Admin)
- Charts, insights, filtering, sorting, and polished UX

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Redux Toolkit + React Redux
- Recharts
- Framer Motion
- cmdk (command palette)

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Assignment Requirement Coverage

### 1) Dashboard Overview
Implemented:
- Summary cards: Total Balance, Income, Expenses, MoM Expense card
- Time-based visualization: 6-month balance trend area chart
- Categorical visualization: spending breakdown pie chart

### 2) Transactions Section
Implemented:
- Transaction list fields: Date, Amount, Category, Type, Description
- Filtering: search, category, type
- Sorting: date asc/desc, amount asc/desc
- Empty state for no results

### 3) Basic Role-Based UI
Implemented:
- Viewer mode: read-only data access
- Admin mode: add/edit/delete transactions + budget editing
- Role switcher in dashboard navbar for demonstration

### 4) Insights Section
Implemented:
- Highest spending category
- Monthly expense comparison vs previous month
- Spend-to-income ratio

### 5) State Management
Implemented with Redux Toolkit:
- Transactions data
- Filters
- Selected role
- Theme
- Budgets

Also includes localStorage persistence for:
- Transactions
- Role
- Theme
- Budgets

### 6) UI/UX Expectations
Implemented:
- Clean, premium fintech design
- Mobile-responsive layout and table overflow handling
- Loading skeletons for async mock API fetch
- Graceful empty/no-data states

## Selected Enhancements Implemented

- Dark mode toggle with persistence
- Mock API integration (simulated delay)
- Budget goals with progress bars and over-budget highlight
- CSV export for current filtered transactions
- Monthly comparison panel (bar chart)
- Command palette (`Ctrl/Cmd + K`) for quick actions

## Project Structure

```text
src/
	app/
		page.tsx                # Landing page
		dashboard/page.tsx      # Dashboard page
		dashboard/loading.tsx   # Skeleton loading route
		layout.tsx
		globals.css
	components/
		landing/LandingPage.tsx
		dashboard/DashboardPage.tsx
		providers/AppProviders.tsx
	store/
		store.ts
		hooks.ts
		dashboardSlice.ts
	lib/
		mockApi.ts
		mockData.ts
		analytics.ts
	types/
		finance.ts
```

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Notes

- This project is frontend-only by design for assignment evaluation.
- RBAC is simulated in UI only (no backend auth).
- Data is mocked and persisted in browser localStorage.
