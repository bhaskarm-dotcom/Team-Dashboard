# Team Task Visibility Dashboard

An open, read-only dashboard that displays all team task assignments in real-time. This dashboard provides full transparency of task ownership without requiring any user authentication.

## 🎯 Features

- **Open Access**: No login required - publicly accessible within the organization
- **Real-time Task Visibility**: View all tasks across the team with ownership, status, and priorities
- **Multiple Views**: 
  - Table view for comprehensive task listing
  - Grouped view by team member for workload visibility
- **Advanced Filtering**: Filter by team member, status, priority, and project
- **Smart Sorting**: Sort by due date, priority, or last updated
- **Auto-refresh**: Optional automatic refresh every 5 minutes
- **Caching**: Server-side caching (1-5 minutes) for optimal performance
- **Error Handling**: Graceful degradation with cached data fallback

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Caching**: In-memory cache with configurable TTL

### Security Model

- **Server-to-Server Authentication**: Bearer token authentication only between backend and PM tool API
- **No User Authentication**: Dashboard is publicly accessible (no login screen)
- **Token Security**: Bearer token stored in environment variables, never exposed to frontend
- **Read-Only**: All operations are read-only - no task modifications

### Architecture Flow

```
Frontend (Browser)
    ↓
Next.js API Routes (/api/tasks)
    ↓
PM Tool API (with Bearer Token)
    ↓
Cache Layer (1-5 min TTL)
    ↓
Response to Frontend
```

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager
- Access to PM Tool API with Bearer token

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# PM Tool API Configuration
PM_API_BASE_URL=https://whitelabeliqpm.whitelabeliq.net

# Login Credentials (for automatic authentication)
PM_LOGIN_EMAIL=your-email@example.com
PM_LOGIN_PASSWORD=your-password

