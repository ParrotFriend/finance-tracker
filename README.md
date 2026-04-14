# Finance Tracker 💰

A comprehensive financial tracking web application built with React, Supabase, and deployed on Vercel. Track sales, expenses, orders, resellers, and manage multiple accounts with real-time balance updates.

## Features ✨

- **Sales & Expenses Tracking**: Record all income and expenditures with automatic date input and smart suggestions
- **Order Management**: Track purchase orders with status updates (pending, completed, cancelled)
- **Reseller Management**: Manage resellers with shipments and remittances tracking
- **Transfer Tracking**: Move money between accounts with automatic balance updates
- **Summary Dashboard**: View all accounts with real-time balance calculations and key metrics
- **Auto-Suggestions**: Smart autocomplete for customer names, descriptions, and more
- **Secure Authentication**: User-based access with Supabase Auth
- **Real-time Updates**: Live data synchronization across all tabs
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack 🛠️

- **Frontend**: React 18, Vite
- **Styling**: TailwindCSS with custom design system
- **Backend**: Supabase (PostgreSQL, Authentication, Real-time)
- **Deployment**: Vercel
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Project Structure 📁

```
finance-tracker/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Input.jsx       # Input with autocomplete
│   │   ├── Select.jsx      # Dropdown select
│   │   ├── Modal.jsx       # Modal dialog
│   │   └── Table.jsx       # Data table
│   ├── pages/              # Main application pages
│   │   ├── Login.jsx       # Authentication page
│   │   ├── Summary.jsx     # Dashboard with accounts
│   │   ├── SalesExpenses.jsx  # Sales/Expenses tracking
│   │   ├── Orders.jsx      # Order management
│   │   ├── Resellers.jsx   # Reseller management
│   │   └── Transfers.jsx   # Transfer tracking
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.js      # Authentication hook
│   │   ├── useData.js      # Data fetching hook
│   │   └── useSuggestions.js  # Autocomplete hook
│   ├── lib/
│   │   └── supabase.js     # Supabase client
│   ├── utils/
│   │   └── format.js       # Formatting utilities
│   ├── App.jsx             # Main app component
│   ├── main.jsx            # App entry point
│   └── index.css           # Global styles
├── supabase/
│   └── schema.sql          # Database schema
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Local Development Setup 🚀

### Prerequisites

- Node.js 16+ and npm installed
- A Supabase account (free tier works)
- Git installed

### Step 1: Clone or Download the Project

```bash
# If you have a git repository
git clone <your-repo-url>
cd finance-tracker

# Or if you downloaded as ZIP, extract and navigate to the folder
cd finance-tracker
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Supabase

1. **Create a Supabase Project**
   - Go to [https://supabase.com](https://supabase.com)
   - Click "New Project"
   - Fill in project details and wait for setup to complete

2. **Run the Database Schema**
   - In your Supabase dashboard, go to the SQL Editor
   - Click "New Query"
   - Copy the entire contents of `supabase/schema.sql`
   - Paste into the SQL editor and click "Run"
   - This creates all necessary tables, indexes, and security policies

3. **Get Your API Credentials**
   - Go to Project Settings → API
   - Copy the "Project URL" (looks like: `https://xxxxx.supabase.co`)
   - Copy the "anon public" key (long string starting with `eyJ...`)

### Step 4: Configure Environment Variables

1. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

2. Edit `.env` and add your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 5: Start the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Step 6: Create Your First Account

1. Click "Sign Up" on the login page
2. Enter your email and password (min 6 characters)
3. Check your email for confirmation (if email confirmation is enabled in Supabase)
4. Sign in with your credentials

## Deployment to Vercel 🌐

### Prerequisites for Deployment

- A GitHub account
- A Vercel account (free tier works)
- Your code pushed to a GitHub repository

### Step 1: Push Code to GitHub

1. Create a new repository on GitHub
2. Push your code:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/finance-tracker.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. **Connect to Vercel**
   - Go to [https://vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Environment Variables**
   - In the deployment settings, add environment variables:
   - Click "Add Environment Variable"
   - Add `VITE_SUPABASE_URL` with your Supabase URL
   - Add `VITE_SUPABASE_ANON_KEY` with your anon key

3. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete (2-3 minutes)
   - Your app will be live at `https://your-app.vercel.app`

### Step 3: Set Up Automatic Deployments

Vercel automatically deploys when you push to your main branch:

```bash
# Make changes to your code
git add .
git commit -m "Your commit message"
git push
```

Vercel will automatically rebuild and deploy your changes!

### Step 4: Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Follow the DNS configuration instructions

## Usage Guide 📖

### 1. Setting Up Accounts

- Go to the "Summary" tab
- Click "Add Account"
- Enter account name (e.g., "Cash", "GCash", "Bank Account")
- Enter initial balance
- Account balances update automatically based on transactions

### 2. Recording Sales & Expenses

- Go to "Sales & Expenses" tab
- Click "Add Transaction"
- Choose type (Sale or Expense)
- Select account
- Enter amount, description, and customer name
- Previous entries will appear as suggestions

### 3. Managing Orders

- Go to "Orders" tab
- Click "Add Order"
- Enter order details, supplier, and status
- Edit or update status as orders progress
- Pending orders appear in the Summary dashboard

### 4. Managing Resellers

- Go to "Resellers" tab
- Add resellers with initial balance
- Record shipments (increases reseller balance)
- Record remittances (decreases reseller balance, adds to account)
- Track each reseller's current balance

### 5. Transferring Between Accounts

- Go to "Transfers" tab
- Select source and destination accounts
- Enter amount and description
- Balances update automatically in both accounts

### 6. Viewing Summary

- Go to "Summary" tab
- See total cash on hand across all accounts
- View total sales, expenses, and net profit
- Check pending orders
- Monitor individual account balances

## Troubleshooting 🔧

### Common Issues

**Issue: "Missing Supabase environment variables"**
- Solution: Make sure `.env` file exists and contains correct values
- On Vercel: Check environment variables in project settings

**Issue: Database errors when inserting data**
- Solution: Verify the schema was run correctly in Supabase SQL editor
- Check that RLS policies are enabled

**Issue: Real-time updates not working**
- Solution: Check that Supabase Realtime is enabled in your project
- Go to Database → Replication → enable for your tables

**Issue: Authentication not working**
- Solution: Check Supabase Auth settings
- Verify email confirmation settings
- Check if email provider is configured (for production)

**Issue: Build fails on Vercel**
- Solution: Check build logs for specific errors
- Verify all dependencies are in package.json
- Ensure environment variables are set correctly

## Security Features 🔒

- **Row Level Security (RLS)**: Each user can only access their own data
- **Secure Authentication**: Passwords are hashed by Supabase
- **Environment Variables**: Sensitive keys are never exposed in code
- **HTTPS**: Vercel provides automatic SSL certificates

## Database Schema Overview 📊

- **accounts**: User payment accounts (Cash, GCash, Bank, etc.)
- **transactions**: Sales and expenses
- **orders**: Purchase orders with status tracking
- **resellers**: Reseller information and balances
- **shipments**: Items sent to resellers
- **remittances**: Payments received from resellers
- **transfers**: Money moved between accounts

All tables have:
- Automatic user_id assignment
- Row Level Security policies
- created_at and updated_at timestamps
- Foreign key relationships for data integrity

## Support & Feedback 💬

For issues or questions:
1. Check this README
2. Review Supabase documentation: https://supabase.com/docs
3. Review Vercel documentation: https://vercel.com/docs

## License 📄

This project is open source and available for personal and commercial use.

---

Built with ❤️ using React, Supabase, and Vercel
