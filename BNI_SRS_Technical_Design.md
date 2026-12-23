# BNI Business Networking Platform

## Full Project Requirement & Technical Architecture Document --- Java Stack

**Document type:** Software Requirements Specification (SRS) + Technical
Design  
**Version:** 1.0  
**Backend:** Java 21 + Spring Boot  
**Frontend:** React.js + Tailwind CSS  
**Database:** PostgreSQL

------------------------------------------------------------------------

## 1. Project Overview

The BNI Business Networking Platform is a web-based business networking
and referral management system. It helps business members within a
region and chapter exchange qualified business referrals, track enquiry
progress, record converted business, and measure the business generated
through networking.

Each region contains multiple chapters. Each chapter can have
approximately 100 members (capacity must be configurable). A member is
assigned a unique business category within a chapter when category
exclusivity is enabled.

**Example workflow:**
1. A customer contacts a chapter member who provides tailoring services.
2. The tailoring member has a customer enquiry for event management.
3. The member finds the Event Management member in the chapter directory.
4. The tailoring member creates a referral and shares the Event Management member's referral link with the customer.
5. The customer submits the enquiry using the link.
6. The Event Management member receives the referral and contacts the customer.
7. The member updates the enquiry status as it progresses.
8. If the business is won, the member submits the closed business value.
9. The authorised admin verifies the conversion.
10. Dashboards show referral activity and verified business generated.

The platform must clearly distinguish between referral estimates, quoted
values, verified closed business values, and actual profit. These values
must not be mixed.

## 2. Main Objectives

-   Digitise region, chapter, and member administration.
-   Help members discover other members by business category.
-   Make referrals easy to create, share, receive, and track.
-   Track the full referral lifecycle.
-   Record and verify business conversions.
-   Provide transparent member, chapter, and region-level reports.
-   Improve accountability through activity history and audit logs.
-   Prevent unauthorised chapter creation or member access.
-   Provide a scalable architecture for future mobile applications and
    integrations.

## 3. User Roles and Permissions

### 3.1 Super Admin

-   Full access to the platform.
-   Create, edit, activate, suspend, and archive regions.
-   Create and manage chapters under regions.
-   Assign Region Admins and Chapter Admins.
-   Configure platform-wide settings.
-   View all members, referrals, conversions, and reports.
-   Configure chapter capacity and category exclusivity.
-   Review audit logs and system activity.

### 3.2 Region Admin

-   Access only assigned region(s).
-   View chapters and members within the assigned region.
-   Monitor chapter performance and referral activity.
-   View region-level analytics and reports.
-   Manage chapter-level administration if permission is granted.
-   Cannot create regions or access unrelated regions.

### 3.3 Chapter Admin

-   Access only the assigned chapter.
-   Add or invite members if permitted by Super Admin.
-   Approve, reject, activate, or suspend chapter members.
-   Assign or approve business categories.
-   View chapter referrals and conversion reports.
-   Verify business conversion submissions if authorised.
-   Manage chapter meetings, attendance, and announcements.
-   Cannot create a chapter or access another chapter.

### 3.4 Business Member

-   Access only their own account and permitted chapter information.
-   View the chapter member directory.
-   View member profiles and business categories.
-   Create referrals for other members.
-   Receive and manage referrals assigned to them.
-   Update referral status and add follow-up notes.
-   Submit converted business details for verification.
-   View their own referral and business reports.
-   Update their profile and notification preferences.
-   Cannot create regions, chapters, or admin accounts.

**Important access rule:** Only Super Admin can create a region or
chapter. Members must never be able to create a chapter or grant
themselves access. All access must be assigned by an authorised
administrator.

## 4. Organisation Hierarchy

```text
Platform
  |
  +-- Super Admin
        |
        +-- Region A
        |     |
        |     +-- Chapter A1
        |     |     +-- Members
        |     |
        |     +-- Chapter A2
        |           +-- Members
        |
        +-- Region B
              |
              +-- Chapter B1
                    +-- Members
```

Rules:
- A region can contain multiple chapters.
- A chapter belongs to exactly one region.
- A member belongs to one active chapter at a time, unless multi-chapter membership is explicitly enabled later.
- Chapter capacity is configurable; default capacity may be 100.
- Category exclusivity is configurable per chapter.
- A member's chapter and role assignment must be validated on the server for every protected operation.

