# Krushi Sahaaya

> A zero-cost agricultural labour marketplace for Karnataka farmers and local worker teams.

<p align="center">
  <a href="https://krushi-sahaaya.vercel.app"><strong>Open the live web app</strong></a>
  |
  <a href="https://github.com/MAHANTHESHVINU/krushi-sahaaya/issues">Report an issue</a>
</p>

Krushi Sahaaya helps landowners find reliable agricultural workers in teams of any size. Workers can create a profile, describe their team and skills, and receive enquiries directly from farmers. The application supports English and Kannada and keeps payments outside the platform so the pilot can remain free to operate.

## Product vision

```mermaid
flowchart LR
    F[Farmer / landowner] -->|Searches by village, skill or work| D[Krushi Sahaaya]
    W[Worker or team leader] -->|Registers availability and skills| D
    D -->|Shows moderated profiles and jobs| F
    F -->|Contacts team directly| W
    F -->|Posts a work requirement| D
    D -->|Sends an enquiry| W
```

## What is available today

| Area | Current capability |
| --- | --- |
| Discovery | Browse worker teams and agricultural jobs in guest mode |
| Worker profiles | Team name, worker count, village, phone, skills, availability and description |
| Job posts | Crop/work type, village, required workers, wage, date and description |
| Enquiries | Farmers can express interest in a job; owners can view and update enquiry status |
| Accounts | Email sign-up and sign-in through Supabase Auth |
| Moderation | New worker and job submissions enter a pending state for admin review |
| Languages | English and Kannada interface toggle |
| Payments | Not collected or processed in the application; parties coordinate payment directly |
| Platforms | Responsive web app today; Expo foundation ready for Android packaging |

## Main user journeys

### Farmer journey

```mermaid
flowchart TD
    A[Open Krushi Sahaaya] --> B{Need an account?}
    B -->|No| C[Browse workers and jobs]
    B -->|Yes| D[Create farmer account]
    C --> E[Search village, skill or work type]
    D --> E
    E --> F[Review a worker team or job]
    F --> G[Call a worker or express interest]
    G --> H[Coordinate work and payment directly]
```

### Worker or team leader journey

```mermaid
flowchart TD
    A[Create worker account] --> B[Add team profile]
    B --> C[Enter village, skills and availability]
    C --> D[Submit for moderation]
    D --> E{Approved?}
    E -->|Yes| F[Profile becomes discoverable]
    E -->|Needs changes| G[Update profile and resubmit]
    F --> H[Receive calls and enquiries from farmers]
```

## Screens and roles

```text
Guest
 ├── Home: search and browse approved workers/jobs
 ├── Worker details: view team information and contact
 └── Job details: view requirement and express interest

Signed-in farmer
 ├── Home: search and contact
 ├── Post a job
 └── My listings: manage jobs and review enquiries

Signed-in worker / team leader
 ├── Home: manage worker profile
 └── My listings: edit profile and monitor approval status

Administrator
 └── Moderation: approve, reject or remove pending listings
```

## Technology

| Layer | Technology |
| --- | --- |
| UI | React Native + React Native Web |
| App runtime | Expo SDK 58 |
| Language | TypeScript |
| Backend | Supabase Auth and PostgreSQL |
| Web hosting | Vercel |
| Source control | GitHub |
| Cost model | Free-tier services for the pilot; no in-app payments |

## Repository structure

```text
krushi-sahaaya/
├── App.tsx                 # Application screens, navigation and role-based UI
├── lib/
│   └── data.ts             # Supabase queries and application data types
├── supabase/
│   └── schema.sql          # Tables, indexes, grants and Row Level Security policies
├── assets/                 # Expo and application assets
├── app.json                # Expo configuration
├── index.ts                # Expo entry point
├── .env.example            # Required environment variable names
└── package.json            # Scripts and dependencies
```

## Run locally

### Requirements

- Node.js 18 or newer
- npm
- A Supabase project

### Install and configure

```bash
git clone https://github.com/MAHANTHESHVINU/krushi-sahaaya.git
cd krushi-sahaaya
npm install
```

Create a local `.env` file from `.env.example`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

In Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). The schema creates the application tables and Row Level Security policies used by the app.

### Start the app

```bash
npm run web       # Web development server
npm start         # Expo developer menu
npm run android   # Android emulator or connected device
```

Before committing a change, run the TypeScript check and production web export:

```bash
npx tsc --noEmit
npx expo export --platform web
```

## Supabase data model

```mermaid
erDiagram
    AUTH_USERS ||--o{ WORKERS : owns
    AUTH_USERS ||--o{ JOBS : posts
    JOBS ||--o{ APPLICATIONS : receives
    AUTH_USERS ||--o{ APPLICATIONS : submits

    WORKERS {
        uuid id PK
        uuid owner_id FK
        text team_name
        text village
        int worker_count
        text status
    }
    JOBS {
        uuid id PK
        uuid owner_id FK
        text title
        text village
        int workers_needed
        numeric wage_per_day
        text status
    }
    APPLICATIONS {
        uuid id PK
        uuid job_id FK
        uuid applicant_id FK
        text applicant_name
        text applicant_phone
        text status
    }
```

Row Level Security keeps public browsing limited to approved listings, while owners can manage their own profiles, jobs and enquiries. Never place a Supabase service-role key in this web or mobile client.

## Deployment

The production web app is deployed from the `main` branch on Vercel.

- Live site: [krushi-sahaaya.vercel.app](https://krushi-sahaaya.vercel.app)
- GitHub repository: [MAHANTHESHVINU/krushi-sahaaya](https://github.com/MAHANTHESHVINU/krushi-sahaaya)
- Vercel build command: `npx expo export --platform web`
- Vercel output directory: `dist`

Configure these Vercel environment variables for Preview and Production:

```text
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

Every push to `main` triggers a new Vercel deployment through the GitHub integration.

## Product principles

- **Local first:** village, taluk and district information should be easy to enter and search.
- **Trust before scale:** listings are moderated before they become publicly discoverable.
- **Simple contact:** farmers and workers can call each other without a complicated booking flow.
- **Transparent pricing:** the app displays the worker or farmer’s stated daily wage but does not handle money.
- **Accessible language:** English and Kannada are first-class interface languages.
- **Low operating cost:** use free tiers and avoid features that require paid infrastructure during the pilot.

## Roadmap

- [ ] Improve Kannada translations across all form validation and moderation messages
- [ ] Add location filters for taluk and district
- [ ] Add verified phone indicator and duplicate-profile checks
- [ ] Add ratings and completed-work history with privacy safeguards
- [ ] Add WhatsApp contact shortcut where supported
- [ ] Package and test the Android release with Expo
- [ ] Add analytics that do not expose personal contact information

## Contributing

1. Create a feature branch from `main`.
2. Keep changes focused and test with `npx tsc --noEmit`.
3. Run the web export before opening a pull request.
4. Explain database or Row Level Security changes in the pull request description.

## License

This project is released under the [MIT License](./LICENSE).
