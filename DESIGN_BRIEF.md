# Design Brief: TUDU (To-Do List Web App)

**References:** [MVP_PRD.md](./MVP_PRD.md) · Design Philosophy aligned with [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) · Layout inspired by TUDU Figma Prototype

---

## 1. Design Principles (3 Non-Negotiable Rules)

1. **Warm Paper & Tactile Focus:** Combine the TUDU prototype's friendly clarity (owl mascot, personalized greeting, unmistakable hierarchy) with warm editorial stationery colors (`#fff4ec`–`#3b1f14`). Use crisp `1.5px` borders and clean surface shifts instead of blurry drop-shadow fog or purple SaaS defaults.
2. **Zero-Friction Core Loop:** Every view prioritizes one primary job—Auth screens focus on fast entry (Email or Google), Overview highlights lists and progress at a glance, and List Detail pins `Add a task...` directly above the task list.
3. **Honest Feedback & Safe Destructive Actions:** Never leave users guessing. Show field-specific validation inline, lock submit buttons during requests, revert failed optimistic toggles with a clear error, and gate list deletion behind an explicit confirmation modal.

---

## 2. Visual Direction

* **Mood:** Warm, encouraging, calm, and tactile—friendly enough to feel personal (*"Good morning, Alex."*), disciplined enough to stay distraction-free.
* **Layout & Mascot Reference (from TUDU Figma):**
  * **Auth Split View (Desktop):** Left form column + right tinted brand panel featuring the TUDU owl mascot in concentric rings and headline (*"Your tasks, in focus."*). On mobile, collapses into a compact top mascot banner card above the form.
  * **Workspace Shell:** Persistent left sidebar (`Overview`, `My lists`, `Profile`, `Log out`) on desktop; clean top bar + fixed bottom navigation (`Overview`, `Lists`, `New`, `Profile`) on mobile.
* **What to Avoid:**
  * **Do not keep the Figma's generic purple/lavender palette**—re-skin the entire TUDU architecture into your custom warm peach/terracotta/espresso palette (`#fff4ec`, `#ffc9a8`, `#ff8a5b`, `#e84a27`, `#3b1f14`) with full Light & Dark mode support.
  * **Do not use `Inter`**—use `Plus Jakarta Sans` + `Fraunces` (or bold `Plus Jakarta Sans` display headings) + `JetBrains Mono` (`tabular-nums`).
  * **Never put white text on `#ff8a5b`** (`2.32:1` fails WCAG)—use `#3b1f14` espresso ink (`6.49:1`).

---

## 3. Design Tokens (Light & Dark Themes)

### 3.1 Light Mode Palette (Default)
| Token | Hex | Contrast Notes | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#fff4ec` | `13.94:1` with `#3b1f14` | Page background, workspace canvas, input fill |
| `--bg-surface` | `#ffc9a8` | `10.18:1` with `#3b1f14` | Auth brand panel, Task Progress card, active nav highlight, secondary badges |
| `--bg-elevated` | `#fff9f5` | Derived light warm card | Task list container, My Lists card, Profile modal, Sidebar |
| `--bg-subtle-hover` | `#ffe5d4` | Derived 50% surface tint | Row hover, secondary button hover, skeleton loaders |
| `--color-primary` | `#ff8a5b` | `6.49:1` with `#3b1f14` | Primary buttons (`Log in`, `Create account`, `+ New list`, `Add`), checked checkbox fill, progress bar fill |
| `--color-accent` | `#e84a27` | `3.57:1` on `#fff4ec` (3:1 UI/large) | Focus rings, active list ring/bar, destructive button border/icon |
| `--color-error-text` | `#b83214` | `5.46:1` on `#fff4ec` | Small inline validation & error messages (`"That email and password don't match."`) |
| `--text-primary` | `#3b1f14` | `13.94:1` on `#fff4ec` | Headings, task text, primary button labels, strong borders |
| `--text-muted` | `#7a5547` | `5.80:1` on `#fff4ec` | Subtitles, placeholders, done item text, metadata |
| `--border-strong` | `#3b1f14` | High-contrast edge | `1.5px` borders on primary controls, checkboxes, modals |
| `--border-subtle` | `rgba(59, 31, 20, 0.14)` | Hairline divider | Task row dividers, card outlines |