## 5. Core Modules

1.  Authentication and authorisation
2.  Super Admin dashboard
3.  Region management
4.  Chapter management
5.  Admin and member management
6.  Business category management
7.  Member directory and profiles
8.  Referral management
9.  Customer enquiry landing page
10. Referral status and follow-up history
11. Business conversion submission and verification
12. Member analytics
13. Chapter analytics
14. Region analytics
15. Meetings and attendance
16. One-to-one meeting records
17. Testimonials and success stories
18. Announcements and notifications
19. Reports and exports
20. Audit logs and system settings

## 6. Authentication and Account Lifecycle

### Features

-   Login using email or mobile number and password.
-   Secure password hashing using BCrypt or Argon2.
-   JWT-based authentication with short-lived access tokens and
    refresh-token rotation.
-   Forgot password and secure reset flow.
-   Account activation, suspension, and deactivation.
-   Role-based and scope-based authorisation.
-   Login history and failed-login monitoring.
-   Optional email/mobile OTP verification.

### Account creation

-   Super Admin creates Region Admin and Chapter Admin accounts or
    assigns existing users.
-   Chapter Admin can invite members only when permission is enabled.
-   Member registration must be linked to an invitation or
    admin-approved chapter assignment.
-   The backend validates that the chapter is active and has available
    capacity.
-   Duplicate email/mobile numbers must be rejected or handled through
    an approved account-linking process.

## 7. Region Management

Super Admin can:
- Create a region with name, code, description, and status.
- Assign one or more Region Admins.
- Edit region details.
- Activate, suspend, or archive a region.
- View all chapters under the region.
- View region-level member and business statistics.

Validation:
- Region code must be unique.
- Archived regions cannot accept new chapters or members.
- Suspending a region must not delete its historical records.

## 8. Chapter Management

Super Admin can:
- Create a chapter under a selected region.
- Set chapter name, unique code, location, description, capacity, and status.
- Assign a Chapter Admin.
- Configure category exclusivity.
- Set meeting details and chapter policies.
- Transfer a chapter to another region only through a controlled admin workflow.

Chapter rules:
- Chapter code must be unique.
- Chapter must belong to an active region.
- New member assignment must respect chapter capacity.
- If category exclusivity is enabled, the same active category cannot be assigned to two active members in the same chapter.
- Chapter suspension blocks new referrals and member onboarding if configured, while preserving existing records.

## 9. Member Management

Member profile fields:
- Full name
- Profile photo
- Email
- Mobile number
- Business name
- Business category
- Business description
- Website and social links
- Address and service area
- Region
- Chapter
- Membership ID
- Membership start date
- Account status
- Admin notes

Admin operations:
- Invite or create a member.
- Assign a chapter and category.
- Approve or reject a membership request.
- Edit member details.
- Suspend or reactivate a member.
- Transfer a member between chapters with a recorded reason and approval.
- View member activity and referral history.

Member directory:
- Search by name, business name, or category.
- Filter by category and member status.
- Display member contact options according to privacy settings.
- Show business description and service information.

## 10. Business Category Management

Examples:
- Distance Education
- Statutory Consultancy
- Lighting
- Career Guidance
- Event Management
- Tailoring

Features:
- Super Admin manages the master category list.
- Admin can enable or disable categories.
- Chapter-specific category assignment.
- Optional one-member-per-category rule per chapter.
- Category changes must be recorded in membership history.
- Do not delete categories that are referenced by historical referrals; mark them inactive instead.

## 11. Referral Management

A referral is a business opportunity introduced by one member to another
member.

### Referral creation

The referring member selects:
- Recipient member
- Customer name
- Customer phone/email (based on consent and privacy rules)
- Business requirement
- Description
- Estimated opportunity value (optional)
- Preferred contact time (optional)
- Notes

The system creates a unique referral number and secure referral URL.

### Referral link workflow

