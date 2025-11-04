# CertainOS Zoom Integration - Technical Architecture Documentation

## Overview

This document provides comprehensive technical architecture diagrams for the CertainOS Zoom integration, including the overall system architecture, OAuth integration flow, and data synchronization processes.

---

## Diagram 1: Overall System Architecture

```mermaid
graph TB
    subgraph "User Layer"
        BDR[Business Development Rep]
        BDM[Business Development Manager]
        ADMIN[Admin User]
    end

    subgraph "Frontend Layer (certain-os)"
        WEB[Next.js Web App<br/>TypeScript + React]
        AUTH[Better Auth<br/>Authentication]
        UI[Shadcn UI Components<br/>Tailwind CSS]
    end

    subgraph "Backend Services (certain-ai-v2)"
        API[FastAPI Server<br/>Python]
        AGENT[Multi-BDR Agent<br/>Google ADK]
        CREDS[Credential Manager<br/>Fernet Encryption]
    end

    subgraph "External APIs"
        ZOOM[Zoom API<br/>OAuth 2.0]
        GMAIL[Gmail API<br/>OAuth 2.0]
        CALENDAR[Google Calendar API<br/>OAuth 2.0]
        SALESFORCE[Salesforce API<br/>OAuth 2.0]
        SLACK[Slack API<br/>OAuth 2.0]
    end

    subgraph "Data Layer"
        DB[(PostgreSQL Database<br/>Neon.tech)]
        SECRETS[Google Secret Manager<br/>Doppler Integration]
        STORAGE[Google Cloud Storage<br/>Artifacts & Files]
    end

    subgraph "Infrastructure"
        VERCEL[Vercel<br/>Frontend Hosting]
        CLOUDRUN[Google Cloud Run<br/>Backend Hosting]
        CLOUDBUILD[Cloud Build<br/>CI/CD Pipeline]
    end

    %% User interactions
    BDR --> WEB
    BDM --> WEB
    ADMIN --> WEB

    %% Frontend to backend
    WEB --> API
    WEB --> AUTH
    AUTH --> DB

    %% Backend to external APIs
    API --> ZOOM
    API --> GMAIL
    API --> CALENDAR
    API --> SALESFORCE
    API --> SLACK

    %% Backend to data layer
    API --> DB
    CREDS --> DB
    CREDS --> SECRETS
    AGENT --> STORAGE

    %% Infrastructure connections
    WEB --> VERCEL
    API --> CLOUDRUN
    CLOUDBUILD --> CLOUDRUN
    CLOUDBUILD --> VERCEL

    %% Styling with black text
    classDef userLayer fill:#e1f5fe,color:#000000
    classDef frontendLayer fill:#f3e5f5,color:#000000
    classDef backendLayer fill:#e8f5e8,color:#000000
    classDef externalLayer fill:#fff3e0,color:#000000
    classDef dataLayer fill:#fce4ec,color:#000000
    classDef infraLayer fill:#f1f8e9,color:#000000

    class BDR,BDM,ADMIN userLayer
    class WEB,AUTH,UI frontendLayer
    class API,AGENT,CREDS backendLayer
    class ZOOM,GMAIL,CALENDAR,SALESFORCE,SLACK externalLayer
    class DB,SECRETS,STORAGE dataLayer
    class VERCEL,CLOUDRUN,CLOUDBUILD infraLayer
```

### Architecture Components

**Frontend Layer (certain-os)**
- Next.js 15.2.3 with React 19.1.1 and TypeScript
- Better Auth for authentication and session management
- tRPC for type-safe API communication
- Drizzle ORM for database operations
- Shadcn UI components with Tailwind CSS
- Vercel deployment with automatic CI/CD

**Backend Services (certain-ai-v2)**
- FastAPI 0.115.8 with Python 3.10+
- Google Agent Development Kit (ADK) for AI agent orchestration
- Multi-BDR Agent for processing multiple user accounts
- Fernet encryption for OAuth token security
- Google Cloud Run deployment with auto-scaling

**Data Layer**
- PostgreSQL hosted on Neon.tech
- Google Secret Manager for production secrets
- Google Cloud Storage for AI artifacts and files
- Connection pooling (2-10 connections) for efficiency

**External APIs**
- Zoom API with OAuth 2.0 authentication
- Google APIs (Gmail, Calendar, Drive)
- Salesforce API for CRM integration
- Slack API for team communication

---

## Diagram 2: Zoom OAuth Integration Flow