### 3.2 Dark Mode Palette (Toggled in Profile)
| Token | Hex | Contrast Notes | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#1a100c` | `17.27:1` with `#fff4ec` | Dark workspace & page canvas |
| `--bg-surface` | `#291913` | `15.61:1` with `#fff4ec` | Sidebar, cards, Task Progress card, Auth brand panel |
| `--bg-elevated` | `#3b251c` | `13.22:1` with `#fff4ec` | Modals, inputs, active nav highlight |
| `--color-primary` | `#ff8a5b` | `6.49:1` with `#3b1f14` button text | Primary CTA buttons, active checkbox fill, progress bar |
| `--color-accent` | `#ff6b4a` | `6.64:1` on `#1a100c`, `6.00:1` on `#291913` | Focus rings, active borders, inline error text |
| `--text-primary` | `#fff4ec` | `17.27:1` on `#1a100c` | Primary headings, body & item text |
| `--text-muted` | `#d6b8a8` | `9.08:1` on `#291913` | Muted subtitles, placeholders, done item text |
| `--border-subtle` | `rgba(255, 244, 236, 0.16)` | Crisp warm hairline | Card outlines, row dividers |

### 3.3 Typography, Spacing, Radius & Shadows
* **Fonts:** Headings `'Plus Jakarta Sans'` (700/800, tight tracking `-0.02em`) or `'Fraunces'` display greeting; Body `'Plus Jakarta Sans'` (400/500/600); Counts `'JetBrains Mono'` (`tabular-nums`).
* **Type Scale:** `28px` (Page title / Greeting), `20px` (Section/Card title), `16px` (Inputs & task text—prevents iOS zoom), `14px` (Nav, buttons, subtitles, errors), `12px` (Eyebrows, open counts, helper hints).
* **Spacing Scale:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`.
* **Border Radius:** `6px` (checkboxes, icon buttons), `10px` (inputs, buttons, nav items), `16px` (cards, modals), `9999px` (list icon circles, open count pills).
* **Shadows:** Minimal hairline cards (`1px solid var(--border-subtle)`) + tactile button press (`2px 2px 0px #3b1f14` in Light Mode; clean border highlight in Dark Mode).

---

## 4. Screen Inventory (Complete MVP)

| Screen / View | Route / Trigger | Purpose |
| :--- | :--- | :--- |
| **1. Login** | `/login` | Sign in with Email/Username + Password or **Continue with Google**; shows inline credential errors |
| **2. Sign Up** | `/signup` | Register with `First Name`, `Last Name`, `Username`, `Email`, `Password` or **Continue with Google** |
| **3. Verify Email** | `/verify-email` | Prompts email/password sign-ups to verify their email address (with **Resend email** & **Change email / Log out**) |
| **4. Set Username (Google Post-Auth)** | `/onboarding/username` (or modal) | Prompts new Google users to add a `username` (with option to save or skip if optional) |
| **5. Session Expired** | `/session-expired` (or state on `/login`) | Explains session timeout (*"Session expired — For your security, please log in again."*) with **Return to login** CTA |
| **6. Workspace Overview** | `/app` | Greeting (`"Good morning, [First Name]."`), horizontal **My lists** circles + open counts, **Open Tasks** overview card, **Task Progress** card, **TUDU Tip** card, `+ New list` CTA |
| **7. My Lists Directory** | `/app/lists` | Full vertical directory of all owned lists with icon, name, and open task count + `+ New list` CTA |
| **8. List Detail** | `/app/lists/:id` | Active list header (inline **Rename**, **Delete** button, open count), **`Add a task...` + `Add`** bar, **Tasks** card (checkbox, text, inline edit, delete), and list **Task Progress** bar |
| **9. Create / Rename List Modal** | Modal | Focused modal (or inline input) to enter list name and optional icon/color |
| **10. Delete List Confirmation Modal** | Modal | Confirms permanent deletion of the named list and all its items |
| **11. Profile & Settings** | Modal (Desktop) / Tab View (Mobile) | Displays & edits `First Name`, `Last Name`, `Username` (including adding one for Google users), `Email` + verification badge, **Light / Dark theme toggle**, and **Log out** |

---

## 5. User Flows

### Flow A: Email Sign-Up + Verification
1. Visitor opens `/login` → clicks **Sign up** (`/signup`).
2. Enters `First Name`, `Last Name`, `Username`, `Email`, `Password` (≥ 8 chars, `Show/Hide` toggle available) → clicks **Create account**.
3. Server validates uniqueness of `email` and `username` → creates account (`email_verified = false`) → sends verification email → redirects to `/verify-email`.
4. User clicks verification link (or enters code) → `email_verified = true` → enters `/app` (Workspace Overview).

### Flow B: Google Sign-In + Username Setup
1. User clicks **Continue with Google** on `/login` or `/signup`.
2. Google OAuth authenticates and returns verified `email`, `first_name`, `last_name`.
3. If first login (`username == null`): app routes to **Add a username** step (save unique username or skip to `/app`, still editable anytime in **Profile**).
4. Existing Google user lands directly in `/app`.