1.  Referring member selects the recipient.
2.  Backend creates a referral record and secure token.
3.  Member shares the referral URL with the customer.
4.  Customer opens a public enquiry form.
5.  Customer submits required details and consent.
6.  Referral is linked to the intended recipient.
7.  Recipient receives an in-app/email notification.
8.  Referral appears in the recipient's dashboard.

Referral URLs must use unpredictable tokens. Do not expose sequential
database IDs or private customer data in the URL.

### Referral status pipeline

-   New
-   Received
-   Contacted
-   Meeting Scheduled
-   Quotation Sent
-   Negotiation
-   Converted
-   Not Converted
-   Cancelled

Every status update must record:
- Previous status
- New status
- Updated by
- Timestamp
- Optional comment
- Supporting attachment, if allowed

### Referral rules

-   A member cannot edit another member's referral unless authorised.
-   A referral must belong to a valid chapter and recipient.
-   Duplicate referral detection should check customer and opportunity
    details without automatically deleting records.
-   Customer data must be visible only to authorised parties.
-   Members must not be able to mark a referral as verified conversion
    by themselves.

## 12. Customer Enquiry Landing Page

The public referral page should:
- Display the recipient member's approved business profile.
- Explain the referred service.
- Collect customer name and contact details.
- Collect enquiry details.
- Capture customer consent for contact and data processing.
- Validate mobile/email input.
- Show a confirmation message after successful submission.

Do not display internal member dashboards, private referral notes, or
sensitive member data on the public page.

## 13. Business Conversion and Verification

When a referral becomes business:
- Recipient member submits conversion details.
- Enter final business value.
- Enter conversion date.
- Add customer/business reference (where appropriate).
- Upload supporting document or proof if required.
- Add notes.

Verification:
1. Member submits conversion.
2. Chapter Admin or authorised verifier reviews it.
3. Verifier approves, rejects, or requests more information.
4. System records verifier, timestamp, reason, and previous values.
5. Approved conversion contributes to verified business reports.

### Financial terminology

-   **Estimated value:** Initial opportunity estimate.
-   **Quoted value:** Amount quoted to the customer.
-   **Closed business value:** Final agreed value after business is won.
-   **Collected amount:** Amount actually received, if tracked.
-   **Profit:** Actual profit after costs, only when reliable cost
    information is available.

Never label closed business value as profit. Dashboard totals must
clearly identify which metric is being displayed. Avoid double-counting
a referral when it has multiple follow-ups or conversion updates.

## 14. Dashboards and Analytics

### Member dashboard

-   Referrals given
-   Referrals received
-   Open referrals
-   Follow-ups due
-   Converted referrals
-   Not-converted referrals
-   Verified closed business value
-   Conversion rate
-   Recent activity

### Chapter dashboard

-   Total active members
-   Member category distribution
-   Referrals given and received
-   Referral status distribution
-   Verified conversions
-   Verified closed business value
-   Member participation
-   Month-wise trend

### Region dashboard

-   Total chapters
-   Active members
-   Referral activity by chapter
-   Conversion performance by chapter
-   Verified business value by chapter
-   Category distribution
-   Period comparison

### Super Admin dashboard

-   Overall regions, chapters, and members
-   Platform-wide referral metrics
-   Conversion verification queue
-   Region and chapter comparisons
-   Growth trends
-   Account and system activity

All reports must support date filters. Data must be scoped to the
logged-in user's permissions.

## 15. Meetings, Attendance, and One-to-One Meetings

Meeting features:
- Create chapter meeting schedule.
- Set date, time, venue or online meeting link.
- Publish agenda and announcements.
- Record member attendance.
- Mark present, absent, late, or excused.
- View attendance history and summaries.

One-to-one meeting records:
- Members involved
- Meeting date
- Discussion summary
- Business opportunities discussed
- Follow-up actions
- Next follow-up date

Members should only access records they are authorised to view.

## 16. Testimonials and Success Stories

-   Members can submit a testimonial for a successful referral.
-   Include referral reference, members involved, description, and
    optional media.
-   Admin reviews and approves content before public display.
-   Public display must require appropriate consent.
-   Admin can feature or unpublish testimonials.

## 17. Notifications and Announcements

