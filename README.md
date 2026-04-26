# n8n Tool Research Agent

An enhanced n8n workflow for **parallelized AI-powered tool research and analysis** with Google Sheets integration.

## Overview

This workflow automates the process of researching software tools from a Google Sheet, analyzing their features using AI (OpenRouter/Perplexity), and updating the sheet with detailed analysis.

## Original Workflow Issues (Fixed)

| Issue | Problem | Solution |
|-------|---------|----------|
| **Outdated LangChain nodes** | Used deprecated `@n8n/n8n-nodes-langchain` package | Updated to `@n8n-io/n8n-ai-langchain` |
| **No parallelization** | Sequential processing despite sticky notes claiming parallel | Implemented proper parallel execution via sub-workflow |
| **Missing error handling** | No error recovery, silent failures | Added error triggers and retry logic |
| **No rate limiting** | Could hit API rate limits | Added delay nodes between requests |
| **No batch processing** | Processed one tool at a time | Added batch processing for large datasets |
| **No logging** | No visibility into workflow execution | Added logging node for monitoring |
| **No notifications** | No alerts on completion/failure | Added Slack/Email notification options |
| **No timeout handling** | Requests could hang indefinitely | Added timeout configurations |

## Features

- **Parallel Execution**: Process multiple tools simultaneously using sub-workflow pattern
- **AI-Powered Analysis**: Uses OpenRouter LLMs and Perplexity for research
- **Google Sheets Integration**: Read tools from spreadsheet, write analysis back
- **Error Handling**: Retry logic, error triggers, and graceful degradation
- **Rate Limiting**: Configurable delays to prevent API throttling
- **Batch Processing**: Handle large tool lists efficiently
- **Progress Tracking**: Monitor workflow execution progress
- **Notifications**: Get alerts on completion or failure
- **Comprehensive Logging**: Track all operations for debugging

## Prerequisites

1. **n8n instance** (v1.0+ recommended)
2. **Google Cloud credentials** with Sheets API access
3. **OpenRouter API key** for LLM access
4. **Perplexity API key** for research

## Setup

### 1. Google Sheet Template

Create a Google Sheet with these columns:
- `Tool` - Name of the tool to research
- `Status` - "Ready" to process, "Processed" when done
- `Features` - AI-generated features (auto-filled)
- `Analysis` - Business use case analysis (auto-filled)
- `Error` - Error message if processing failed (optional)

### 2. Import the Workflow

1. Open n8n
2. Click **Workflows** → **Import from File**
3. Select `workflow.json`

### 3. Configure Credentials

Create the following credentials in n8n:

#### Google Sheets OAuth2
- Go to Google Cloud Console
- Enable Google Sheets API
- Create OAuth2 credentials
- Add to n8n credentials

#### OpenRouter API
- Get API key from [openrouter.ai](https://openrouter.ai)
- Create API key credential in n8n

#### Perplexity API
- Get API key from [perplexity.ai](https://perplexity.ai)
- Create API key credential in n8n

### 4. Update Sheet ID

Replace `1uNFhLb6zObDuS6iwGzV6ECk9g3DEj7df0afqfJ3thIo` with your Google Sheet ID in:
- Get Tools node
- Update Tool node

## Usage

### Running the Workflow

1. Open the workflow in n8n
2. Click **Test Workflow** or the manual trigger
3. Add tools to your Google Sheet with `Status = Ready`
4. Watch the parallel processing in action

### Workflow Structure

```
Manual Trigger
    ↓
Get Tools (from Google Sheet, Status = Ready)
    ↓
Split in Batches (for parallelization)
    ↓
┌─────────────────────────────────┐
│  Sub-workflow (parallel)         │
│    ↓                            │
│  Perplexity Research             │
│    ↓                            │
│  Tool Analysis Agent (LLM)       │
│    ↓                            │
│  Update Tool (Google Sheet)      │
└─────────────────────────────────┘
    ↓
Notify Completion
    ↓
Error Trigger (on failure)
```

## Configuration Options

### Rate Limiting

Adjust the delay between requests in the sub-workflow:
- Default: 500ms
- For Perplexity free tier: 1000ms
- For Perplexity Pro: 200ms

### Batch Size

Control how many tools to process in parallel:
- Default: 5 concurrent requests
- Adjust in Split in Batches node

### Timeout Settings

Configure request timeouts:
- Perplexity: 30 seconds
- OpenRouter LLM: 60 seconds

### Model Selection

The workflow supports multiple models:
- **OpenRouter**: 4o-mini, claude-3-haiku, gpt-4o-mini
- **Perplexity**: sonar, sonar-pro

## Enhanced Components

### 1. Error Handling Workflow

```json
{
  "name": "Error Handler",
  "nodes": [
    "Error Trigger",
    "Log Error",
    "Notify Failure",
    "Update Status to Failed"
  ]
}
```

### 2. Progress Tracking

Added nodes for tracking:
- Tools processed count
- Success/failure ratio
- Execution time

### 3. Retry Logic

Automatic retry on transient failures:
- Max retries: 3
- Backoff: exponential (1s, 2s, 4s)

### 4. Summary Report

Generates a summary at the end:
- Total tools processed
- Success count
- Failure count
- Execution time

## Troubleshooting

### Common Issues

1. **"Credential not found"**
   - Ensure credentials are created in n8n
   - Check credential IDs match workflow

2. **"Rate limit exceeded"**
   - Increase delay between requests
   - Reduce batch size

3. **"Sheet not found"**
   - Verify sheet ID is correct
   - Ensure Google Sheets API is enabled

4. **"Model not available"**
   - Check OpenRouter/Perplexity API key
   - Verify model name is correct

### Debug Mode

Enable debug logging by adding:
```javascript
console.log(JSON.stringify($input.all(), null, 2));
```

## License

MIT License - Feel free to modify and use for your projects.

## Credits

- Original workflow by Nate Herk
- Enhanced version with fixes and additional features
