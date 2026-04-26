# Setup Guide

## Prerequisites

Before setting up this workflow, ensure you have:

1. **n8n v1.0+** - [Install n8n](https://docs.n8n.io/hosting/installation/)
2. **Google Cloud account** with Sheets API enabled
3. **OpenRouter account** - [Sign up](https://openrouter.ai/)
4. **Perplexity account** - [Sign up](https://perplexity.ai/)
5. **Node.js 18+** (for self-hosted n8n)

## Step 1: Create Google Cloud Project

### 1.1 Enable Google Sheets API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Search for "Google Sheets API" and enable it
4. Also enable "Google Drive API"

### 1.2 Create OAuth2 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. Add authorized redirect URI: `https://your-n8n-instance/oauth2/callback`
5. Copy the **Client ID** and **Client Secret**

### 1.3 Create Service Account (Alternative)

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **Service Account**
3. Download the JSON key file
4. Share your Google Sheet with the service account email

## Step 2: Configure n8n Credentials

### 2.1 Google Sheets OAuth2

1. Open n8n
2. Go to **Credentials** → **New** → **Google Sheets OAuth2 API**
3. Fill in:
   - Client ID
   - Client Secret
   - OAuth URLs (default values usually work)
4. Click **Test** to authenticate

### 2.2 OpenRouter API

1. Go to [openrouter.ai/keys](https://openrouter.ai/keys)
2. Generate a new API key
3. In n8n: **Credentials** → **New** → **OpenRouter API**
4. Paste your API key
5. Click **Test**

### 2.3 Perplexity API

1. Go to [perplexity.ai/settings/api](https://perplexity.ai/settings/api)
2. Generate a new API key
3. In n8n: **Credentials** → **New** → **Perplexity API**
4. Paste your API key
5. Click **Test**

## Step 3: Create Google Sheet

### 3.1 Create New Sheet

1. Go to Google Sheets
2. Create a new spreadsheet
3. Add columns:
   - `Tool` (A)
   - `Status` (B)
   - `Features` (C)
   - `Analysis` (D)
   - `Error` (E) - optional

### 3.2 Sample Data

| Tool | Status | Features | Analysis |
|------|--------|----------|----------|
| Slack | Ready | | |
| Notion | Ready | | |
| Zapier | Ready | | |

### 3.3 Copy Sheet ID

From the URL:
```
https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit
```

Copy the `SHEET_ID` portion.

## Step 4: Import Workflow

### 4.1 Import workflow.json

1. In n8n, click **Workflows** → **Import from File**
2. Select `workflow.json`
3. The workflow will appear in your workspace

### 4.2 Update Sheet ID

1. Click on **Get Tools** node
2. Find the Sheet ID field
3. Replace `YOUR_GOOGLE_SHEET_ID_HERE` with your actual Sheet ID
4. Repeat for all Google Sheets nodes:
   - Get Tool Details
   - Update Tool
   - Mark Tool Failed
   - Append Summary to Sheet

### 4.3 Update Credentials

1. Click on each node that requires credentials
2. Select the appropriate credential from the dropdown
3. Verify the connection works by clicking **Test Node**

## Step 5: Configure Environment Variables

For self-hosted n8n, add to your environment:

```bash
export EXECUTIONS_DATA_SAVE_ON_ERROR=all
export EXECUTIONS_DATA_SAVE_ON_SUCCESS=all
export EXECUTIONS_DATA_SAVE_ON_PROGRESS=true
export EXECUTIONS_DATA_SAVE_EXECUTION_TIME=true

# Optional: SMTP for email notifications
export EMAIL_MODE=smtp
export SMTP_HOST=smtp.gmail.com
export SMTP_PORT=587
export SMTP_USER=your-email@gmail.com
export SMTP_PASS=your-app-password
```

## Step 6: Configure Notifications

### 6.1 Slack Webhook

1. Go to [api.slack.com/messaging/webhooks](https://api.slack.com/messaging/webhooks)
2. Create a new Slack App or select existing
3. Enable Incoming Webhooks
4. Add a new webhook to your channel
5. Copy the webhook URL
6. Add to n8n as environment variable: `SLACK_WEBHOOK_URL`

### 6.2 Email Notifications

1. Configure SMTP in n8n settings
2. Create SMTP credential
3. Update notification node with sender/recipient emails

## Step 7: Test the Workflow

### 7.1 Run Single Test

1. Add one tool to your Google Sheet with `Status = Ready`
2. Click **Test Workflow** on the Manual Trigger
3. Watch the execution in the canvas
4. Check your Google Sheet for results

### 7.2 Run Batch Test

1. Add 5-10 tools to your Google Sheet
2. Run the workflow
3. Monitor parallel execution
4. Verify all tools are processed

### 7.3 Error Simulation Test

1. Temporarily break a credential
2. Run workflow
3. Verify error handling and notifications work

## Troubleshooting

### Credential Errors

**"OAuth2: Invalid credentials"**
- Re-authenticate the Google Sheets credential
- Check that the OAuth redirect URI matches

**"API key invalid"**
- Verify OpenRouter/Perplexity API keys
- Check if keys are still active

### Sheet Errors

**"Spreadsheet not found"**
- Verify Sheet ID is correct
- Ensure the sheet is shared with the service account

**"Permission denied"**
- Share sheet with service account email
- Or use OAuth credential instead of service account

### API Errors

**"Rate limit exceeded"**
- Increase the Rate Limit Delay
- Reduce batch size
- Contact API provider for higher limits

**"Model not available"**
- Verify model name in node configuration
- Check if model is supported by your API key

## Next Steps

- Customize the output schema for your needs
- Add more AI models to the workflow
- Integrate with your existing tools
- Set up scheduled triggers for automatic processing
