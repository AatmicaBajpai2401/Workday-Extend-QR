# 🚀 Deployment Guide - Secure Hosting with Environment Variables

This guide shows you how to deploy your Workday QR Integration to a free hosting platform using **environment variables** to keep your API credentials secure.

---

## 🔐 Why Environment Variables?

✅ **Security**: API keys are NOT stored in your code or GitHub  
✅ **Flexibility**: Easy to update credentials without changing code  
✅ **Best Practice**: Industry standard for production deployments  

---

## 📋 Required Environment Variables

You'll need to set these on your hosting platform:

| Variable Name | Description | Example |
|--------------|-------------|---------|
| `WORKDAY_ORCHESTRATION_URL` | Your Workday orchestration endpoint | `https://api.us.wcp.workday.com/orchestrate/v1/apps/...` |
| `WORKDAY_API_KEY` | Your Workday Bearer token | `eyJhbGciOiJSUzUxMiIsImtpZCI6...` |
| `WORKDAY_TENANT` | Your Workday tenant name | `wcpdev.wd101` |
| `WORKDAY_BUSINESS_OBJECT` | Business object name (optional) | `Employee Data` |
| `WORKDAY_TIMEOUT` | Request timeout in ms (optional) | `30000` |

---

## 🎯 Option 1: Deploy to Render.com (Recommended)

### Step 1: Push Your Code to GitHub

Your code is already on GitHub at:
**https://github.com/AatmicaBajpai2401/Workday-Extend-QR**

### Step 2: Create Render Account

1. Go to https://render.com
2. Click "Get Started for Free"
3. Sign up with GitHub (no credit card required)

### Step 3: Create New Web Service

1. Click "New +" → "Web Service"
2. Click "Connect account" to link GitHub
3. Select repository: `AatmicaBajpai2401/Workday-Extend-QR`
4. Click "Connect"

### Step 4: Configure Service

**Basic Settings:**
- **Name**: `workday-qr-integration` (or your choice)
- **Region**: Choose closest to you
- **Branch**: `main`
- **Root Directory**: Leave blank
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`

**Plan:**
- Select **"Free"** plan

### Step 5: Add Environment Variables

Scroll down to **"Environment Variables"** section and add:

```
WORKDAY_ORCHESTRATION_URL = https://api.us.wcp.workday.com/orchestrate/v1/apps/iltTrainingApp_mybkqw/orchestrations/LoadLearning/launch

WORKDAY_API_KEY = eyJhbGciOiJSUzUxMiIsImtpZCI6IjIwMjYtMDYtMDMifQ.eyJpc3MiOiJDXHUwMDNkVVMsU1RcdTAwM2RDQSxMXHUwMDNkUGxlYXNhbnRvbixPVVx1MDAzZERldmVsb3BtZW50LE9cdTAwM2RXb3JrZGF5LENOXHUwMDNkT0NUT1BBQVMiLCJhdXRoX3RpbWUiOjE3ODA0ODM4NjgsImF1dGhfdHlwZSI6IlBhYVMiLCJzeXNfYWNjdF90eXAiOiJOIiwic2NvcGUiOnsicmVnaW9uX2ZxZG4iOiJhcGkudXMud2NwLndvcmtkYXkuY29tIiwicmVnaW9uIjoic2N5bGxhOnVzIiwiY2xpZW50X2lkIjoiTUdWbFlXRXdZV1l0T0RSbE5pMDBObVE1TFdJMk56RXRNekZoWXpWak1tUTVaV1ZqIn0sInRva2VuVHlwZSI6IklkZW50aXR5Iiwic3ViIjoiQWF0bWljYS5CYWpwYWlAaWJtLmNvbSIsImF1ZCI6IndkIiwiZXhwIjoxNzgwNDg3NDY4LCJpYXQiOjE3ODA0ODM4NjgsImp0aSI6IjNtNGczOTN3bDh1M2k2ZmVpaW92MHFqZjFxOW11ZzRmcXc0b3Znd3F6bWh1ZGhnbDciLCJ0ZW5hbnQiOiJpYm1zcnZfd2NwZGV2MSJ9.IQNgJ4Wldd9k0Np_RP8B_Mo_VdHntbG9yKWZuNs6l9l27rC_H5CfcrJKIINj3i_AAUh5z_C69G12BjHqcBeSvavsHygmzIROVbtxznnjhvb1VcSH7XdRg_LGIF_AUtO81XgHmwHCzZyM1yEJclO1UjXLxz03Yb-CAr9nsiM2eO9j3N_GfNR1o9XkRgqi_Y-WnTfgDYOHEy5iZl7yU2CtplTsJBdXE9yyoGJCzxtf2J89JkaH1pABikkhNt7DQZ7c-NP5Ye2VvAgx7lk4fvcW0PKXaVUNx57PIvWVf_ZCsqwOVs9luW_jhScpWZ6IhacePIbRrVggczSIYlCBwSlWKQ

