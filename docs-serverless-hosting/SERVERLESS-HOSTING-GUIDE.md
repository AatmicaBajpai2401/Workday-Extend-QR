# Serverless Hosting Guide for Workday QR Integration

## Overview

This guide provides multiple solutions for hosting your HTML form **without maintaining a traditional server**. Your current setup requires a Node.js server running 24/7, but with serverless solutions, you only pay for actual usage and have zero server maintenance.

---

## 🎯 Google Forms Alternative (NO SERVER NEEDED!)

### Can you use Google Forms instead of HTML?

**YES! Google Forms is a completely serverless solution that requires NO server at all!**

### How it Works with Google Forms

```
User → QR Code → Google Form (hosted by Google)
                      ↓
              Google Sheets (data storage)
                      ↓
              Google Apps Script (automation)
                      ↓
              Workday Orchestration API
```

### ✅ Advantages of Google Forms

1. **100% Free** - No hosting costs ever
2. **Zero maintenance** - Google handles everything
3. **No server needed** - Completely serverless
4. **Built-in data validation**
5. **Automatic data storage** in Google Sheets
6. **Mobile-friendly** by default
7. **Easy to create** - No coding required for form
8. **Instant deployment** - Share link immediately

### ❌ Limitations of Google Forms

1. **Less customization** - Limited styling options
2. **Google branding** - Shows "Powered by Google"
3. **Requires Google Apps Script** - For Workday integration
4. **Script execution limits** - 6 min/execution, 90 min/day (free tier)
5. **No real-time validation** - Validation happens after submission
6. **Data stored in Google** - Privacy considerations

### 📋 Implementation with Google Forms

#### Step 1: Create Google Form

1. Go to https://forms.google.com
2. Click "Blank Form"
3. Add all your fields:
   - Course Name (Short answer)
   - Employee Name (Short answer)
   - Worker ID (Short answer)
   - Course ID (Short answer)
   - Manager (Short answer)
   - Employee ID (Short answer)
   - Location (Short answer)
   - Completion Date (Date)
   - Department (Short answer)
   - Course Status (Dropdown)
   - Manager WID (Short answer)
   - Status ID (Short answer)
   - Current Worker Designee (Short answer)
   - Current Worker Manager ID (Short answer)

4. Make fields required as needed
5. Click "Send" → Get shareable link

#### Step 2: Link to Google Sheets

1. In your form, click "Responses" tab
2. Click the Google Sheets icon
3. Create new spreadsheet
4. Form responses will automatically populate here

#### Step 3: Create Google Apps Script

1. In Google Sheets, go to **Extensions → Apps Script**
2. Delete default code and paste this:

```javascript
// Configuration - Store in Script Properties for security
const WORKDAY_CONFIG = {
  orchestrationUrl: 'YOUR_WORKDAY_ORCHESTRATION_URL',
  apiKey: 'YOUR_API_KEY',
  username: 'YOUR_USERNAME',
  password: 'YOUR_PASSWORD'
};

/**
 * Trigger function - runs when form is submitted
 */
function onFormSubmit(e) {
  try {
    // Get form response data
    const formData = e.namedValues;
    
    // Generate loadID with timestamp
    const now = new Date();
    const loadID = Utilities.formatDate(now, 'GMT', 'yyyyMMddHHmmss');
    
    // Build Workday orchestration payload
    const orchestrationPayload = {
      data: [{
        CourseName: formData['Course Name'][0],
        employeeName: formData['Employee Name'][0],
        workerID: formData['Worker ID'][0],
        CourseID: formData['Course ID'][0],
        manager: formData['Manager'][0],
        employeeID: formData['Employee ID'][0],
        location: formData['Location'][0],
        completionDate: formData['Completion Date'][0],
        department: formData['Department'][0],
        CourseStatus: formData['Course Status'][0],
        managerWID: formData['Manager WID'][0],
        status: formData['Status ID'][0],
        source: "from google form"
      }],
      loadID: loadID,
      currWorDes: formData['Current Worker Designee'][0],
      currWorManID: formData['Current Worker Manager ID'][0]
    };
    
    // Submit to Workday
    const response = submitToWorkday(orchestrationPayload);
    
    // Log success
    logSubmission(formData, response, 'SUCCESS');
    
  } catch (error) {
    // Log error
    logSubmission(formData, error.toString(), 'ERROR');
    
    // Send email notification on error (optional)
    sendErrorNotification(error);
  }
}

/**
 * Submit data to Workday Orchestration API
 */
function submitToWorkday(payload) {
  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + WORKDAY_CONFIG.apiKey
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  const response = UrlFetchApp.fetch(WORKDAY_CONFIG.orchestrationUrl, options);
  const responseCode = response.getResponseCode();
  const responseBody = response.getContentText();
  
  if (responseCode !== 200 && responseCode !== 201) {
    throw new Error('Workday API Error: ' + responseCode + ' - ' + responseBody);
  }
  
  return JSON.parse(responseBody);
}

/**
 * Log submission to separate sheet
 */
function logSubmission(formData, response, status) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let logSheet = ss.getSheetByName('Submission Log');
  
  // Create log sheet if it doesn't exist
  if (!logSheet) {
    logSheet = ss.insertSheet('Submission Log');
    logSheet.appendRow(['Timestamp', 'Status', 'Form Data', 'Workday Response']);
  }
  
  logSheet.appendRow([
    new Date(),
    status,
    JSON.stringify(formData),
    JSON.stringify(response)
  ]);
}

/**
 * Send error notification email (optional)
 */
function sendErrorNotification(error) {
  const recipient = 'admin@yourcompany.com'; // Change this
  const subject = 'Workday Form Submission Error';
  const body = 'Error submitting form to Workday:\n\n' + error.toString();
  
  MailApp.sendEmail(recipient, subject, body);
}

/**
 * Manual test function
 */
function testWorkdayConnection() {
  const testPayload = {
    data: [{
      CourseName: "Test Course",
      employeeName: "Test Employee",
      workerID: "TEST123",
      CourseID: "COURSE123",
      manager: "Test Manager",
      employeeID: "EMP123",
      location: "Test Location",
      completionDate: "2026-06-03",
      department: "Test Department",
      CourseStatus: "Completed",
      managerWID: "MGR123",
      status: "STATUS123",
      source: "test"
    }],
    loadID: "20260603120000",
    currWorDes: "Test Designee",
    currWorManID: "MGR456"
  };
  
  try {
    const response = submitToWorkday(testPayload);
    Logger.log('Success: ' + JSON.stringify(response));
  } catch (error) {
    Logger.log('Error: ' + error.toString());
  }
}
```

#### Step 4: Set Up Trigger

1. In Apps Script editor, click **Triggers** (clock icon)
2. Click **+ Add Trigger**
3. Configure:
   - Function: `onFormSubmit`
   - Event source: `From spreadsheet`
   - Event type: `On form submit`
4. Click **Save**
5. Authorize the script when prompted

#### Step 5: Secure Your Credentials

**Option A: Script Properties (Recommended)**

```javascript
// Store credentials securely
function setupCredentials() {
  const scriptProperties = PropertiesService.getScriptProperties();
  scriptProperties.setProperties({
    'WORKDAY_URL': 'your-orchestration-url',
    'WORKDAY_API_KEY': 'your-api-key',
    'WORKDAY_USERNAME': 'your-username',
    'WORKDAY_PASSWORD': 'your-password'
  });
}

// Retrieve in your script
const WORKDAY_CONFIG = {
  orchestrationUrl: PropertiesService.getScriptProperties().getProperty('WORKDAY_URL'),
  apiKey: PropertiesService.getScriptProperties().getProperty('WORKDAY_API_KEY')
};
```

#### Step 6: Generate QR Code

1. Get your Google Form link (e.g., `https://forms.gle/abc123`)
2. Use any QR code generator:
   - https://www.qr-code-generator.com
   - https://www.qrcode-monkey.com
   - Or use your existing `generate-qr.js` script
3. Print and distribute QR codes

#### Step 7: Test

1. Submit a test form response
2. Check Google Sheets for the response
3. Check "Submission Log" sheet for Workday API result
4. Verify data appears in Workday

### 🔒 Security with Google Forms

1. **Use Script Properties** for credentials (not hardcoded)
2. **Restrict form access** if needed (require sign-in)
3. **Enable response validation**
4. **Monitor submission logs**
5. **Set up email alerts** for errors

### 💰 Cost Comparison

| Solution | Setup Time | Monthly Cost | Maintenance |
|----------|------------|--------------|-------------|
| **Google Forms** | 30 min | $0 | None |
| **HTML + Netlify** | 1 hour | $0 (free tier) | Minimal |
| **HTML + Vercel** | 1 hour | $0 (free tier) | Minimal |
| **Current Server** | N/A | $5-50 | High |

### 📊 Google Forms vs Custom HTML

