<div align="center">

# 📬 NotifyX

### A reusable, queue-powered transactional email service built with NestJS

**Build the feature once. Reuse it across projects.**

A personal-first backend project for sending transactional emails without rewriting mail logic in every application.

![NestJS](https://img.shields.io/badge/NestJS-Backend-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-ESM-3178C6?logo=typescript&logoColor=white)
![BullMQ](https://img.shields.io/badge/BullMQ-Background_Jobs-DB3A34)
![Redis](https://img.shields.io/badge/Redis-Queues-DC382D?logo=redis&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Local_Development-2496ED?logo=docker&logoColor=white)

</div>

---

## Why I built NotifyX

I built NotifyX **for myself first**.

As a backend developer working with **NestJS and TypeScript**, I kept coming back to the same requirements in new projects: welcome emails, email verification, password reset links, and other transactional messages. I didn't want every new backend to come with another copy of the same email setup, templates, error handling, and delivery code.

So I started extracting that responsibility into **one independent, reusable service**.

NotifyX is also a hands-on way for me to improve at backend engineering: service boundaries, asynchronous processing, dependency injection, authentication, data modeling, failure handling, and maintainable architecture. Sharing it publicly is a bonus; the primary goal is to make my own future projects easier to build.

> **The idea:** My next application should be able to request an email through an HTTP API while NotifyX handles the queue, template rendering, sending, and status tracking.

## Contents

- [What NotifyX does](#what-notifyx-does)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [API usage](#api-usage)
- [Email templates](#email-templates)
- [Switching email providers](#switching-email-providers)
- [How jobs and retries work](#how-jobs-and-retries-work)
- [Security and reliability](#security-and-reliability)
- [Testing locally](#testing-locally)
- [Roadmap](#roadmap)
- [Project philosophy](#project-philosophy)

## What NotifyX does

NotifyX separates **accepting an email request** from **actually delivering it to an email server**.

Its current design covers:

- **Reusable REST API** for transactional email requests.
- **Project-based API keys** to identify calling applications.
- **Asynchronous email jobs** using BullMQ and Redis.
- **Independent API and worker applications** within a NestJS monorepo.
- **PostgreSQL notification records** for tracking processing state.
- **Idempotency keys** to avoid creating duplicate notification records for retried HTTP requests.
- **Retry attempts with exponential backoff** for transient job failures.
- **HTML and plain-text email templates**, including welcome and password-reset messages.
- **Customizable branding** based on the calling project's name.
- **Replaceable email provider adapters** rather than coupling job processing directly to Nodemailer.
- **Local email previews** with Mailpit.

> **Scope note:** NotifyX is a learning-focused, self-hosted project, not a fully managed email platform. Delivery guarantees, monitoring, and production hardening are still evolving. See [Security and reliability](#security-and-reliability) and [Roadmap](#roadmap).

## Architecture

```mermaid
flowchart TD
    A[Client application<br/>Auth / E-commerce / SaaS] -->|HTTP + API key| B[NotifyX API]
    B --> C[Validate request<br/>Identify project]
    C --> D[(PostgreSQL<br/>Notifications / Projects / API Keys)]
    C --> E[BullMQ producer]
    E --> F[(Redis queue)]
    F --> G[NotifyX worker]
    G --> H[Render email template]
    H --> I[EmailProvider interface]
    I --> J[SMTP adapter<br/>Nodemailer]
    I -. replace adapter .-> K[Other email API provider]
    J --> L[Mailpit locally<br/>or a real SMTP server]
    G -->|Update status and attempts| D
```

### The request-to-send flow

1. An application calls `POST /v1/emails` with its API key and a unique idempotency key.
2. The API authenticates the project and validates the request.
3. NotifyX creates or finds the corresponding notification record in PostgreSQL.
4. The API enqueues a BullMQ job in Redis and returns an acceptance response; it does **not** wait for email delivery.
5. A separate worker picks up the job, selects the template, and renders the email.
6. The worker calls the configured `EmailProvider` adapter.
7. The email server/provider accepts the message, and the worker updates the notification record.
8. When an attempt fails, BullMQ can retry the job according to its backoff policy.

**API and worker are separate processes, but belong to the same notification service.** This lets them be started, tested, and scaled independently.

## Tech stack

| Technology | Why it is used |
| --- | --- |
| **NestJS** | Modules, dependency injection, guards, REST API, and worker application structure |
| **TypeScript + ESM** | Typed contracts and modern JavaScript modules |
| **PostgreSQL** | Durable project, API-key, and notification records |
| **Prisma ORM** | Database models, migrations, and type-safe access |
| **Redis** | Backing store for queued jobs |
| **BullMQ + `@nestjs/bullmq`** | Background processing, retries, and backoff |
| **Nodemailer** | SMTP email transport adapter |
| **Mailpit** | Local SMTP inbox for development and testing |
| **Docker Compose** | Running local infrastructure consistently |
| **`class-validator` / `class-transformer`** | Validating incoming HTTP payloads |
| **Node.js** | Application runtime |

## Repository structure

The project uses a NestJS monorepo. The following shows the main components and their responsibilities; exact filenames can evolve as the project grows.

```text
notifyx/
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── main.ts
│   │       ├── app.module.ts
│   │       └── modules/
│   │           ├── api-keys/
│   │           ├── projects/
│   │           └── notifications/
│   │               ├── dto/
│   │               ├── notifications.controller.ts
│   │               └── notifications.service.ts
│   └── worker/
│       └── src/
│           ├── main.ts
│           ├── worker.module.ts
│           ├── processors/
│           │   └── email.processor.ts
│           ├── providers/
│           │   ├── email-provider.interface.ts
│           │   └── smtp.provider.ts
│           └── templates/
│               ├── welcome.template.ts
│               └── forgot-password.template.ts
├── libs/
│   ├── contracts/             # Queue names and shared job types
│   └── database/              # Prisma service and generated client
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── scripts/                   # Development setup utilities, if present
├── docker-compose.yml
├── prisma.config.ts
├── .env.example
└── package.json
```

### Key responsibilities

- **API**: authentication, validation, idempotency, and notification creation.
- **Worker**: job processing, email rendering, provider calls, and delivery-status updates.
- **Contracts library**: shared queue identifiers and payload types.
- **Database library**: shared Prisma integration.
- **Provider adapters**: isolate third-party SDKs and SMTP details from business logic.

## Getting started

### Prerequisites

- A supported **Node.js** version compatible with your NestJS and Prisma versions.
- **npm**.
- **Docker** with the `docker compose` command.

### 1. Clone and install

```bash
git clone <YOUR_REPOSITORY_URL>
cd notifyx
npm install
```

Replace `<YOUR_REPOSITORY_URL>` with the actual GitHub URL after publishing the repository.

### 2. Configure environment variables

Create `.env` from your `.env.example` (or create it manually):

```dotenv
# Local-only development credentials
POSTGRES_USER=notifyx
POSTGRES_PASSWORD=notifyx_dev_password
POSTGRES_DB=notifyx
DATABASE_URL="postgresql://notifyx:notifyx_dev_password@localhost:5432/notifyx?schema=public"

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

SMTP_HOST=127.0.0.1
SMTP_PORT=1025
SMTP_FROM="NotifyX <no-reply@notifyx.local>"
```

These values are **development examples only**. Never commit real API keys, credentials, or reset links. Ensure `.env` is listed in `.gitignore`.

The values above assume the NestJS API and worker run **on your machine**, while PostgreSQL, Redis, and Mailpit run inside Docker. If you containerize the applications too, use Docker service names and container-network settings instead.

### 3. Start infrastructure

```bash
docker compose up -d
docker compose ps
```

Expected local services:

| Service | Address | Purpose |
| --- | --- | --- |
| PostgreSQL | `localhost:5432` | Persistent records |
| Redis | `localhost:6379` | BullMQ jobs |
| Mailpit SMTP | `localhost:1025` | Accept development emails |
| Mailpit UI | `http://localhost:8025` | Inspect development emails |

### 4. Prepare the database

```bash
npx prisma migrate dev
npx prisma generate
```

An API key must exist for the project you want to use. If your checkout includes the development seed script discussed during development, run:

```bash
node scripts/seed-dev.mjs
```

Save the generated key privately. The project API key belongs on the **calling backend**, not in public frontend JavaScript.

### 5. Start the API and worker

Use two terminals:

**Terminal 1 — API**

```bash
npm run dev:api
```

**Terminal 2 — Worker**

```bash
npm run dev:worker
```

Open [Mailpit's local inbox](http://localhost:8025) to inspect messages captured during development. Starting the worker may also process jobs left in Redis from earlier runs.

## API usage

The examples below follow the API contract developed for NotifyX. **Check them against your current DTO and controller before publishing**, especially the password-reset template key and its variable names.

### Authentication

Protected requests include:

```http
X-API-Key: nx_your_project_key
```

The server determines the calling project from this key. A caller cannot choose another project just by putting a different `projectId` in a request body.

### Send a welcome email

**Endpoint:** `POST /v1/emails`

```bash
curl -X POST http://localhost:3000/v1/emails \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $NOTIFYX_API_KEY" \
  -H "Idempotency-Key: welcome-user-123" \
  -d '{
    "to": "ahmed@example.com",
    "templateKey": "welcome",
    "variables": {
      "name": "Ahmed"
    }
  }'
```

**Example response** (`202 Accepted`):

```json
{
  "notificationId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queued"
}
```

The response means **accepted for asynchronous processing**, not delivered to the recipient's inbox.

### Request a password-reset email

NotifyX includes a password-reset **rendering template** that supports a recipient name, project branding, a reset URL, and an optional expiry message.

The following is an **illustrative integration payload**; use the actual key and DTO accepted by your version of `NotificationsService`:

```json
{
  "to": "ahmed@example.com",
  "templateKey": "forgot-password",
  "variables": {
    "name": "Ahmed",
    "resetUrl": "https://app.example.com/reset-password?token=REDACTED",
    "expiresInMinutes": "30"
  }
}
```

In this example, the **calling authentication service** creates, stores, expires, and verifies the reset token. NotifyX only renders and sends the message. The expiry text in an email does not enforce token expiration.

If your worker resolves branding from the authenticated `Project` record, there is no need for the caller to supply a trusted `projectName`.

### Check notification status

**Endpoint:** `GET /v1/notifications/:id`

```bash
curl http://localhost:3000/v1/notifications/550e8400-e29b-41d4-a716-446655440000 \
  -H "X-API-Key: $NOTIFYX_API_KEY"
```

**Example response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "SENT",
  "attemptCount": 1,
  "createdAt": "2026-12-05T12:00:00.000Z",
  "sentAt": "2026-12-05T12:00:01.000Z"
}
```

`SENT` means the configured provider accepted the message for sending. It does **not** necessarily mean inbox delivery or that the recipient opened the email.

### Example: calling NotifyX from another NestJS backend

```typescript
const response = await fetch(
  `${process.env.NOTIFYX_BASE_URL}/v1/emails`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.NOTIFYX_API_KEY!,
      'Idempotency-Key': `welcome-user-${user.id}`,
    },
    body: JSON.stringify({
      to: user.email,
      templateKey: 'welcome',
      variables: { name: user.name },
    }),
  },
);

if (!response.ok) {
  throw new Error(`NotifyX request failed: ${response.status}`);
}

const result = await response.json();
console.log(result.notificationId);
```

Use backend-only environment variables and choose an idempotency key that uniquely identifies the **intended notification event**. In production, define timeouts and decide how your application handles a temporarily unavailable notification service.

## Email templates

NotifyX separates template rendering from transport logic.

### Welcome email

The welcome template supports:

- Recipient address and name.
- Project name for the subject line, greeting, and sign-off (falling back to `NotifyX`).
- Responsive, table-based HTML email markup.
- A plain-text alternative.
- HTML escaping for dynamic display values.

### Forgot-password email

The password-reset template supports:

- Recipient name and project branding.
- Reset URL with basic `http:`/`https:` protocol validation.
- An optional expiration notice.
- An HTML action button and fallback link.
- A plain-text alternative and HTML escaping.

**Security note:** The template's protocol check currently permits `http:` for development. Production reset links should use HTTPS, be generated by the owning authentication service, and expire securely. Never log or commit live reset tokens.

### Why templates live outside the processor

The job processor handles *when* an email should be processed. A template handles *what* it should say. A provider handles *how* to send it. Keeping these responsibilities separate makes changes and tests easier.

## Switching email providers

One of NotifyX's core design goals is to avoid coupling the worker to a single email library.

### Shared provider contract

```typescript
export interface RenderedEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  providerMessageId?: string;
}

export interface EmailProvider {
  send(email: RenderedEmail): Promise<EmailSendResult>;
}

export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER');
```

The processor only needs to call:

```typescript
const result = await this.emailProvider.send(renderedEmail);
```

### Current SMTP adapter

`SmtpEmailProvider` implements this interface with **Nodemailer**. In local development it connects to Mailpit; the same adapter can connect to another SMTP service with appropriate host, authentication, and TLS configuration.

### Adding an API-based provider

For example, a new `ResendEmailProvider` or `SendGridEmailProvider` would:

1. Implement the same `EmailProvider` interface.
2. Translate `RenderedEmail` into that provider's SDK/API request.
3. Convert its response into `EmailSendResult`.
4. Be registered under the `EMAIL_PROVIDER` injection token.

An illustrative NestJS binding:

```typescript
{
  provide: EMAIL_PROVIDER,
  useClass: AnotherEmailProvider,
}
```

The **job processor, controller, queue contract, and templates do not need to know** which concrete provider was selected. Additional adapters are an extension point, not a claim that every provider is already implemented.

## How jobs and retries work

```text
PENDING -> QUEUED -> PROCESSING -> SENT
                         |
                         +-> retry (temporary failure)
                         |
                         +-> FAILED (attempts exhausted)
```

- **`PENDING`**: Notification exists in PostgreSQL but has not yet been confirmed as queued.
- **`QUEUED`**: A job was added to BullMQ, or a failed attempt is awaiting retry.
- **`PROCESSING`**: A worker is processing an attempt.
- **`SENT`**: The transport/provider accepted the message.
- **`FAILED`**: Processing reached a terminal failure according to the application's state handling.

The queue was designed with retry attempts and exponential backoff, so temporary SMTP failures do not immediately become permanent failures.

**Important limitation:** An HTTP idempotency key can prevent duplicate notification *records*, but that alone cannot guarantee exactly-once email delivery. A crash after the provider accepts a message but before PostgreSQL records success can still lead to a repeated send. Queue/database synchronization and recovery mechanisms require additional hardening.

## Security and reliability

This is a self-hosted backend project with security-conscious building blocks, **not a claim of production-grade delivery guarantees**.

### Design considerations

- **API keys:** Use server-side keys; store hashes, not plaintext keys, in the database.
- **Project isolation:** Derive the project from the authenticated key; scope notification lookups to that project.
- **Input validation:** Validate request bodies and template variables before queueing work.
- **Idempotency:** Prevent duplicate requests from creating duplicate notification records under the same project/key.
- **Sensitive data:** Password reset links may contain tokens. Avoid logging them and minimize how long job payloads are stored in Redis.
- **SMTP security:** Mailpit's unencrypted local SMTP setup is for development only. Real providers require appropriate TLS and authentication.
- **Delivery semantics:** `SENT` means provider acceptance, not guaranteed inbox delivery.
- **Error classification:** Some provider failures are retryable; permanent failures should not be retried forever.

### Reliability work still to be done

- Transactional outbox or reconciliation for database/Redis enqueue gaps.
- Stronger coordination around duplicate or concurrently processed jobs.
- Durable delivery-attempt history and clearer terminal failure states.
- Proper handling of provider webhooks for delivered/bounced events, where supported.
- Tests for worker crashes, Redis outages, and database write failures.
- Production-level observability, secrets management, and rate limiting.

## Testing locally

### Happy path

1. Start Docker services, API, and worker.
2. Send a **welcome** request with a valid API key.
3. Expect an HTTP `202` response and a notification ID.
4. Open `http://localhost:8025` and inspect the message in Mailpit.
5. Query the status endpoint and confirm the notification reaches `SENT`.

### Failure and security scenarios to verify

- Missing, malformed, or revoked API key is rejected.
- Repeating a request with the same idempotency key does not create another record.
- Reusing an idempotency key with different content is rejected.
- A project's API key cannot read a different project's notifications.
- Stopping Mailpit causes the worker to retry and eventually fail according to its configuration.
- Stopping the worker leaves queued jobs available for later processing, subject to Redis persistence/configuration.
- Invalid template data is rejected before sending.

These are **test scenarios**, not a claim that an automated test suite has already passed them all.

## Roadmap

The following are planned improvements, not features represented as completed:

- [ ] Automated unit, integration, and end-to-end tests.
- [ ] More robust request and job validation.
- [ ] Transactional outbox and recovery for unscheduled notifications.
- [ ] Delivery-attempt history and improved failure classification.
- [ ] API key rotation, scopes, and per-project rate limits.
- [ ] Template management and more transactional email types.
- [ ] Scheduled emails and controlled reprocessing of failed messages.
- [ ] Provider-specific adapters and configurable provider selection.
- [ ] Delivery status webhooks, metrics, and monitoring.
- [ ] A small reusable **TypeScript/NestJS SDK** for integrating NotifyX into future projects.
- [ ] CI checks and documented deployment options.

## Project philosophy

**NotifyX started as a tool I wanted to use myself.**

If it also helps another developer avoid repeating the same email infrastructure, that's great. But even before that, it has given me a practical reason to work on real backend problems: separating responsibilities, designing an extensible provider layer, processing asynchronous jobs, modeling data safely, and understanding what happens when services fail.

I intend to keep improving it as I use it in more projects.

---

<div align="center">

**NotifyX — Build once. Reuse everywhere.**

*Personal project • Backend engineering • Continuous learning*

</div>
