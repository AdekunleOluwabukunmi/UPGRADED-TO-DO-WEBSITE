# MVP Product Requirements Document: TUDU (To-Do List Web App)

**Status:** Ready for Architecture & Build  
**Scope:** PDF Core MVP + Approved Auth/Profile/Theme Additions  
**Source:** Warm Up Exercise Brief (Dec 9, 2026) + TUDU Figma Prototype + Stakeholder Auth/Profile Specs

---

## 1. Objective & Scope Guardrails
Build and deploy **TUDU**, a secure, multi-user to-do list web application from an empty repository to a **live public HTTPS URL**.

**Strict PDF Compliance Rule:**
* Every required item in the PDF brief must work end-to-end on the **live public HTTPS URL** before any optional polish is prioritized. A feature that works locally but fails on the live URL counts as missing.
* Google Sign-In and Dark Mode (listed as stretch goals in the PDF) are included per stakeholder scope, **never at the expense of the core email/password login, list/item CRUD, security isolation, or the judge test account**.

---

## 2. Target Users
1. **First-Time Individual Users:** Sign up via Email/Password or Google, organize tasks into lists, and check off items on mobile or desktop with zero instructions.
2. **Evaluators / Judges:** Test the live URL using both the pre-seeded **email + password test account** (must bypass verification/onboarding walls) and newly registered accounts, verifying responsiveness, cross-device persistence, and IDOR security.
3. **External Developers:** Clone the repo and run the app locally using only the `README`.

---

## 3. Functional Requirements

### 3.1 Authentication, Verification & Profile
| ID | Requirement | Acceptance Criteria |
| :--- | :--- | :--- |
| **AUTH-1** | **Email Sign Up** | New user signs up with `First Name`, `Last Name`, `Username`, `Email`, and `Password` (min 8 chars). Passwords are never stored in plaintext (hashed via bcrypt/argon2 or managed auth). |
| **AUTH-2** | **Email Verification** | Standard email/password sign-ups (including `@gmail.com`) trigger a verification step (link or OTP code). Unverified users see a clear *"Verify your email"* prompt with a **Resend** option before full workspace access (pre-seeded judge test account is marked `email_verified = true`). |
| **AUTH-3** | **Google Sign-In (OAuth)** | Users can click **Continue with Google**. OAuth auto-populates verified `email`, `first_name`, and `last_name`. |
| **AUTH-4** | **Post-Google Username** | Users signing in with Google who do not yet have a `username` are prompted (or given the option in Profile) to add a unique `username`. |
| **AUTH-5** | **Log In / Log Out** | Registered users can log in with Email (or Username) + Password, or via Google. Clicking **Log out** invalidates the session and redirects to `/login`. |
| **AUTH-6** | **Session Persistence & Expiry** | Session persists across page refreshes until logout or expiry. Expired sessions redirect cleanly to the **Session expired** view with a **Return to login** CTA. |
| **AUTH-7** | **Access Control** | Signed-out visitors cannot view or reach any list/item data. UI redirects to `/login`; API endpoints return `401 Unauthorized`. |
| **AUTH-8** | **Validation & Errors** | Clear, field-level and form-level errors for: empty fields, invalid email format, short password (< 8 chars), duplicate email/username, and wrong credentials (*"That email and password don't match."*). |
| **PROF-1** | **Profile & Theme** | Profile view/modal displays `First Name`, `Last Name`, `Username` (editable/addable), `Email` (with verified badge), **Light / Dark theme toggle** (persisted per user/device), and **Log out**. |

### 3.2 Lists
| ID | Requirement | Acceptance Criteria |
| :--- | :--- | :--- |
| **LIST-1** | **Create List** | Logged-in user can create a new list with a non-empty name (via `+ New list` CTA or mobile `New` tab). |
| **LIST-2** | **Rename List** | User can rename any list they own (from the list detail header). |
| **LIST-3** | **Delete List** | User can delete a list they own **only after an explicit confirmation step** stating the list name and warning that its tasks will be removed. Cascade-deletes all items in the list. |
| **LIST-4** | **List Isolation** | User sees all of their own lists, and strictly zero lists belonging to other users. |
| **LIST-5** | **Open Item Count** | Each list displays its live count of open (not done) items on Overview, My Lists, and List Detail views. |

