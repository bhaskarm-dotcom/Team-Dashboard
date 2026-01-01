# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Create Environment File

Create a `.env.local` file in the root directory with the following content:

```env
PM_API_BASE_URL=https://whitelabeliqpm.whitelabeliq.net
PM_LOGIN_EMAIL=bhaskarm@whitelabeliq.com
PM_LOGIN_PASSWORD=Orbit@_2026
CACHE_TTL=300
```

**Note**: The workspace_id is automatically detected from the user API, so no manual configuration is needed.

**Important**: Replace the placeholder values with your actual login credentials. The system will automatically authenticate and manage tokens.

## Step 3: Run Development Server

```bash
npm run dev
```

The dashboard will be available at [http://localhost:3000](http://localhost:3000)

## Step 4: Test the Integration

1. Open the dashboard in your browser
2. Verify tasks are loading from your PM tool API
3. Test filtering and sorting functionality
4. Switch between table and grouped views

## Troubleshooting

### If tasks don't load:

1. **Check API URL**: Verify `PM_API_BASE_URL` is correct and accessible
2. **Check Login Credentials**: Ensure `PM_LOGIN_EMAIL` and `PM_LOGIN_PASSWORD` are correct
3. **Check Authentication**: Review server logs for authentication errors
4. **Check API Response Format**: The API should return tasks in this format:
   - Object with data array: `{data: [{task1}, {task2}, ...]}`
   - The workspace_id is automatically fetched from the user API

### If you need to customize the API response mapping:

Edit `lib/pm-api.ts` and modify the `transformTask` function to match your PM tool's API response structure.

## Next Steps

- Review the full [README.md](./README.md) for detailed documentation
- Customize the UI colors and styling in `tailwind.config.ts`
- Adjust cache TTL based on your needs
- Deploy to your preferred hosting platform

