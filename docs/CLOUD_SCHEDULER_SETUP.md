# Cloud Scheduler Setup for OAuth Token Refresh

This document explains how to set up and manage Cloud Scheduler jobs for automatic OAuth token refresh in Google Cloud Platform.

## Overview

Cloud Scheduler is used to automatically refresh OAuth tokens for all integrations (Gmail, Google Calendar, etc.) to prevent token expiration and maintain seamless integration functionality.

## Architecture

```
Cloud Scheduler → Vercel App → OAuth Token Refresh Service
     ↓              ↓                    ↓
  Cron Jobs    /api/cron/refresh-tokens   Database
```

**Environment URLs:**
- **Dev**: `https://certain-os-git-dev-omnicentra.vercel.app/api/cron/refresh-tokens`
- **Staging**: `https://certain-os-git-staging-omnicentra.vercel.app/api/cron/refresh-tokens`
- **Production**: `https://certain-os.vercel.app/api/cron/refresh-tokens`

## Terraform Configuration

The Cloud Scheduler jobs are defined in Terraform and deployed automatically:

### Dev Environment
- **File**: `deployment/terraform/dev/scheduler.tf`
- **Jobs**: 
  - `oauth-token-refresh` (every 6 hours)
  - `oauth-token-health-check` (daily at 9 AM UTC)

### Production/Staging Environments
- **File**: `deployment/terraform/scheduler.tf`
- **Jobs**: Separate jobs for staging and production environments

## Job Configuration

### Token Refresh Job
- **Schedule**: `0 */6 * * *` (every 6 hours)
- **Endpoint**: `POST /api/cron/refresh-tokens`
- **Purpose**: Refresh tokens expiring within the next 5 minutes
- **Authentication**: X-API-Key header with `PYTHON_BACKEND_API_KEY`

### Health Check Job
- **Schedule**: `0 9 * * *` (daily at 9 AM UTC)
- **Endpoint**: `POST /api/cron/refresh-tokens` with `{"health_check": true}` body
- **Purpose**: Monitor token health and credential status
- **Authentication**: X-API-Key header with `PYTHON_BACKEND_API_KEY`

## Authentication

### API Key Authentication
Cloud Scheduler uses API key authentication with Vercel:

```hcl
headers = {
  "Content-Type" = "application/json"
  "User-Agent"   = "Google-Cloud-Scheduler"
  "X-API-Key"    = var.python_backend_api_key
}
```

### Manual Testing
Test the endpoint manually:

```bash
# Test token refresh
curl -X POST "https://certain-os-git-dev-omnicentra.vercel.app/api/cron/refresh-tokens" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json"

# Test health check
curl -X POST "https://certain-os-git-dev-omnicentra.vercel.app/api/cron/refresh-tokens" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"health_check": true}'
```

## Retry Configuration

Both jobs include robust retry logic:

### Token Refresh Job
- **Retry Count**: 3 attempts
- **Max Retry Duration**: 10 minutes
- **Backoff**: 5s to 1 hour (exponential with max doublings)

### Health Check Job
- **Retry Count**: 2 attempts
- **Max Retry Duration**: 5 minutes
- **Backoff**: 10s to 10 minutes (exponential with max doublings)

## Monitoring and Logging

### Cloud Logging
All job executions are logged with structured data:

```json
{
  "timestamp": "2025-01-27T10:00:00.000Z",
  "level": "info",
  "message": "Scheduled token refresh completed",
  "result": {
    "tokensRefreshed": 5,
    "tokensFailed": 0,
    "totalProcessed": 5
  }
}
```

### Cloud Monitoring
Monitor job health through:
- Cloud Scheduler job execution metrics
- Cloud Run request metrics
- Custom application logs

## Deployment

### Prerequisites
1. Cloud Scheduler API enabled
2. Cloud Run service deployed
3. Service account with proper permissions

### Deploy with Terraform

```bash
# Dev environment
cd deployment/terraform/dev
terraform plan
terraform apply

# Production/Staging
cd deployment/terraform
terraform plan
terraform apply
```

### Manual Deployment (Alternative)