```mermaid
sequenceDiagram
    participant User as BDR User
    participant Frontend as Next.js Frontend
    participant Backend as FastAPI Backend
    participant Zoom as Zoom OAuth API
    participant DB as PostgreSQL Database
    participant Secrets as Google Secret Manager

    Note over User,Secrets: Zoom OAuth Integration Flow

    %% Step 1: User initiates OAuth
    User->>Frontend: Click "Connect Zoom" button
    Frontend->>Frontend: Generate state parameter (CSRF protection)
    Frontend->>Zoom: Redirect to OAuth authorization URL<br/>GET /oauth/authorize?client_id=...&state=...

    %% Step 2: User authorizes
    Zoom->>User: Show authorization consent screen
    User->>Zoom: Click "Allow" to grant permissions
    Zoom->>Frontend: Redirect with authorization code<br/>GET /api/oauth/zoom/callback?code=...&state=...

    %% Step 3: Exchange code for tokens
    Frontend->>Backend: POST /api/oauth/zoom/callback<br/>{code, state, userId}
    Backend->>Secrets: Fetch ZOOM_OAUTH_CLIENT_ID & CLIENT_SECRET
    Backend->>Zoom: POST /oauth/token<br/>Authorization: Basic {base64(client_id:client_secret)}<br/>Body: {code, grant_type, redirect_uri}

    %% Step 4: Token response
    Zoom->>Backend: Return tokens<br/>{access_token, refresh_token, expires_in, scope}
    Backend->>Backend: Encrypt tokens using Fernet encryption
    Backend->>DB: Store encrypted credentials<br/>INSERT INTO integration_credential<br/>(provider='zoom', encryptedAccessToken, ...)

    %% Step 5: Success response
    Backend->>Frontend: Return success response<br/>{success: true, redirectUrl: '/onboarding/integrations?connected=zoom'}
    Frontend->>User: Redirect to onboarding page with success message

    %% Step 6: Token validation
    Backend->>Zoom: GET /v2/users/me<br/>Authorization: Bearer {access_token}
    Zoom->>Backend: Return user profile data
    Backend->>Backend: Validate token and update status

    Note over User,Secrets: Integration Complete - User can now sync Zoom data
```

### OAuth Flow Details

**Step 1: Authorization Request**
- User clicks "Connect Zoom" button in CertainOS
- Frontend generates secure state parameter for CSRF protection
- Redirects to Zoom OAuth authorization URL with client_id and state

**Step 2: User Authorization**
- Zoom displays consent screen showing requested permissions
- User reviews and grants access to meeting data
- Zoom redirects back with authorization code

**Step 3: Token Exchange**
- Backend exchanges authorization code for access and refresh tokens
- Uses Basic Authentication with base64-encoded client credentials
- Tokens include expiration time and granted scopes

**Step 4: Secure Storage**
- Tokens are encrypted using Fernet encryption before database storage
- Credentials stored in `integration_credential` table with provider="zoom"
- Status set to "active" for immediate use

**Step 5: Validation**
- Backend validates token by calling Zoom's `/v2/users/me` endpoint
- Confirms token is valid and user profile is accessible
- Updates credential status based on validation result

---

## Diagram 3: Zoom Data Synchronization Flow

```mermaid
sequenceDiagram
    participant Frontend as Next.js Frontend
    participant Backend as FastAPI Backend
    participant Agent as Multi-BDR Agent
    participant Zoom as Zoom API
    participant DB as PostgreSQL Database
    participant AI as Google Vertex AI

    Note over Frontend,AI: Zoom Data Synchronization Flow

    %% Step 1: Trigger sync
    Frontend->>Backend: POST /api/sync/trigger<br/>Headers: X-API-Key<br/>Body: {bdr_id, sync_type: 'calendar'}

    %% Step 2: Authentication & credential retrieval
    Backend->>DB: Query encrypted Zoom credentials<br/>SELECT * FROM integration_credential<br/>WHERE provider='zoom' AND userId=bdr_id
    Backend->>Backend: Decrypt access_token using Fernet
    Backend->>Zoom: GET /v2/users/me<br/>Authorization: Bearer {decrypted_token}

    %% Step 3: Token validation
    Zoom->>Backend: Return user profile (token valid)
    Backend->>Agent: Initialize Multi-BDR Agent with BDR credentials

    %% Step 4: Fetch meeting data
    Agent->>Zoom: GET /v2/users/{userId}/meetings<br/>Authorization: Bearer {access_token}
    Zoom->>Agent: Return meeting list<br/>{meetings: [{id, topic, start_time, ...}]}

    %% Step 5: Process each meeting
    loop For each meeting
        Agent->>Zoom: GET /v2/meetings/{meetingId}<br/>Authorization: Bearer {access_token}
        Zoom->>Agent: Return meeting details<br/>{topic, start_time, duration, ...}
        
        Agent->>Zoom: GET /v2/meetings/{meetingId}/participants<br/>Authorization: Bearer {access_token}
        Zoom->>Agent: Return participant list<br/>{participants: [{name, email, ...}]}
        
        Agent->>Zoom: GET /v2/meetings/{meetingId}/recordings<br/>Authorization: Bearer {access_token}
        Zoom->>Agent: Return recording info<br/>{recording_files: [{file_type, download_url, ...}]}
    end

    %% Step 6: AI Analysis
    Agent->>AI: Send meeting data for analysis<br/>Google Vertex AI (Gemini 2.0 Flash Lite)
    AI->>Agent: Return AI insights<br/>{summary, action_items, sentiment, ...}

    %% Step 7: Store processed data
    Agent->>DB: INSERT INTO certain-os_meeting<br/>(id, bdrId, title, startTime, attendees, aiSummary, ...)

    %% Step 8: Webhook notification
    Agent->>Frontend: POST /api/webhooks/agent-sync<br/>Body: {event: 'sync_completed', bdr_id, meeting_count}

    %% Step 9: Response
    Backend->>Frontend: Return sync status<br/>{status: 'completed', agent_run_id, message}

    Note over Frontend,AI: Data synchronization complete - meetings available in dashboard
```