| Feature | Google Forms | Custom HTML |
|---------|--------------|-------------|
| **Cost** | Free forever | Free (with limits) |
| **Setup Time** | 30 minutes | 1-2 hours |
| **Customization** | Limited | Full control |
| **Branding** | Google branding | Your branding |
| **Mobile-Friendly** | Yes | Yes |
| **Data Storage** | Google Sheets | Your choice |
| **Server Required** | **NO** | **NO** (with serverless) |
| **Maintenance** | Zero | Minimal |
| **Execution Limits** | 6 min/execution | Varies by platform |

### 🎯 When to Use Google Forms

**Use Google Forms if:**
- ✅ You want zero setup/maintenance
- ✅ Budget is $0
- ✅ Basic form styling is acceptable
- ✅ You're okay with Google branding
- ✅ You need quick deployment
- ✅ You want built-in data storage

**Use Custom HTML if:**
- ✅ You need custom branding
- ✅ You want full design control
- ✅ You need complex validation
- ✅ You want professional appearance
- ✅ You need custom workflows

### 🚀 Quick Start: Google Forms (5 Steps)

1. **Create form** at forms.google.com (10 min)
2. **Link to Sheets** (1 min)
3. **Add Apps Script** (10 min)
4. **Set up trigger** (2 min)
5. **Generate QR code** (2 min)

**Total time: ~25 minutes**
**Total cost: $0**
**Server needed: NO**


---

## 🎯 The Challenge

Your current architecture:
- HTML form (`public/index.html`) needs to be accessible via URL/QR code
- Form submits data to backend server (`server/mcp-server.js`)
- Backend authenticates with Workday and submits data via orchestration API
- **Problem:** Requires a server running continuously

---

## ✅ Solution 1: Netlify + Serverless Functions (RECOMMENDED)

### Why Netlify?
- ✅ **100% Free** for most use cases (125K requests/month)
- ✅ **Zero server maintenance**
- ✅ **Automatic HTTPS/SSL**
- ✅ **Global CDN** for fast loading
- ✅ **Easy deployment** (drag & drop or CLI)
- ✅ **Built-in form handling**

### Architecture
```
User → QR Code → HTML Form (Netlify CDN)
                      ↓
              Netlify Function (serverless)
                      ↓
              Workday Orchestration API
```

### Implementation Steps

#### Step 1: Project Structure
```
workday-qr-integration/
├── public/
│   └── index.html              # Your existing form
├── netlify/
│   └── functions/
│       └── submit.js           # New serverless function
├── netlify.toml                # Netlify configuration
└── package.json
```

#### Step 2: Create Netlify Function

Create `netlify/functions/submit.js`:

