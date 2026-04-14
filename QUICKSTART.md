# ⚡ Quick Start Guide

Get your Finance Tracker running in 5 minutes!

## 🎯 For Absolute Beginners

### What You'll Need:
- A computer with internet connection
- 15-20 minutes of time

### Step-by-Step:

#### 1️⃣ Extract the Files (1 minute)
- Unzip the `finance-tracker.zip` file
- You should see a folder called `finance-tracker`

#### 2️⃣ Create Supabase Account (3 minutes)
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with email or GitHub
4. Create a new project (name it anything)
5. Wait for it to finish setting up

#### 3️⃣ Set Up Database (2 minutes)
1. In Supabase, click "SQL Editor" on the left
2. Click "New Query"
3. Open file: `finance-tracker/supabase/schema.sql`
4. Copy EVERYTHING from that file
5. Paste into Supabase SQL Editor
6. Click "Run" (or press Ctrl+Enter)

#### 4️⃣ Get Your Keys (1 minute)
1. In Supabase, click Settings (gear icon)
2. Click "API"
3. Copy two things:
   - Project URL
   - anon public key

#### 5️⃣ Install Node.js (5 minutes - if not installed)
1. Go to https://nodejs.org
2. Download the LTS version
3. Install it (just click Next/Continue)
4. Restart your computer if asked

#### 6️⃣ Set Up Project (3 minutes)
1. Open Terminal (Mac/Linux) or Command Prompt (Windows)
2. Navigate to your folder:
   ```
   cd path/to/finance-tracker
   ```
3. Install packages:
   ```
   npm install
   ```
4. Create `.env` file:
   - Copy `.env.example` and rename it to `.env`
   - Open `.env` and paste your Supabase URL and key

#### 7️⃣ Start the App! (1 minute)
```bash
npm run dev
```

Open browser: http://localhost:3000

**🎉 Done!** Create an account and start tracking!

---

## 🚀 Deploy Online (Optional)

Want it accessible from anywhere?

### Using Vercel (Free):

1. Push code to GitHub
2. Go to https://vercel.com
3. Sign up with GitHub
4. Import your repository
5. Add environment variables (same as .env)
6. Click Deploy

**Done!** You'll get a URL like `https://your-app.vercel.app`

Full instructions in `DEPLOYMENT_GUIDE.md`

---

## 📱 First Time Using?

After logging in:

1. **Add Accounts** (Summary tab)
   - Click "Add Account"
   - Name: Cash, GCash, Bank, etc.
   - Enter starting balance

2. **Record a Sale** (Sales & Expenses tab)
   - Click "Add Transaction"
   - Type: Sale
   - Choose account
   - Enter amount and details

3. **Track Everything!**
   - Sales & Expenses
   - Orders from suppliers
   - Resellers
   - Money transfers

All your accounts update automatically!

---

## ❓ Need Help?

- Read `README.md` for full documentation
- Read `DEPLOYMENT_GUIDE.md` for deployment help
- Check browser console (F12) for errors

---

**Happy Tracking! 💰**