### Data Synchronization Process

**Step 1: Sync Trigger**
- Frontend initiates sync via API call with BDR ID and sync type
- Uses API key authentication for service-to-service communication
- Triggers background processing for meeting data retrieval

**Step 2: Credential Management**
- Backend retrieves encrypted Zoom credentials from database
- Decrypts access token using Fernet encryption
- Validates token with Zoom API before proceeding

**Step 3: Data Retrieval**
- Multi-BDR Agent fetches meeting list for the user
- Processes each meeting individually to gather complete data
- Retrieves meeting details, participants, and recording information

**Step 4: AI Processing**
- Meeting data is sent to Google Vertex AI for analysis
- AI generates summaries, action items, and sentiment analysis
- Uses Gemini 2.0 Flash Lite model for efficient processing

**Step 5: Data Storage**
- Processed meeting data is stored in PostgreSQL database
- Includes AI-generated insights and metadata
- Maintains referential integrity with user and team data

**Step 6: Notification**
- Webhook notification sent to frontend upon completion
- Provides real-time updates on sync status
- Enables immediate UI updates for users

---

## Security Features

### Encryption and Security
- **HTTPS/TLS**: All communications encrypted in transit
- **Fernet Encryption**: OAuth tokens encrypted at rest using AES-128-CBC + HMAC-SHA256
- **CSRF Protection**: State parameter validation with 15-minute expiry
- **API Key Authentication**: Secure service-to-service communication
- **Google Secret Manager**: Production secrets managed securely

### OAuth Scopes
- **meeting:read**: Access to meeting details and schedules
- **recording:read**: Access to meeting recordings
- **user:read**: Access to user profile information

### Data Privacy
- **User-Level OAuth**: Each BDR connects their own Zoom account
- **Minimal Permissions**: Only requests necessary Zoom data
- **Secure Deletion**: Proper cleanup when integration is removed
- **Data Transparency**: Clear documentation of data usage

---

## Technical Specifications

### Frontend Technology Stack
- **Framework**: Next.js 15.2.3 with React 19.1.1
- **Language**: TypeScript 5.8.2
- **Package Manager**: pnpm 10.8.0
- **Styling**: Tailwind CSS 4.0.15 with Radix UI components
- **State Management**: TanStack Query (React Query) 5.69.0
- **API Layer**: tRPC 11.0.0 for type-safe communication
- **Authentication**: Better Auth 1.3.27
- **Database ORM**: Drizzle ORM 0.41.0

### Backend Technology Stack
- **Framework**: FastAPI 0.115.8
- **Language**: Python 3.10+ (3.13 compatible)
- **Package Manager**: uv (ultra-fast Python package manager)
- **AI/ML**: Google Agent Development Kit (ADK) 1.8.0 with Vertex AI
- **Database**: PostgreSQL with psycopg2-binary 2.9.10
- **Authentication**: Google Auth 2.36.0 with OAuth2
- **Encryption**: Fernet encryption (cryptography library 43.0.0+)

### Infrastructure
- **Frontend Hosting**: Vercel with automatic deployments
- **Backend Hosting**: Google Cloud Run with auto-scaling
- **Database**: PostgreSQL hosted on Neon.tech
- **Secret Management**: Google Secret Manager with Doppler integration
- **CI/CD**: Cloud Build pipeline with automated testing
- **Monitoring**: Google Cloud Logging and OpenTelemetry tracing

---

*This document provides a comprehensive technical overview of the CertainOS Zoom integration architecture, including detailed flow diagrams and implementation specifications.*