Notification events:
- New referral received.
- Customer enquiry submitted.
- Referral status updated.
- Follow-up due.
- Conversion submitted.
- Conversion approved or rejected.
- New meeting scheduled.
- Meeting reminder.
- Chapter announcement.
- Account status changed.

Channels:
- In-app notifications (required).
- Email notifications (optional integration).
- SMS/WhatsApp notifications (optional, subject to provider and consent).

Notification preferences should be configurable. Failed notification
delivery must not undo a successfully saved referral or conversion.

## 18. Reports and Exports

Reports:
- Member directory
- Referral register
- Referral status report
- Conversion report
- Verified business value report
- Chapter performance report
- Region performance report
- Attendance report
- Member activity report

Export formats:
- CSV and Excel.
- PDF for printable summaries.

Exports must enforce the same role and data-scope restrictions as the
dashboard. Sensitive customer fields should be masked or excluded where
not required.

## 19. Recommended Technology Stack --- Java

### Frontend

-   React.js
-   TypeScript (recommended)
-   Tailwind CSS
-   React Router
-   Axios or Fetch API
-   React Hook Form
-   Zod or Yup validation
-   Recharts for analytics

### Backend

-   Java 21 LTS
-   Spring Boot 3.x (use a currently supported compatible release)
-   Spring Web / Spring MVC
-   Spring Security
-   Spring Data JPA
-   Hibernate ORM
-   Jakarta Bean Validation
-   Spring Boot Actuator
-   Maven
-   OpenAPI / Swagger

### Database and supporting services

-   PostgreSQL --- primary relational database.
-   Redis --- optional caching, rate limiting, and temporary data.
-   S3-compatible object storage --- profile photos and approved
    attachments.
-   Flyway or Liquibase --- database schema migrations.

### Deployment and operations

-   Docker
-   AWS ECS or EKS (choose based on expected scale and operations
    capacity).
-   AWS RDS for managed PostgreSQL.
-   AWS S3 for file storage.
-   AWS CloudWatch or an equivalent monitoring platform.
-   GitHub Actions for CI/CD.
-   Nginx or managed ingress/reverse proxy where needed.

**Why PostgreSQL:** Regions, chapters, members, categories, referrals,
and conversions have clear relationships. PostgreSQL supports foreign
keys, transactions, constraints, indexes, and reliable reporting. It is
a suitable primary database for this platform.

**Initial deployment recommendation:** Start with a modular Spring Boot
application and managed PostgreSQL. Do not introduce Kubernetes unless
traffic, availability, deployment, or scaling needs justify the
operational complexity.

## 20. Backend Architecture

Recommended approach: modular monolith first, with clear domain
boundaries. Individual modules can be extracted into services later if
necessary.

```text
bni-platform/
  frontend/
    src/
      app/
      components/
      pages/
      features/
      services/
      hooks/
      types/
  backend/
    src/main/java/com/company/bni/
      common/
      config/
      security/
      auth/
      user/
      region/
      chapter/
      member/
      category/
      referral/
      conversion/
      analytics/
      meeting/
      attendance/
      notification/
      report/
      audit/
    src/main/resources/
      application.yml
      db/migration/
```

Each backend module should separate:
- Controller: HTTP request/response handling.
- Service: business rules and transaction boundaries.
- Repository: database access.
- Entity: persistence model.
- DTO: request and response objects.
- Mapper: entity/DTO conversion.
- Validator: domain-specific validation where required.

Do not expose JPA entities directly from controllers. Use DTOs and
explicit response models.

## 21. Database Design --- PostgreSQL Tables

Suggested tables:

### Identity and access

-   `users`: id, full_name, email, mobile, password_hash, status,
    created_at, updated_at.
-   `roles`: id, name.
-   `user_roles`: user_id, role_id.
-   `refresh_tokens`: id, user_id, token_hash, expires_at, revoked_at.
-   `login_audit`: id, user_id, event_type, ip_address, created_at.

### Organisation

-   `regions`: id, name, code, description, status, created_at.
-   `region_admin_assignments`: id, region_id, user_id, assigned_at.
-   `chapters`: id, region_id, name, code, capacity,
    category_exclusivity_enabled, status.
