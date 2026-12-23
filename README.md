# BNI Business Networking Platform

Full-stack business networking and referral management platform built with **Java (Spring Boot 3.x)**, **React + TypeScript + Tailwind CSS**, and **PostgreSQL**.

See [BNI_SRS_Technical_Design.md](./BNI_SRS_Technical_Design.md) for the complete Software Requirements Specification & Architecture.

---

## Implemented Modules

- **Authentication & RBAC:** Email/mobile login, BCrypt hashing, JWT access + refresh-token rotation, login audit, 4 roles (`SUPER_ADMIN`, `REGION_ADMIN`, `CHAPTER_ADMIN`, `BUSINESS_MEMBER`).
- **Organisation & Members:** Regions, Chapters (configurable capacity & category exclusivity), Business Categories (plus inline custom category creation), Member Onboarding & Searchable Directory.
- **Referrals & Public Enquiry:** Referral creation with unpredictable URL tokens, public customer enquiry landing page (`/public/referrals/:token`) with consent capture, 9-stage status pipeline, history, and follow-ups.
- **Conversions, Analytics & Reports:** Business conversion submissions, Admin verification/rejection (self-approval blocked), Recharts analytics dashboard with date filters, and CSV exports.
- **Engagement:** Non-blocking in-app notifications with bell & unread badge, Testimonials (with admin moderation), and Announcements.

---

## Quick Start (Local Development)

### Option 1: Instant Dev Mode (File-based H2 in PostgreSQL Mode)
1. **Backend:**
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=dev
   ```
   - API: `http://localhost:8080`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - Default Super Admin: `admin@bni.local` / `Admin@12345`

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - App: `http://localhost:5173`

### Option 2: Full Docker Stack (PostgreSQL + Redis + Backend + Nginx Frontend)
```bash
docker compose --profile prod up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

### Option 3: Local PostgreSQL Setup
Create user & database in PostgreSQL:
```sql
CREATE USER bni_user WITH PASSWORD 'bni_password';
CREATE DATABASE bni_platform OWNER bni_user;
```
Then run backend without `dev` profile:
```bash
cd backend
mvn spring-boot:run
```

---

## Verification

- **Backend Integration Tests:**
  ```bash
  cd backend
  mvn test
  ```
- **Frontend Typecheck & Production Build:**
  ```bash
  cd frontend
  npm run build
  ```
