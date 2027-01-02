# Staffing tool

Account Leads ask for people in plain language, the Staffing Manager decides who goes where, and Leadership sees the numbers. All the data is fictional.

**Where it stands: step 1 of 5, the foundation.** You can sign in as each role. The Account Lead's page shows fixed example content. Nothing calls Mistral yet.

## Run it

You need [Docker](https://docs.docker.com/get-started/get-docker/) (running), Node 22 or newer, and Python 3.12 or newer.

**1. Start the database** (the first time downloads a few images)

```bash
npx supabase@3.8.0 start
```

This also creates the tables and the access rules.

**2. Fill in the settings**

```bash
cp .env.example .env
npx supabase@3.8.0 status
```

Copy the publishable key and the secret key that `status` prints into `.env`.

To add your Mistral API key, which is only needed from step 2, run `./scripts/set_mistral_key.sh`.

**3. Start the Python server**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app.create_demo_users
uvicorn app.main:app --reload
```

**4. Start the screens**, in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and choose a role. To see two roles side by side, open a second tab: each tab has its own login.

## Useful commands

| What | Command |
| --- | --- |
| Run the tests (needs the database and the demo users) | `cd backend && python -m pytest` |
| Check the types and build the screens | `cd frontend && npm run build` |
| Browse the database | http://127.0.0.1:54323 |
| Browse the API | http://127.0.0.1:8000/docs |
| Empty the database and run the migrations again | `npx supabase@3.8.0 db reset`, then `python -m app.create_demo_users` |
| Stop the database | `npx supabase@3.8.0 stop` |

## How it fits together

```
React (frontend/)  ->  Python (backend/)  ->  Supabase (supabase/)
only screens           all the logic          database and login
```

React never talks to the database. Python reaches it in two ways, both in `backend/app/database.py`:

- **`read_as_user`** is for everything a screen shows. The database itself filters the rows for that user (row level security), and the connection can't write.
- **`full_access`** is for changes, and later for the search. The access rules don't apply to it, so the Python function that uses it must check the role.

| To understand | Open |
| --- | --- |
| The tables | `supabase/migrations/20270102000001_tables.sql` |
| Who can read what | `supabase/migrations/20270102000002_access_rules.sql` |
| Signing in | `backend/app/auth.py` |
| The look: colours, font, corners | `frontend/src/index.css` |
| The Account Lead's page | `frontend/src/pages/ProjectPage.tsx` |
| The example content | `frontend/src/example/customerX.ts` |