-   `chapter_admin_assignments`: id, chapter_id, user_id, assigned_at.
-   `business_categories`: id, name, description, status.
-   `members`: id, user_id, chapter_id, category_id, membership_code,
    business_name, business_description, website, address, joined_at,
    status.
-   `membership_history`: id, member_id, old_chapter_id, new_chapter_id,
    old_category_id, new_category_id, reason, changed_by, changed_at.

### Referrals and conversion

-   `referrals`: id, referral_number, chapter_id, referring_member_id,
    recipient_member_id, customer_name, customer_phone, customer_email,
    requirement, description, estimated_value, status,
    public_token_hash, created_at, updated_at.
-   `referral_status_history`: id, referral_id, old_status, new_status,
    comment, updated_by, created_at.
-   `referral_followups`: id, referral_id, due_at, note, completed_at,
    created_by.
-   `conversions`: id, referral_id, submitted_by, closed_business_value,
    collected_amount, conversion_date, notes, verification_status,
    verified_by, verified_at, rejection_reason.
-   `conversion_attachments`: id, conversion_id, storage_key, file_name,
    content_type, uploaded_by, created_at.

### Meetings and engagement

-   `meetings`: id, chapter_id, title, description, starts_at, ends_at,
    venue, meeting_url, created_by, status.
-   `attendance`: id, meeting_id, member_id, attendance_status,
    marked_by, marked_at.
-   `one_to_one_meetings`: id, chapter_id, member_one_id, member_two_id,
    meeting_date, summary, follow_up_action, next_followup_at.
-   `testimonials`: id, referral_id, submitted_by, content,
    approval_status, approved_by, approved_at.

### Notifications, settings, and audit

-   `notifications`: id, user_id, type, title, message, read_at,
    created_at.
-   `announcements`: id, chapter_id, region_id, title, body,
    published_by, published_at, status.
-   `audit_logs`: id, actor_user_id, action, entity_type, entity_id,
    before_data, after_data, created_at.
-   `platform_settings`: id, setting_key, setting_value, updated_by,
    updated_at.

### Database rules

-   Use UUID primary keys or another consistent non-guessable identifier
    strategy.
-   Add foreign keys for all relationships.
-   Add unique constraints for region code, chapter code, membership
    code, and user email/mobile as appropriate.
-   Add indexes on chapter_id, region_id, recipient_member_id,
    referring_member_id, status, created_at, and referral_number.
-   Use `NUMERIC(14,2)` or an appropriate precision for money; never use
    floating-point types for financial values.
-   Store timestamps consistently, preferably as `TIMESTAMPTZ`.
-   Use database transactions for conversion verification and other
    multi-step state changes.
-   Use soft deletion or status changes for important historical records
    rather than destructive deletion.
-   Enforce category uniqueness within a chapter using a database
    constraint or a safe transactional validation strategy when
    exclusivity is enabled.

## 22. REST API Design

Base path: `/api/v1`

### Authentication

-   `POST /auth/login`
-   `POST /auth/refresh`
-   `POST /auth/logout`
-   `POST /auth/forgot-password`
-   `POST /auth/reset-password`
-   `GET /auth/me`

### Regions

-   `POST /admin/regions`
-   `GET /admin/regions`
-   `GET /admin/regions/{regionId}`
-   `PUT /admin/regions/{regionId}`
-   `PATCH /admin/regions/{regionId}/status`

### Chapters

-   `POST /admin/chapters`
-   `GET /admin/chapters`
-   `GET /admin/chapters/{chapterId}`
-   `PUT /admin/chapters/{chapterId}`
-   `PATCH /admin/chapters/{chapterId}/status`
-   `POST /admin/chapters/{chapterId}/admins`

### Members and categories

-   `POST /admin/members/invite`
-   `POST /admin/members`
-   `GET /members`
-   `GET /members/{memberId}`
-   `PUT /members/{memberId}`
-   `PATCH /admin/members/{memberId}/status`
-   `GET /categories`
-   `POST /admin/categories`
-   `PUT /admin/categories/{categoryId}`

### Referrals

-   `POST /referrals`
-   `GET /referrals`
-   `GET /referrals/{referralId}`
-   `PATCH /referrals/{referralId}/status`
-   `POST /referrals/{referralId}/followups`
-   `GET /public/referrals/{token}`
-   `POST /public/referrals/{token}/enquiries`