```javascript
const axios = require('axios');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse form data
    const formData = JSON.parse(event.body);

    // Workday configuration (use environment variables)
    const workdayConfig = {
      orchestrationUrl: process.env.WORKDAY_ORCHESTRATION_URL,
      apiKey: process.env.WORKDAY_API_KEY,
      username: process.env.WORKDAY_USERNAME,
      password: process.env.WORKDAY_PASSWORD
    };

    // Prepare Workday payload
    const workdayPayload = {
      data: [{
        CourseName: formData.courseName,
        employeeName: formData.employeeName,
        workerID: formData.workerID,
        CourseID: formData.courseID,
        manager: formData.manager,
        employeeID: formData.employeeID,
        location: formData.location,
        completionDate: formData.completionDate,
        department: formData.department,
        CourseStatus: formData.courseStatus,
        managerWID: formData.managerWID,
        status: formData.status,
        source: "from html form"
      }],
      loadID: formData.loadID,
      currWorDes: formData.currWorDes,
      currWorManID: formData.currWorManID
    };

    // Submit to Workday
    const response = await axios.post(
      workdayConfig.orchestrationUrl,
      workdayPayload,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${workdayConfig.apiKey}`
        },
        timeout: 30000
      }
    );

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        message: 'Data submitted successfully',
        workdayResponse: response.data
      })
    };

  } catch (error) {
    console.error('Submission error:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  }
};
```

#### Step 3: Create Netlify Configuration

Create `netlify.toml`:

```toml
[build]
  publish = "public"
  functions = "netlify/functions"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[functions]
  node_bundler = "esbuild"
```

#### Step 4: Update HTML Form

Modify `public/index.html` - change the fetch URL (line 298):

```javascript
// OLD:
const response = await fetch('/api/submit', {

// NEW:
const response = await fetch('/.netlify/functions/submit', {
```

#### Step 5: Deploy to Netlify

**Option A: Netlify CLI (Recommended)**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize site
netlify init

# Set environment variables
netlify env:set WORKDAY_ORCHESTRATION_URL "your-url"
netlify env:set WORKDAY_API_KEY "your-api-key"
netlify env:set WORKDAY_USERNAME "your-username"
netlify env:set WORKDAY_PASSWORD "your-password"

# Deploy
netlify deploy --prod
```

**Option B: Drag & Drop**

1. Go to https://app.netlify.com/drop
2. Drag your project folder
3. Set environment variables in Site Settings → Environment Variables
4. Done!

**Option C: GitHub Integration**

1. Push code to GitHub
2. Connect repository to Netlify
3. Auto-deploys on every push

#### Step 6: Update QR Code

After deployment, Netlify gives you a URL like:
- `https://your-site-name.netlify.app`

Update your QR code to point to this URL.

### Pricing
- **Free Tier:** 125,000 requests/month, 100GB bandwidth
- **Pro Tier ($19/month):** 1M requests/month, 400GB bandwidth
- **For most use cases, FREE tier is sufficient**

---

## ✅ Solution 2: Vercel + Serverless Functions

### Why Vercel?
- ✅ **Free tier** (100GB bandwidth, 100 serverless function invocations/day)
- ✅ **Excellent performance**
- ✅ **Easy GitHub integration**
- ✅ **Automatic HTTPS**

### Implementation Steps

#### Step 1: Project Structure
```
workday-qr-integration/
├── public/
│   └── index.html
├── api/
│   └── submit.js              # Vercel serverless function
└── vercel.json                # Vercel configuration
```

#### Step 2: Create Vercel Function

Create `api/submit.js`:

```javascript
const axios = require('axios');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const formData = req.body;

    // Workday configuration from environment variables
    const workdayConfig = {
      orchestrationUrl: process.env.WORKDAY_ORCHESTRATION_URL,
      apiKey: process.env.WORKDAY_API_KEY
    };

    // Prepare and submit to Workday
    const workdayPayload = {
      data: [{
        CourseName: formData.courseName,
        employeeName: formData.employeeName,
        workerID: formData.workerID,
        CourseID: formData.courseID,
        manager: formData.manager,
        employeeID: formData.employeeID,
        location: formData.location,
        completionDate: formData.completionDate,
        department: formData.department,
        CourseStatus: formData.courseStatus,
        managerWID: formData.managerWID,
        status: formData.status,
        source: "from html form"
      }],
      loadID: formData.loadID,
      currWorDes: formData.currWorDes,
      currWorManID: formData.currWorManID
    };

    const response = await axios.post(
      workdayConfig.orchestrationUrl,
      workdayPayload,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${workdayConfig.apiKey}`
        }
      }
    );

    res.status(200).json({
      success: true,
      message: 'Data submitted successfully',
      workdayResponse: response.data
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
```

#### Step 3: Create Vercel Configuration

Create `vercel.json`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "public/**",
      "use": "@vercel/static"
    },
    {
      "src": "api/**/*.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/public/$1"
    }
  ]
}
```

#### Step 4: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables
vercel env add WORKDAY_ORCHESTRATION_URL
vercel env add WORKDAY_API_KEY
vercel env add WORKDAY_USERNAME
vercel env add WORKDAY_PASSWORD

# Deploy to production
vercel --prod
```

### Pricing
- **Free (Hobby):** 100GB bandwidth, 100 serverless invocations/day
- **Pro ($20/month):** 1TB bandwidth, unlimited invocations

---

## ✅ Solution 3: AWS Amplify + Lambda

### Why AWS?
- ✅ **Highly scalable**
- ✅ **Enterprise-grade**
- ✅ **Free tier** (1M Lambda requests/month)
- ✅ **Integration with other AWS services**

### Implementation Overview

1. **Host HTML on S3 + CloudFront** (or Amplify Hosting)
2. **Create Lambda function** for backend logic
3. **Use API Gateway** to expose Lambda as REST API
4. **Update form** to call API Gateway endpoint

### Quick Setup with Amplify CLI

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Configure Amplify
amplify configure

# Initialize project
amplify init

# Add hosting
amplify add hosting

# Add API
amplify add api

# Deploy
amplify push
```

### Pricing
- **Free Tier:** 1M Lambda requests/month, 5GB storage
- **Beyond free tier:** Pay per use (very cheap for low traffic)

---

## ✅ Solution 4: Cloudflare Pages + Workers

### Why Cloudflare?
- ✅ **Completely free** for most use cases
- ✅ **Unlimited bandwidth**
- ✅ **100,000 requests/day** on free tier
- ✅ **Fastest global CDN**

### Implementation

1. **Host HTML on Cloudflare Pages** (free, unlimited bandwidth)
2. **Use Cloudflare Workers** for serverless backend
3. **Deploy via GitHub** or CLI

```bash
# Install Wrangler CLI
npm install -g wrangler

# Login
wrangler login

# Create worker
wrangler init workday-worker

# Deploy
wrangler publish
```

### Pricing
- **Free:** 100,000 requests/day
- **Paid ($5/month):** 10M requests/month

---

## 📊 Comparison Table

| Solution | Free Tier | Ease of Setup | Best For |
|----------|-----------|---------------|----------|
| **Netlify** | 125K req/month | ⭐⭐⭐⭐⭐ Easiest | Small to medium projects |
| **Vercel** | 100 req/day | ⭐⭐⭐⭐ Easy | Next.js projects, developers |
| **AWS Amplify** | 1M req/month | ⭐⭐⭐ Moderate | Enterprise, AWS ecosystem |
| **Cloudflare** | 100K req/day | ⭐⭐⭐⭐ Easy | High traffic, global users |

---

## 🎯 Recommended Solution

**For your project, I recommend Netlify because:**

1. ✅ **Easiest to set up** - Deploy in 5 minutes
2. ✅ **Generous free tier** - 125K requests/month
3. ✅ **Perfect for forms** - Built-in form handling
4. ✅ **Great documentation** - Easy to troubleshoot
5. ✅ **No credit card required** for free tier

---

## 🚀 Quick Start with Netlify (Step-by-Step)

### 1. Prepare Your Project

```bash
cd workday-qr-integration

# Create Netlify functions directory
mkdir -p netlify/functions

# Install dependencies
npm install axios
```

### 2. Create Files

Copy the Netlify function code from Solution 1 above into:
- `netlify/functions/submit.js`
- `netlify.toml`

### 3. Update HTML Form

Change line 298 in `public/index.html`:
```javascript
const response = await fetch('/.netlify/functions/submit', {
```

### 4. Deploy

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

### 5. Configure Environment Variables

In Netlify dashboard:
1. Go to Site Settings → Environment Variables
2. Add:
   - `WORKDAY_ORCHESTRATION_URL`
   - `WORKDAY_API_KEY`
   - `WORKDAY_USERNAME`
   - `WORKDAY_PASSWORD`

### 6. Update QR Code

Use your new Netlify URL (e.g., `https://your-site.netlify.app`)

---

## 🔒 Security Best Practices

1. **Never expose credentials in frontend code**
2. **Use environment variables** for all sensitive data
3. **Enable HTTPS** (automatic with all solutions)
4. **Implement rate limiting** if needed
5. **Validate all inputs** on serverless function
6. **Use CORS properly** to restrict origins

---

## 📝 Migration Checklist

- [ ] Choose serverless platform (Netlify recommended)
- [ ] Create serverless function from existing server code
- [ ] Set up environment variables
- [ ] Update HTML form fetch URL
- [ ] Test locally (if possible)
- [ ] Deploy to production
- [ ] Update QR codes with new URL
- [ ] Monitor first few submissions
- [ ] Decommission old server

---

## 🆘 Troubleshooting

### Function timeout
- Increase timeout in platform settings
- Optimize Workday API calls

### CORS errors
- Add proper CORS headers in function
- Check allowed origins

### Environment variables not working
- Redeploy after setting variables
- Check variable names match exactly

### High costs
- Monitor usage in platform dashboard
- Implement caching if needed
- Consider upgrading plan

---

## 📞 Support Resources

- **Netlify Docs:** https://docs.netlify.com
- **Vercel Docs:** https://vercel.com/docs
- **AWS Amplify Docs:** https://docs.amplify.aws
- **Cloudflare Docs:** https://developers.cloudflare.com

---

## 🎉 Benefits Summary

**What you gain with serverless:**
- ✅ No server to maintain
- ✅ Automatic scaling
- ✅ Pay only for usage
- ✅ Global CDN
- ✅ Automatic HTTPS
- ✅ Zero downtime deployments
- ✅ Built-in monitoring
- ✅ Much lower costs

**What you save:**
- 💰 Server hosting costs ($5-50/month)
- ⏰ Server maintenance time
- 🔧 DevOps complexity
- 📊 Monitoring setup

---

**Document Version:** 1.0  
**Last Updated:** June 2026  
**Author:** Technical Documentation Team