### Flow C: Returning Email/Username Login & Session Expiry
1. User enters Email (or Username) + Password → **Log in** → lands in `/app`.
2. If wrong credentials → inline error below Password (`"That email and password don't match."`).
3. If session expires mid-use → API returns `401` → app clears session and displays **Session expired** screen with **Return to login**.

### Flow D: List & Task Management
1. From **Overview** or **My lists**, user clicks **`+ New list`** → enters name → list appears in My Lists and opens List Detail.
2. In **List Detail**:
   * **Add task:** Type in `Add a task...` → press `Enter` or click `Add`.
   * **Complete / Reopen:** Click checkbox → item toggles done (strikethrough + muted + moves below open items); open count and Task Progress bar update immediately.
   * **Edit task:** Click pencil icon → inline text input → `Enter` saves, `Esc` cancels.
   * **Delete task:** Click trash icon → item removes immediately; open count updates.
   * **Rename list:** Click pencil next to list title → inline edit → save.
   * **Delete list:** Click trash icon next to list title → **Delete List Confirmation Modal** → confirm → cascade-deletes list & items → returns to `/app/lists`.

### Flow E: Profile & Theme Switch
1. User clicks **Profile** (sidebar bottom on desktop, bottom nav tab on mobile).
2. Views `Email` (with verified status), edits `First Name` / `Last Name` / `Username`, toggles **Light / Dark theme** (applies immediately and persists to DB + `localStorage`), or clicks **Log out**.

---

## 6. Per-Screen Layout

* **Auth Screens (`/login`, `/signup`, `/verify-email`, `/session-expired`):**
  * *Desktop:* 50/50 split. Left (`#fff4ec`): TUDU wordmark + owl badge, bold title, subtitle, **Continue with Google** button, `or` hairline divider, stacked labeled fields, primary `#ff8a5b` CTA, footer link. Right (`#ffc9a8` Light / `#291913` Dark): `"A LITTLE MORE FOCUS"` eyebrow, owl illustration inside concentric rings, `"Your tasks, in focus."` headline, short subcopy.
  * *Mobile:* Compact `#ffc9a8` / `#291913` top mascot banner (`~120px` tall) + TUDU wordmark + stacked form below.
* **Workspace Overview (`/app`):**
  * *Desktop:* `240px` left sidebar (`TUDU` logo, `WORKSPACE`: `Overview`, `My lists`; bottom: `Profile`, `Log out`) + fluid main content:
    * Top row: `"Good morning, [First Name]."` + subtitle on left; **`+ New list`** (`#ff8a5b`) button on right.
    * **My lists** strip: Horizontal row of circular list icons (`Work`, `Personal`, etc.) showing list name + `N open`, ending with a `+ New list` circle.
    * Bottom 2-column content grid: Left (`2fr`) **Open Tasks** card (recent open items across lists with list pill tags and checkbox); Right (`1fr`) **Task Progress** card (`#ffc9a8` / `#291913` with owl + progress bar `"X of Y tasks complete"`) stacked above **TUDU Tip** card.
* **My Lists (`/app/lists`):**
  * Header (`"My lists"` + `+ New list` button) over a clean elevated card listing each `TodoList` row (circular icon, title, `N open tasks`, right chevron `>`).
* **List Detail (`/app/lists/:id`):**
  * `< Overview` (or `< My lists`) back link -> `MY LISTS` eyebrow -> Large list title + `N open tasks` + right-aligned `Rename` (pencil) & `Delete` (red-tinted trash) icon buttons -> Full-width `Add a task...` input + `Add` button -> **Tasks** card (header `"Tasks"` + `N open` pill + flat hairline-separated rows with checkbox, label, pencil, trash) -> **Task Progress** bar below.
* **Profile (Desktop Modal / Mobile Full Screen):**
  * Header (`"Your profile"`), **Account Info** (`Email` + Verified pill, `First Name`, `Last Name`, `Username` with inline Save), **Appearance** (segmented `Light` / `Dark` theme toggle), and **Log out** footer action.

---

## 7. Component Library