### Conversions

-   `POST /referrals/{referralId}/conversions`
-   `GET /conversions`
-   `GET /conversions/{conversionId}`
-   `PATCH /conversions/{conversionId}/verify`
-   `PATCH /conversions/{conversionId}/reject`

### Dashboard and reports

-   `GET /dashboard/member`
-   `GET /dashboard/chapter`
-   `GET /dashboard/region`
-   `GET /dashboard/super-admin`
-   `GET /reports/referrals`
-   `GET /reports/conversions`
-   `GET /reports/business-value`
-   `GET /reports/attendance`

### Meetings and notifications

-   `POST /meetings`
-   `GET /meetings`
-   `POST /meetings/{meetingId}/attendance`
-   `GET /notifications`
-   `PATCH /notifications/{notificationId}/read`

API implementation requirements:
- Use pagination, sorting, and filters for list endpoints.
- Validate all request DTOs.
- Return consistent error responses.
- Use correct HTTP status codes.
- Enforce role and region/chapter scope on the server.
- Add idempotency protection for sensitive create/verify operations where appropriate.
- Document APIs using OpenAPI/Swagger.

## 23. Security and Privacy

-   Enforce RBAC and resource-level access checks.
-   Never trust region, chapter, member, or role IDs supplied by the
    frontend without authorisation checks.
-   Hash passwords using a secure adaptive algorithm.
-   Store refresh tokens securely as hashes and support revocation.
-   Use HTTPS in production.
-   Validate and sanitise all input.
-   Protect public enquiry endpoints with rate limiting and abuse
    controls.
-   Restrict file types and file sizes; scan uploads where possible.
-   Use signed, time-limited URLs for private file access.
-   Mask customer contact details where full access is unnecessary.
-   Record sensitive administrative actions in audit logs.
-   Keep secrets in a secrets manager or protected environment
    configuration.
-   Apply retention and deletion policies for customer personal data.
-   Obtain customer consent before sharing enquiry details with the
    referred member.

## 24. Non-Functional Requirements

-   Responsive UI for desktop, tablet, and mobile.
-   Clear and accessible user interface.
-   Pagination for large datasets.
-   Reliable database backups and restore testing.
-   Centralised application logging.
-   Monitoring for errors, latency, and availability.
-   Configurable time zone and date display.
-   Graceful handling of email/SMS provider outages.
-   Support future mobile app integration through REST APIs.
-   Performance targets should be confirmed after expected user and
    traffic volumes are known.

## 25. UI Pages

### Public website

-   Home
-   About BNI platform
-   How referrals work
-   Login
-   Invitation-based registration
-   Public referral enquiry page
-   Privacy policy
-   Terms and conditions

### Super Admin

-   Dashboard
-   Regions
-   Chapters
-   Region Admins
-   Chapter Admins
-   Members
-   Business categories
-   Referral overview
-   Conversion verification
-   Reports
-   Platform settings
-   Audit logs

### Region Admin

-   Region dashboard
-   Chapter list
-   Chapter performance
-   Member overview
-   Referral and conversion reports
-   Announcements (if permitted)

### Chapter Admin

-   Chapter dashboard
-   Members
-   Member invitations
-   Categories
-   Referrals
-   Conversion verification
-   Meetings
-   Attendance
-   Reports
-   Announcements

### Business Member

-   My dashboard
-   Member directory
-   Member profile
-   Create referral
-   My referrals given
-   Referrals received
-   Referral details and follow-ups
-   Submit conversion
-   My business reports
-   Meetings and attendance
-   Notifications
-   Profile and settings

## 26. Development Phases

### Phase 1 --- Foundation

-   Confirm requirements and role permissions.
-   Create Git repository and project structure.
-   Configure React frontend and Spring Boot backend.
-   Configure PostgreSQL and database migrations.
-   Implement login, JWT, roles, and access control.

### Phase 2 --- Organisation management

-   Region CRUD.
-   Chapter CRUD.
-   Admin assignment.
-   Member onboarding and management.
-   Category assignment and exclusivity rules.