### 3.3 Items
| ID | Requirement | Acceptance Criteria |
| :--- | :--- | :--- |
| **ITEM-1** | **Add Item** | User can add a non-empty text item to any list they own. |
| **ITEM-2** | **Edit Item** | User can edit the text of an existing item in a list they own. |
| **ITEM-3** | **Toggle Done** | User can mark an open item as done, and mark a done item as not done again. |
| **ITEM-4** | **Done Visual State** | Done items are visibly distinct from open items (checked fill + strikethrough text + muted color, positioned below open items). |
| **ITEM-5** | **Delete Item** | User can delete an individual item from a list they own. |
| **ITEM-6** | **Overview & Progress** | Workspace Overview shows personalized greeting (*"Good morning, [First Name]."*), quick-access list icons with open counts, a **Task Progress** summary (`X of Y tasks complete`), and an open-tasks overview feed. *(Note: No due-date picker is required in MVP; due dates remain V2 per PDF.)* |

### 3.4 Data, Security & Cross-Device Sync
| ID | Requirement | Acceptance Criteria |
| :--- | :--- | :--- |
| **DATA-1** | **Server Persistence** | All user profiles, lists, and items are stored in a server-side database, not solely in the browser. |
| **DATA-2** | **Cross-Device Sync** | Logging into the same account on a different browser or device displays the exact same lists, items, and profile data. |
| **DATA-3** | **IDOR Protection** | One user can never read, modify, or delete another user's lists or items, including via URL edits (`/lists/:id`) or forged API requests (`403`/`404` server-side). |
| **SEC-1** | **Secrets & Transport** | Zero secrets or API keys committed to Git; all live traffic served over HTTPS. |

---

## 4. Non-Functional Requirements
* **Responsive UI:** Usable on mobile (`~375px`) and desktop without horizontal overflow or clipped controls.
* **Zero-Instruction Usability:** Sign up → create list → add & tick off item must be self-explanatory without docs.
* **Hosting & Uptime:** Deployed to a public HTTPS URL and kept online through the judging period.
* **Reproducibility:** Another developer can run the app locally using only the `README`.

---

## 5. Data Model Sketch

### `User`
* `id` (UUID, PK)
* `email` (String, Unique, Not Null, Indexed)
* `email_verified` (Boolean, Default `false`, Not Null)
* `first_name` (String, Not Null)
* `last_name` (String, Not Null)
* `username` (String, Unique, Nullable for initial Google OAuth before user adds it, Indexed)
* `password_hash` (String, Nullable when `auth_provider = 'google'`)
* `auth_provider` (Enum: `'email' | 'google'`, Not Null)
* `theme_preference` (Enum: `'light' | 'dark'`, Default `'light'`)
* `created_at`, `updated_at` (Timestamps)

### `TodoList`
* `id` (UUID, PK)
* `user_id` (UUID, FK -> `User.id`, Not Null, Indexed)
* `name` (String, Not Null)
* `icon` (String, Optional/Default for UI icon badge)
* `color_key` (String, Optional/Default)
* `created_at`, `updated_at` (Timestamps)

### `TodoItem`
* `id` (UUID, PK)
* `list_id` (UUID, FK -> `TodoList.id`, On Delete Cascade, Not Null, Indexed)
* `user_id` (UUID, FK -> `User.id`, Not Null, Indexed)
* `text` (String, Not Null)
* `is_done` (Boolean, Default `false`, Not Null)
* `created_at`, `updated_at` (Timestamps)

---

## 6. Open Decisions to Confirm Before Build
1. **Email Verification Scope:** Apply to all email/password sign-ups (recommended) or literally only `@gmail.com`?
2. **Username for Google Users:** Required step immediately after first Google login, or optional/dismissible prompt (also editable in Profile)?
3. **Overview Feed Label:** Figma shows *"Today"* with `Today` badges; since due dates are a V2 stretch goal in the PDF, confirm labeling this **"Up Next"** or **"Recent Open Tasks"** so judges don't look for a missing due-date picker.
4. **Build Stack & Auth/Email Providers:** Confirm framework, DB, Google OAuth credentials, and email sender (e.g., Supabase Auth, Clerk, or Resend/SMTP).

---

## 7. Launch Deliverables Checklist (From PDF)
- [ ] **Live URL** of the deployed HTTPS app (must work end-to-end)
- [ ] **Repository link** (shared with judges if private; zero committed secrets)
- [ ] **README** covering: what was built, stack & hosting, local run steps (including OAuth/email env setup), and known issues
- [ ] **Test account** (email + password, pre-verified, with ≥1 list and mixed open/done items)
- [ ] *(Optional)* Demo video (≤ 3 minutes)