# Cache Configuration (in seconds, default: 300 = 5 minutes)
CACHE_TTL=300
```

**Important**: 
- Never commit `.env.local` to version control. The `.env.example` file is provided as a template.
- The dashboard automatically logs in using the provided credentials and manages tokens securely.
- Tokens are stored server-side only and never exposed to the frontend.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

## 🔧 Configuration

### Authentication Flow

The dashboard uses automatic authentication:

1. **Automatic Login**: On first API request, the system automatically logs in using credentials from environment variables
2. **Token Management**: Access tokens are stored securely in server-side cache
3. **User Data Fetching**: The system fetches user data from `/api/v1/user` to get workspace_id dynamically
4. **Token Verification**: Before each API call, the system verifies the token is still valid using `/api/v1/user` endpoint
5. **Auto Re-authentication**: If a token expires or becomes invalid, the system automatically re-authenticates
6. **Error Handling**: If authentication fails, errors are thrown (no fallbacks)

**API Endpoints Used**:
- Login: `POST /api/v1/login` - Authenticates and retrieves access token
- User Data: `GET /api/v1/user` - Fetches user data including workspace_id and accessible workspaces
- Task Data: `POST /api/v1/dashboard/all-task` - Fetches tasks with dynamic workspace_id

### PM Tool API Integration

**Workspace ID Detection**: The dashboard automatically fetches the workspace_id from the user API (`/api/v1/user`) endpoint. This eliminates the need to manually configure workspace IDs in environment variables.

**Task Endpoint**: The dashboard uses `POST /api/v1/dashboard/all-task` with the following structure:
- Query parameters: `page=1&url_workspace_id={workspace_id}` (workspace_id is fetched dynamically)
- POST body: Contains filter parameters including accessible workspace IDs

The dashboard expects the PM tool API to return task data in this format:

```json
{
  "data": [
    {
      "id": "task-123",
      "title": "Task Name",
      "assignee": {...},
      "status": "In Progress",
      "priority": "High",
      "due_date": "2024-12-31",
      "project": {...},
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

The `lib/pm-api.ts` file contains transformation logic that maps the API response to the dashboard's Task interface. You may need to adjust the `transformTask` function based on your PM tool's actual API response structure.

### Status Normalization

The system automatically normalizes status values:
- `todo`, `to do` → `To Do`
- `progress`, `in progress` → `In Progress`
- `block`, `blocked` → `Blocked`
- `done`, `complete` → `Done`

### Priority Normalization

Priority values are normalized to:
- `urgent` → `Urgent`
- `high` → `High`
- `medium`, `normal` → `Medium`
- `low` → `Low`

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   └── tasks/
│   │       ├── route.ts          # GET /api/tasks
│   │       └── refresh/
│   │           └── route.ts      # POST /api/tasks/refresh
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main dashboard page
│   └── globals.css               # Global styles
├── components/
│   ├── TaskTable.tsx             # Table view component
│   ├── TaskGroupedView.tsx       # Grouped by member view
│   ├── Filters.tsx               # Filter and sort controls
│   ├── LoadingSpinner.tsx        # Loading state
│   └── ErrorMessage.tsx          # Error state
├── lib/
│   ├── auth.ts                   # Authentication service (login, token management)
│   ├── pm-api.ts                 # PM tool API integration
│   ├── cache.ts                  # Caching implementation
│   └── utils.ts                  # Utility functions
├── types/
│   └── task.ts                   # TypeScript type definitions
└── package.json
```

## 🎨 Features in Detail

### Filtering

- **Team Member**: Filter tasks by assignee
- **Status**: Filter by task status (To Do, In Progress, Blocked, Done)
- **Priority**: Filter by priority level (Low, Medium, High, Urgent)
- **Project**: Filter by project/client name

### Sorting

- **Due Date**: Sort by due date (ascending/descending)
- **Priority**: Sort by priority level
- **Last Updated**: Sort by last update timestamp

### Views

1. **Table View**: Comprehensive table showing all tasks with all columns
2. **Grouped View**: Tasks grouped by team member with collapsible sections and workload summary

### Auto-Refresh

Enable automatic refresh to keep data up-to-date. The dashboard will fetch fresh data every 5 minutes when enabled.

## 🔒 Security Best Practices

1. **Environment Variables**: Store sensitive credentials in `.env.local` (not committed to git)
2. **HTTPS**: Always use HTTPS in production
3. **Automatic Token Management**: Tokens are automatically refreshed when expired
4. **Server-Side Only**: Tokens are stored server-side only, never exposed to frontend
5. **Read-Only Permissions**: Ensure login credentials have read-only API permissions
6. **Network Restrictions**: Consider IP whitelisting for production (future enhancement)

## 🐛 Troubleshooting

### Authentication Issues

If you see authentication errors:
1. Verify `PM_API_BASE_URL` is correct (should be `https://whitelabeliqpm.whitelabeliq.net`)
2. Check `PM_LOGIN_EMAIL` and `PM_LOGIN_PASSWORD` are correct
3. Ensure the login API endpoint is accessible from your server
4. Check network connectivity and firewall rules
5. Review server logs for detailed error messages

### API Connection Issues

If you see "PM Tool API is currently unavailable":
1. Verify `PM_API_BASE_URL` is correct
2. Check login credentials are valid
3. Ensure the PM tool API is accessible from your server
4. Check network connectivity and firewall rules
5. The system will automatically retry authentication if tokens expire

### Empty Task List

If tasks are not appearing:
1. Verify the API response format matches expected structure
2. Check browser console for errors
3. Review `lib/pm-api.ts` transformation logic
4. Verify workspace_id is being fetched correctly from user API
5. Check server logs for API response structure

### Cache Issues

To force a cache refresh:
- Click the "Refresh" button in the dashboard
- Or call `POST /api/tasks/refresh` endpoint

## 📊 Performance

- **Page Load**: Optimized for < 2 seconds load time
- **Caching**: Server-side caching reduces API calls
- **Lazy Loading**: Components load efficiently
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub/GitLab
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Other Platforms

The application can be deployed to any Node.js hosting platform:
- AWS (Elastic Beanstalk, EC2, Lambda)
- Google Cloud Platform
- Azure
- DigitalOcean
- Heroku

## 🔮 Future Enhancements

- IP whitelisting for dashboard access
- Read-only password or access key
- Analytics dashboard (tasks per member, overdue tasks)
- CSV/Excel export functionality
- Slack integration for daily snapshots
- BugHerd integration

## 📝 License

This project is for internal use only.

## 🤝 Support

For issues or questions, please contact your development team.

---

**Built with ❤️ for team transparency and productivity**

