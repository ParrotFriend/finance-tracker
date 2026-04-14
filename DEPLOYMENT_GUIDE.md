# 🚀 Complete Deployment Guide

This guide will walk you through deploying your Finance Tracker application from scratch.

## 📋 Table of Contents

1. [Setting Up Supabase](#1-setting-up-supabase)
2. [Local Development](#2-local-development)
3. [Deploying to Vercel](#3-deploying-to-vercel)
4. [Post-Deployment Setup](#4-post-deployment-setup)

---

## 1. Setting Up Supabase

### Step 1.1: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub (recommended) or email

### Step 1.2: Create a New Project

1. Click "New Project"
2. Fill in the details:
   - **Name**: finance-tracker (or any name you prefer)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose the closest to your location
   - **Pricing Plan**: Free tier is perfect to start
3. Click "Create new project"
4. Wait 2-3 minutes for the project to be ready

### Step 1.3: Set Up the Database

1. Once your project is ready, click on "SQL Editor" in the left sidebar
2. Click "New Query"
3. Open the file `supabase/schema.sql` from your project
4. Copy ALL the contents
5. Paste into the SQL editor
6. Click "Run" button (or press Cmd+Enter / Ctrl+Enter)
7. You should see "Success. No rows returned" - this is correct!

### Step 1.4: Get Your API Credentials

1. Click on the "Settings" icon (gear) in the left sidebar
2. Click "API" under Project Settings
3. You'll see two important values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: Long string starting with `eyJ...`
4. **IMPORTANT**: Keep these safe! You'll need them next

### Step 1.5: Configure Authentication (Optional)

1. Go to "Authentication" → "Providers"
2. Email is enabled by default
3. For production, consider:
   - Setting up email templates
   - Configuring SMTP settings for custom emails
   - Enabling email confirmation

---

## 2. Local Development

### Step 2.1: Install Node.js

1. Check if you have Node.js installed:
   ```bash
   node --version
   ```
2. If not installed, download from [https://nodejs.org](https://nodejs.org)
3. Choose the LTS version (recommended)
4. Install and verify: `node --version` (should show v16 or higher)

### Step 2.2: Set Up the Project

1. Open terminal/command prompt
2. Navigate to your project folder:
   ```bash
   cd path/to/finance-tracker
   ```

3. Install dependencies:
   ```bash
   npm install
   ```
   This will take 1-2 minutes to download all packages.

### Step 2.3: Configure Environment Variables

1. Create a `.env` file in the root directory:
   ```bash
   # On Mac/Linux:
   cp .env.example .env
   
   # On Windows:
   copy .env.example .env
   ```

2. Open `.env` in your text editor
3. Replace the values with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGc...your-actual-key
   ```

### Step 2.4: Start Development Server

1. Run the development server:
   ```bash
   npm run dev
   ```

2. You should see:
   ```
   VITE v5.x.x  ready in xxx ms

   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```

3. Open your browser and go to `http://localhost:3000`

### Step 2.5: Test the Application

1. Click "Sign Up"
2. Enter email: `test@example.com`
3. Enter password: `password123` (min 6 characters)
4. Click "Sign Up"
5. If email confirmation is disabled, you'll be logged in immediately
6. If enabled, check your email and confirm

**🎉 Success!** You're now running the app locally!

---

## 3. Deploying to Vercel

### Step 3.1: Push Code to GitHub

1. Create a new repository on GitHub:
   - Go to [https://github.com/new](https://github.com/new)
   - Repository name: `finance-tracker`
   - Make it Private or Public (your choice)
   - Click "Create repository"

2. Initialize git in your project (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Finance Tracker"
   ```

3. Connect to your GitHub repository:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/finance-tracker.git
   git branch -M main
   git push -u origin main
   ```

### Step 3.2: Create Vercel Account

1. Go to [https://vercel.com](https://vercel.com)
2. Click "Sign Up"
3. Choose "Continue with GitHub" (recommended)
4. Authorize Vercel to access your GitHub account

### Step 3.3: Import Your Project

1. Click "Add New..." → "Project"
2. Find your `finance-tracker` repository
3. Click "Import"

### Step 3.4: Configure Build Settings

Vercel should auto-detect these settings, but verify:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### Step 3.5: Add Environment Variables

**CRITICAL STEP:**

1. Expand "Environment Variables" section
2. Add the first variable:
   - **Name**: `VITE_SUPABASE_URL`
   - **Value**: Your Supabase project URL (from Step 1.4)
   - Click "Add"

3. Add the second variable:
   - **Name**: `VITE_SUPABASE_ANON_KEY`
   - **Value**: Your Supabase anon key (from Step 1.4)
   - Click "Add"

### Step 3.6: Deploy

1. Click "Deploy"
2. Wait 2-3 minutes for the build
3. You'll see a success screen with:
   - 🎉 Congratulations!
   - Your deployment URL: `https://finance-tracker-xxx.vercel.app`

4. Click "Visit" to see your live application!

---

## 4. Post-Deployment Setup

### Step 4.1: Test Your Live App

1. Visit your Vercel URL
2. Create a new account (different from local testing)
3. Try all features:
   - ✅ Create an account (Summary tab)
   - ✅ Add a sale transaction
   - ✅ Add an expense
   - ✅ Create an order
   - ✅ Add a reseller
   - ✅ Make a transfer

### Step 4.2: Set Up Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your domain (e.g., `finance.yourdomain.com`)
4. Follow DNS configuration instructions:
   - Add CNAME record pointing to `cname.vercel-dns.com`
   - Wait for DNS propagation (5-60 minutes)

### Step 4.3: Configure Supabase for Production

1. Go to your Supabase dashboard
2. Click "Authentication" → "URL Configuration"
3. Add your Vercel URL to:
   - **Site URL**: `https://your-app.vercel.app`
   - **Redirect URLs**: `https://your-app.vercel.app/**`

### Step 4.4: Enable Email Confirmations (Production)

For production, you should enable email confirmations:

1. In Supabase: "Authentication" → "Providers" → "Email"
2. Enable "Confirm email"
3. Set up SMTP settings:
   - Use SendGrid, Mailgun, or your email provider
   - Configure in "Project Settings" → "Auth" → "SMTP Settings"

### Step 4.5: Set Up Continuous Deployment

Already done! 🎉 Whenever you push to GitHub:

```bash
# Make changes to your code
git add .
git commit -m "Add new feature"
git push
```

Vercel automatically deploys your changes!

---

## 🔧 Common Issues & Solutions

### Issue: "Invalid JWT" or Authentication Errors

**Solution:**
1. Check that environment variables are set correctly in Vercel
2. Go to Vercel → Project Settings → Environment Variables
3. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Redeploy if you changed them

### Issue: Database Errors

**Solution:**
1. Verify schema.sql was run completely
2. Check Supabase SQL Editor for errors
3. Ensure RLS policies are enabled
4. Check user permissions

### Issue: Build Fails on Vercel

**Solution:**
1. Check build logs in Vercel dashboard
2. Common issues:
   - Missing environment variables
   - Syntax errors in code
   - Missing dependencies
3. Fix locally first, then push

### Issue: Real-time Updates Not Working

**Solution:**
1. In Supabase: "Database" → "Replication"
2. Enable Realtime for all tables
3. Redeploy your Vercel app

### Issue: Can't Sign Up/Login

**Solution:**
1. Check browser console for errors (F12)
2. Verify Supabase is accessible
3. Check authentication settings in Supabase
4. Ensure email confirmation is disabled (for testing)

---

## 📊 Monitoring Your App

### Vercel Analytics

1. In Vercel dashboard: "Analytics" tab
2. Monitor:
   - Page views
   - Performance
   - Errors

### Supabase Monitoring

1. In Supabase dashboard: "Reports" tab
2. Monitor:
   - Database size
   - API requests
   - Active users

---

## 🎓 Next Steps

1. **Customize**: Change colors, fonts, add your logo
2. **Features**: Add charts, reports, export to CSV
3. **Mobile**: Test and optimize for mobile devices
4. **Security**: Set up proper email confirmations
5. **Backup**: Export database regularly

---

## 📞 Getting Help

If you encounter issues:

1. Check this guide again
2. Review error messages carefully
3. Check browser console (F12)
4. Review Vercel deployment logs
5. Check Supabase logs

**Documentation:**
- Supabase: https://supabase.com/docs
- Vercel: https://vercel.com/docs
- React: https://react.dev

---

**🎉 Congratulations!** You've successfully deployed your Finance Tracker application!

Your app is now live and accessible from anywhere in the world. Share the URL with your team or clients!