If not using Terraform, you can create jobs manually:

```bash
# Create token refresh job
gcloud scheduler jobs create http oauth-token-refresh \
  --schedule="0 */6 * * *" \
  --uri="https://your-app.run.app/api/cron/refresh-tokens" \
  --http-method=GET \
  --oidc-service-account-email="your-sa@project.iam.gserviceaccount.com" \
  --oidc-token-audience="https://your-app.run.app" \
  --time-zone="UTC" \
  --region="europe-west2"

# Create health check job
gcloud scheduler jobs create http oauth-token-health-check \
  --schedule="0 9 * * *" \
  --uri="https://your-app.run.app/api/cron/refresh-tokens?health_check=true" \
  --http-method=GET \
  --oidc-service-account-email="your-sa@project.iam.gserviceaccount.com" \
  --oidc-token-audience="https://your-app.run.app" \
  --time-zone="UTC" \
  --region="europe-west2"
```

## Testing

### Cloud Scheduler Testing
Trigger jobs manually in the Cloud Console or via CLI:

```bash
# Trigger token refresh job (dev)
gcloud scheduler jobs run oauth-token-refresh --location=europe-west2 --project=your-dev-project

# Trigger health check job (dev)
gcloud scheduler jobs run oauth-token-health-check --location=europe-west2 --project=your-dev-project

# Trigger token refresh job (staging)
gcloud scheduler jobs run oauth-token-refresh --location=europe-west2 --project=your-staging-project

# Trigger token refresh job (production)
gcloud scheduler jobs run oauth-token-refresh --location=europe-west2 --project=your-prod-project
```

## Troubleshooting

### Common Issues

1. **Authentication Failures**
   - Verify `PYTHON_BACKEND_API_KEY` is correctly set in Terraform variables
   - Check API key matches the one in your Vercel environment
   - Ensure the API key has proper permissions

2. **Job Execution Failures**
   - Check Vercel function logs in the dashboard
   - Verify database connectivity from Vercel
   - Ensure OAuth credentials are properly configured

3. **Token Refresh Failures**
   - Check if refresh tokens are valid
   - Verify OAuth provider endpoints are accessible
   - Review token expiration times

### Debugging Commands

```bash
# View job execution history
gcloud scheduler jobs describe oauth-token-refresh --location=europe-west2 --project=your-project

# View Vercel function logs (check Vercel dashboard)
# Or use Vercel CLI:
vercel logs --follow

# Test API key authentication
curl -X POST "https://certain-os-git-dev-omnicentra.vercel.app/api/cron/refresh-tokens" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json"
```

## Security Considerations

1. **API Key Security**: Store `PYTHON_BACKEND_API_KEY` securely in Terraform variables
2. **HTTPS Only**: All communication uses HTTPS
3. **Network Security**: Jobs run from GCP to Vercel over secure connections
4. **Audit Logging**: All executions are logged and auditable

## Cost Optimization

1. **Schedule Optimization**: 6-hour intervals balance freshness vs. cost
2. **Retry Logic**: Prevents excessive retries on failures
3. **Health Checks**: Daily checks minimize unnecessary processing
4. **Resource Limits**: Cloud Run auto-scaling prevents over-provisioning

## Maintenance

### Regular Tasks
1. Monitor job execution success rates
2. Review token refresh patterns
3. Update retry configurations if needed
4. Clean up old logs periodically

### Updates
1. Modify schedules in Terraform configuration
2. Update retry logic in job definitions
3. Deploy changes via Terraform apply

## Environment Variables

Ensure these environment variables are set in your Cloud Run service:

```bash
# OAuth Configuration
GOOGLE_OAUTH_CLIENT_ID=your-client-id
GOOGLE_OAUTH_CLIENT_SECRET=your-client-secret
OAUTH_ENCRYPTION_KEY=your-fernet-key

# Database
DATABASE_URL=your-database-url

# API Key (for backward compatibility)
API_KEY=your-api-key
```

## Support

For issues or questions:
1. Check Cloud Scheduler job logs
2. Review Cloud Run service logs
3. Verify Terraform configuration
4. Contact the development team
