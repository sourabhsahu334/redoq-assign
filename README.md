# Content Review & Approval System

A full-stack web app implementing a 2-step content approval workflow.

---

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React.js                |
| Backend  | Node.js + Express       |
| Database | MongoDB (via Mongoose)  |

---

## Setup Steps

### Prerequisites
- Node.js >= 18
- MongoDB running locally on port `27017`

### 1. Backend

```bash
cd server
npm install
npm run dev        # or: npm start
# Runs on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm start
# Runs on http://localhost:3000
```

> The React app proxies `/api/*` to `http://localhost:5000` automatically.

---

## Architecture Overview

```
client/                     # React SPA
  src/
    api/content.js          # Fetch helpers for all API calls
    components/
      ContentList.js        # Root component — fetches & manages state
      ContentForm.js        # Create / Edit form
      ContentItem.js        # Single content card with actions

server/
  index.js                  # Entry point — Express + MongoDB connect
  models/Content.js         # Mongoose schema
  routes/content.js         # All 5 API routes
```

---

## API Reference

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | `/api/content`              | List all content         |
| POST   | `/api/content`              | Create content (draft)   |
| PUT    | `/api/content/:id`          | Edit (resets to review1) |
| POST   | `/api/content/:id/approve`  | Move to next stage       |
| POST   | `/api/content/:id/reject`   | Move to rejected         |

---

## Workflow Explanation

```
draft → review1 → review2 → approved
              ↓
           rejected
```

- **Create** → always starts as `draft`
- **Edit** → allowed only in `draft` or `rejected`; resets status to `review1`
- **Approve** → `review1 → review2`, then `review2 → approved`
- **Reject** → any non-approved stage → `rejected`
- **Approved content** is fully locked (no edit, no reject)

---

## Assumptions

- Single-user system — no authentication or role-based access
- MongoDB runs on default local port
- Rejection reason is optional (prompted via browser dialog)

---

## Future Improvements

- JWT authentication with Reviewer / Admin roles
- Comments thread on each rejection
- Content versioning (history of body changes)
- Filter + search on the list view
- Email/notification on status change