### Phase 3 --- Referral workflow

-   Member directory.
-   Referral creation.
-   Secure referral link.
-   Public customer enquiry form.
-   Referral notifications.
-   Status history and follow-ups.

### Phase 4 --- Conversion and reporting

-   Conversion submission.
-   Admin verification.
-   Member, chapter, and region dashboards.
-   Referral and business value reports.
-   CSV/Excel/PDF export.

### Phase 5 --- Engagement features

-   Meetings.
-   Attendance.
-   One-to-one meetings.
-   Testimonials.
-   Announcements and notifications.

### Phase 6 --- Quality and launch

-   Security testing.
-   API and integration testing.
-   User acceptance testing.
-   Production deployment.
-   Monitoring and backup setup.
-   Admin and member training.

## 27. Testing Requirements

### Unit tests

-   Service-layer business rules.
-   Chapter capacity validation.
-   Category exclusivity.
-   Referral status transitions.
-   Conversion verification.
-   Role and scope checks.

### Integration tests

-   Authentication and token refresh.
-   Region/chapter/member CRUD.
-   Referral creation and public enquiry submission.
-   Conversion verification transaction.
-   Report calculations.
-   File upload access.

### Security tests

-   Member cannot access another chapter's private data.
-   Chapter Admin cannot access an unrelated chapter.
-   Region Admin cannot access an unrelated region.
-   Member cannot create a region or chapter.
-   Member cannot approve their own conversion.
-   Public token cannot reveal internal IDs or private notes.
-   Rate limiting blocks abusive public requests.

### Acceptance tests

-   Admin can create a region and chapter.
-   Admin can assign members and categories.
-   Member can find another member by category.
-   Member can send a referral link.
-   Customer can submit an enquiry.
-   Recipient can update referral progress.
-   Member can submit a conversion.
-   Authorised admin can verify conversion.
-   Dashboards show correct verified totals without double counting.

## 28. Deployment Architecture

```text
Users / Browsers
      |
      v
React Frontend (CDN / Web Hosting)
      |
      v
HTTPS API Gateway / Reverse Proxy
      |
      v
Spring Boot Application
      |
      +---- PostgreSQL (AWS RDS)
      |
      +---- Redis (optional)
      |
      +---- Object Storage (S3)
      |
      +---- Email / SMS Provider
      |
      +---- Monitoring and Logs
```

Deployment checklist:
- Separate development, staging, and production environments.
- Configure production secrets securely.
- Enable HTTPS and domain configuration.
- Configure database backups and restore process.
- Run Flyway/Liquibase migrations as part of controlled deployment.
- Configure health checks and monitoring.
- Configure file storage permissions.
- Set up CI/CD with tests and build checks.
- Define rollback procedure.
- Restrict production database access.

## 29. Important Business Rules to Confirm

Before development, the business owner must confirm:
1. Is chapter capacity fixed at 100 or configurable?
2. Is one business category allowed per chapter, or can multiple members share a category?
3. Can a member belong to more than one chapter?
4. Who can verify a conversion: Chapter Admin, Region Admin, or Super Admin?
5. Is conversion value based on total contract value, amount collected, or both?
6. Should customer details be visible to the referring member after referral submission?
7. Are referral links single-use, reusable, or valid for a fixed period?
8. Are email, SMS, and WhatsApp notifications required in the first release?
9. Are membership fees, payments, and renewals part of this project?
10. What exact reports and export formats are mandatory?

## 30. Final Recommended Implementation

Build the first release as a **React + Spring Boot modular monolith with
PostgreSQL**.

Recommended baseline:
- Java 21 LTS
- Spring Boot 3.x
- Spring Security + JWT
- Spring Data JPA + Hibernate
- PostgreSQL
- Flyway
- React + TypeScript + Tailwind CSS
- Docker
- AWS RDS + S3
- GitHub Actions

Start with authentication, organisation hierarchy, member management,
referrals, and conversion verification. Add meetings, attendance,
testimonials, and advanced notifications after the main referral
workflow is stable.

The most important technical principle is that **all role, region,
chapter, and member access restrictions must be enforced by the
backend**, not merely hidden in the frontend.
