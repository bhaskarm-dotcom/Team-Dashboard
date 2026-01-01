

⸻

📄 Product Requirements Document (PRD)

Project: Open Team Task Visibility Dashboard

⸻

1. Purpose & Vision

Problem Statement

Tasks are managed inside a proprietary in-house project management tool. However:
	•	Team members cannot easily see all tasks across the team
	•	Ownership and workload distribution are not transparent
	•	There is no single, shared view of task assignments

Vision

Create an open, read-only dashboard that displays all task assignments in real time so anyone on the team can view:
	•	Who is assigned to what
	•	Current task status
	•	Priorities and deadlines

This dashboard is view-only, no login required, and does not modify task data.

⸻

2. Goals & Success Metrics

Goals
	•	Full transparency of task ownership
	•	Faster standups and planning discussions
	•	Reduced dependency on PM tool access for visibility

Success Metrics
	•	Team can identify task ownership in under 10 seconds
	•	Zero authentication friction for users
	•	No data write operations to PM system
	•	Dashboard adoption by entire team

⸻

3. Target Users

Users
	•	Team Members
	•	Team Leads
	•	Managers / Stakeholders (internal)

⚠️ No user authentication or role-based access is required

⸻

4. Scope

In Scope (MVP)
	•	Open-access dashboard (no login)
	•	Backend integration with proprietary PM tool
	•	Server-side Bearer token authentication to PM API
	•	Task listing, grouping, filtering, sorting

Out of Scope
	•	User authentication (SSO, login, roles)
	•	Task creation, editing, deletion
	•	Comments or task updates
	•	Notifications

⸻

5. Authentication & Security Model (Clarified)

Key Principle

👉 Authentication is ONLY between the dashboard backend and the project management software API

Dashboard Access
	•	Dashboard is publicly accessible within the organization
	•	No login screen
	•	No cookies or sessions
	•	No user identity tracking

⸻

API Authentication (Server-to-Server)
	•	The backend uses a static Bearer Token to authenticate with the proprietary PM tool
	•	Token is stored securely (env variable / secrets manager)
	•	Token is never exposed to frontend

Example API Request:

GET /api/tasks
Authorization: Bearer <PM_TOOL_TOKEN>

Security Constraints
	•	Frontend communicates ONLY with dashboard backend
	•	Backend proxies requests to PM tool
	•	Read-only API permissions
	•	HTTPS enforced

⸻

6. Functional Requirements

6.1 Task Data Fetching

Backend fetches task data from PM tool API using Bearer token.

Required Fields:
	•	Task ID
	•	Task Title
	•	Assigned Team Member
	•	Status (To Do / In Progress / Blocked / Done)
	•	Priority
	•	Due Date
	•	Project / Client
	•	Last Updated

⸻

6.2 Dashboard Views

A. All Tasks View (Default)
	•	Table or Kanban layout
	•	Shows all tasks across all team members

Columns:
	•	Task Name
	•	Assigned To
	•	Status
	•	Priority
	•	Due Date
	•	Project

⸻

B. Grouped by Team Member
	•	Tasks grouped by assignee
	•	Collapsible sections
	•	Quick workload visibility

⸻

6.3 Filters & Sorting

Filters:
	•	Team Member
	•	Status
	•	Priority
	•	Project

Sorting:
	•	Due Date
	•	Priority
	•	Last Updated

⸻

7. Non-Functional Requirements

Performance
	•	Page load ≤ 2 seconds
	•	API responses cached (e.g., 1–5 minutes)

Security
	•	Bearer token stored securely
	•	No frontend exposure of credentials
	•	Read-only API access
	•	Optional IP restriction for dashboard (future)

Reliability
	•	Graceful handling of API downtime
	•	User-friendly error states

⸻

8. UX Requirements
	•	Clean, simple, non-technical UI
	•	Clear ownership indicators
	•	Color-coded statuses
	•	Responsive design
	•	Auto-refresh or manual refresh option

⸻

9. Architecture Assumptions
	•	Proprietary PM tool exposes REST APIs
	•	Bearer token has sufficient read permissions
	•	Backend acts as a secure proxy
	•	Frontend never talks directly to PM tool

⸻

10. Risks & Mitigation

Risk	Mitigation
Token leakage	Backend-only storage
PM API downtime	Caching + fallback message
Large task volume	Pagination & lazy loading
Unauthorized public exposure	Optional network/IP restriction


⸻

11. Future Enhancements
	•	IP whitelisting
	•	Read-only password or access key
	•	Analytics (tasks per member, overdue)
	•	BugHerd integration (“resolved by X”)
	•	Slack daily snapshot
	•	CSV / Excel export

⸻

12. Definition of Done (MVP)
	•	✅ Dashboard loads without login
	•	✅ Backend authenticates successfully with PM tool
	•	✅ All tasks visible with correct ownership
	•	✅ Read-only enforced
	•	✅ Token never exposed client-side

⸻

Next things I can do for you:
	•	Backend API proxy architecture diagram
	•	Security checklist for open dashboards
	•	API contract spec (request/response)
	•	Notion-ready PRD
	•	Tech stack recommendation (Next.js, Node, caching strategy)
	•	Deployment checklist (internal tool best practices)