| Component | Variants | States |
| :--- | :--- | :--- |
| **Button** | `primary` (`#ff8a5b` fill, `#3b1f14` text), `google` (`#fff9f5` / `#3b251c` + Google mark + `1.5px` border), `secondary` (subtle surface), `icon-edit`, `icon-delete` (tinted `#e84a27/12`) | Default, Hover, Active (tactile press), Focus (`2px #e84a27`), Disabled, Loading spinner |
| **TextInput** | `standard` (16px text, `radius-md`), `password` (paired with `Show/Hide` button), `inline-edit` | Default, Focus (`2px #e84a27`), Error (`#b83214` / `#ff6b4a` border + message below), Disabled |
| **ListCircleTile** | `list-item` (circular icon + name + `N open`), `add-new` (dashed `+` circle) | Default, Hover, Focus |
| **TaskRow** | `open`, `done`, `editing`, `overview-row` (includes list tag pill) | Open, Done (checked `#ff8a5b`, strikethrough `#7a5547`/`#d6b8a8`), Editing (inline input + Save/Cancel), Hover/Touch (edit & delete visible) |
| **ProgressCard** | `compact` (List detail), `featured` (Overview with owl) | `0%` empty, partial `X of Y`, `100%` complete |
| **ThemeToggle** | `segmented` (`Light` / `Dark`) | Light active, Dark active |
| **ConfirmModal** | `delete-list` | Open (focus-trapped), Submitting (buttons disabled) |

---

## 8. Screen States Matrix

| Screen | Empty | Loading | Error | Success | Offline |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Login / Sign Up** | Blank fields, autofocus first field | Primary/Google button shows spinner; inputs locked | Red border on offending input + inline error text below | Redirect to `/verify-email`, username onboarding, or `/app` | Banner: *"You're offline. Reconnect to sign in."* |
| **Verify Email** | *"Check your inbox for [email]"* + Resend button | Resend button disabled with *"Sending..."* | *"Invalid or expired verification link"* + Resend CTA | Redirect to `/app` with verified badge | Banner warning resend requires connection |
| **Overview / My Lists** | Mascot prompt + *"Create your first list"* CTA | Skeleton circles + skeleton task rows | *"Couldn't load your lists. Retry"* | Lists, open counts & progress bar rendered | Persistent offline top bar; write actions disabled |
| **List Detail** | *"No tasks in [List Name] yet. Add one above."* | 4 skeleton task rows | Failed mutation reverts optimistic UI + error toast | Task added/toggled/edited/deleted; open count updates | Persistent offline bar; prevents fake-saved mutations |

---

## 9. Responsive Behaviour

* **Mobile (`< 768px`):**
  * Auth right panel moves to a compact top banner card; single-column form below.
  * Sidebar disappears; replaced by top bar (`TUDU` logo + Profile button) and fixed bottom tab bar (`Overview`, `Lists`, `New`, `Profile`).
  * Horizontal scroll on **My lists** circle strip if > 4 lists.
  * Task row `Edit` and `Delete` icon buttons remain **always visible** (no hover dependency).
  * Minimum `44px × 44px` tap targets; `16px` input font size to prevent iOS auto-zoom.
* **Tablet (`768px – 1023px`):**
  * Narrow `220px` sidebar; Overview right-rail cards (`Task Progress`, `TUDU Tip`) stack below the `Open Tasks` card.
* **Desktop (`>= 1024px`):**
  * `240px` sidebar + spacious main canvas; Overview shows 2-column grid (`Open Tasks` + right-rail `Task Progress` & `TUDU Tip`); Profile opens as a centered modal.

---

## 10. Accessibility

* **Verified Contrast Ratios (WCAG 2.1):**
  * *Light Mode:* `#3b1f14` on `#fff4ec` (**13.94:1** AAA), `#3b1f14` on `#ffc9a8` (**10.18:1** AAA), `#3b1f14` on `#ff8a5b` (**6.49:1** AA), `#b83214` error text on `#fff4ec` (**5.46:1** AA).
  * *Dark Mode:* `#fff4ec` on `#1a100c` (**17.27:1** AAA), `#fff4ec` on `#291913` (**15.61:1** AAA), `#d6b8a8` muted text on `#291913` (**9.08:1** AAA), `#ff6b4a` accent/error text on `#291913` (**6.00:1** AA), `#3b1f14` on `#ff8a5b` (**6.49:1** AA).
* **Focus Order & Keyboard Navigation:**
  * Visible `2px solid #e84a27` (Light) / `#ff6b4a` (Dark) focus ring on `:focus-visible`.
  * `Enter` submits forms, creates lists/tasks, or saves inline edits; `Escape` cancels inline edits and closes modals; `Space` toggles checkboxes.
  * Semantic landmarks (`<nav>`, `<main>`, `<button>`, `<input type="checkbox">`), `role="alert"` on validation errors, `aria-label` on icon-only edit/delete/show-password buttons, and focus trapping inside modals.