WORKDAY_TENANT = wcpdev.wd101

WORKDAY_BUSINESS_OBJECT = Employee Data

WORKDAY_TIMEOUT = 30000
```

**⚠️ Important:** Replace the values above with your actual credentials from `config/workday-config.json`

### Step 6: Deploy

1. Click "Create Web Service"
2. Wait 2-3 minutes for deployment
3. Your app will be live at: `https://workday-qr-integration.onrender.com`

### Step 7: Test Your Deployment

1. Visit your Render URL
2. Fill out the form
3. Submit and verify it works!

---

## 🎯 Option 2: Deploy to Railway.app

### Step 1: Create Railway Account

1. Go to https://railway.app
2. Sign up with GitHub (free $5 credit)

### Step 2: Deploy from GitHub

1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose: `AatmicaBajpai2401/Workday-Extend-QR`
4. Railway auto-detects Node.js and deploys

### Step 3: Add Environment Variables

1. Click on your deployed service
2. Go to "Variables" tab
3. Click "New Variable" and add each one:

```
WORKDAY_ORCHESTRATION_URL
WORKDAY_API_KEY
WORKDAY_TENANT
WORKDAY_BUSINESS_OBJECT
WORKDAY_TIMEOUT
```

4. Railway will automatically redeploy

### Step 4: Get Your URL

1. Go to "Settings" tab
2. Click "Generate Domain"
3. Your app is live at: `https://your-app.up.railway.app`

---

## 🎯 Option 3: Deploy to Vercel

### Step 1: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

Or use the web interface at https://vercel.com

### Step 2: Deploy via Web

1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "Add New..." → "Project"
4. Import: `AatmicaBajpai2401/Workday-Extend-QR`

### Step 3: Configure Environment Variables

1. In project settings, go to "Environment Variables"
2. Add all required variables
3. Click "Deploy"

---

## 📱 Update QR Codes for Production

After deployment, update your QR codes:

1. Note your production URL (e.g., `https://workday-qr-integration.onrender.com`)

2. Update `config/workday-config.json` locally:
```json
{
  "qrCode": {
    "baseUrl": "https://workday-qr-integration.onrender.com"
  }
}
```

3. Regenerate QR codes:
```bash
npm run generate-qr
```

4. Use the new QR codes for your demo!

---

## 🔄 Updating Your Deployment

### To Update Code:

```bash
git add .
git commit -m "Your update message"
git push origin main
```

Render/Railway will automatically redeploy!

### To Update Environment Variables:

1. Go to your hosting platform dashboard
2. Navigate to Environment Variables
3. Update the values
4. Service will automatically restart

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to Workday"

**Solution:** Check your environment variables:
- Verify `WORKDAY_API_KEY` is correct and not expired
- Ensure `WORKDAY_ORCHESTRATION_URL` is complete and correct

### Issue: "Application Error" on Render

**Solution:** 
- Check Render logs (click "Logs" tab)
- Verify all environment variables are set
- Ensure `npm start` command is correct

### Issue: Form submits but no data in Workday

**Solution:**
- Check server logs for API errors
- Verify your API token hasn't expired
- Test the orchestration endpoint directly

---

## 🔒 Security Best Practices

✅ **Never commit** `config/workday-config.json` to GitHub  
✅ **Always use** environment variables for production  
✅ **Rotate API keys** regularly  
✅ **Monitor logs** for unauthorized access  
✅ **Use HTTPS** only (automatic on Render/Railway/Vercel)  

---

## 📊 Free Tier Limitations

### Render.com Free Tier:
- ✅ 750 hours/month
- ⚠️ Sleeps after 15 min inactivity (30 sec wake-up)
- ✅ Automatic HTTPS
- ✅ Auto-deploy from GitHub

### Railway.app Free Tier:
- ✅ $5 credit/month (~500 hours)
- ✅ No sleep time
- ✅ Faster than Render
- ⚠️ Credit card required after trial

### Vercel Free Tier:
- ✅ Unlimited bandwidth
- ✅ 100 GB-hours/month
- ✅ Instant global CDN
- ✅ No sleep time

---

## 🎉 You're Done!

Your Workday QR Integration is now:
- ✅ Securely deployed
- ✅ Accessible via public URL
- ✅ Ready for your client demo
- ✅ Using industry best practices

**Demo URL:** Share your Render/Railway/Vercel URL with your client!

---

## 📞 Need Help?

- Check server logs on your hosting platform
- Review the main [SETUP-GUIDE.md](SETUP-GUIDE.md)
- Test locally first with `npm start`