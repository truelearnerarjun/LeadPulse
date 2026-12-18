# LeadPulse

![LeadPulse: Find. Audit. Reach.](docs/images/thumbnail.webp)

**Find. Audit. Reach.** LeadPulse is an AEO lead CRM. It finds top local businesses with the official Google Places API (New), crawls their websites for contacts, audits how visible each business is to AI search, checks which ones ChatGPT, Claude, Gemini and Perplexity name, and drafts a short outreach email from what it found. Leads are tracked as a table, a Kanban board or cards.

Portfolio case study and demo film: https://portfolio-website.arjuntandon82849.workers.dev/work/leadpulse

*Screenshots use made-up demo businesses.*

| Lead table | Lead drawer |
|---|---|
| ![Lead table](docs/images/table.webp) | ![Lead drawer with AEO gap](docs/images/audit.webp) |
| **AI visibility check** | **Outreach draft** |
| ![AI visibility check](docs/images/ai-answers.webp) | ![Email draft](docs/images/email.webp) |

![Kanban pipeline](docs/images/board.webp)

---

## Features

- **Google Places Discovery**: Uses the official Google Places API (New) Text Search for top-ranked local businesses with ratings, review counts, addresses, phone numbers, websites and Google Maps links. (Replaces the old Google Maps browser scraping, which broke Google's terms and was fragile.)
- **Top 30 Extraction**: Automatically paginates to extract the top 30 businesses in strict rank order (`#1` to `#30`).
- **Parallel Deep Website Crawling**: Crawls up to 8 pages per website (Homepage, Contact Us, About Us, Team/Doctors) across multi-threaded workers.
- **Lead Intelligence**: Extracts contact emails, phone numbers, and owner/doctor candidate names.
- **Export to CSV**: Automatically writes clean, sorted CSV reports named after your search query.

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/truelearnerarjun/LeadPulse.git
cd LeadPulse
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your API keys. Business discovery needs **Places API (New)** enabled in Google Cloud on `GOOGLE_PLACES_API_KEY` (or on `GOOGLE_API_KEY`). It's billed per request with a monthly free allowance, so check Google's current pricing. Without a key it falls back to web search.
```bash
cp .env.example .env
```
*(Your `.env` file is excluded in `.gitignore` and will never be pushed to version control.)*

---

## Usage

### Run from Command Line
```bash
# Search Google Places for top 30 results
python scraper.py "hair transplant doctors in mumbai" -n 30

# Search with distance filter
python scraper.py "best dentist in bandra" -n 20 --distance "within 5km"

# Target only currently open places
python scraper.py "emergency clinics in navi mumbai" --open-now
```

### Run using Default Configuration
Configure default settings inside `scraper.py` (lines 40–54) and run:
```bash
python scraper.py
```
Output results will be saved in a sorted `.csv` file named after your keyword.

---

## Supabase Database Integration

LeadPulse includes built-in Supabase integration to persist, deduplicate, and query your scraped leads in PostgreSQL.

### 1. Set Up Supabase Table
1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **SQL Editor** in the left sidebar.
3. Open `supabase_schema.sql` from this repository, copy its contents, paste them into the SQL editor, and click **Run**.
4. This creates the `leads` table with all 25 fields, unique conflict resolution index on `identity_key`, performance indexes, and RLS policies.

### 2. Configure Credentials in `.env`
Add your Supabase project URL and API key to `.env`:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-or-service-role-key
SUPABASE_TABLE=leads
SUPABASE_AUTO_SYNC=true
```

### 3. Usage
- **Save to Supabase Button**: In the Web UI, click the **⚡ Save to Supabase** button to sync current leads on demand.
- **Auto-Sync Checkbox**: Check **Auto-save to Supabase** before searching to automatically sync every result.
- **Load Saved Leads**: Click **📂 Saved in Supabase** to load your database leads directly into the interface with full filtering and sorting.
- **Conflict-free Deduplication**: Uses Postgres `identity_key` upserts (`domain:xxx`, `phone:xxx`, or `name-address:xxx`) so repeated scrapes update records without duplicates.

## AI answer tracking

Asks ChatGPT, Claude, Gemini and Perplexity the question a customer would ask ("What are the best dentists in vashi?"),
each through its official API with web search on, and records which of your leads each AI names.

- Click **🤖 Check AI answers** under a business name, or **AI answers** in the toolbar for the whole search.
- One request per AI per search phrase; every lead from that search is matched against the same answers.
- Each result is **Named**, **Maybe named** (read the answer before quoting it) or **Not named**, with the answer text and sources.
- The email draft uses the result: a clear miss names the businesses that were recommended instead.
- Answers change from run to run and can differ from the consumer apps: they are dated snapshots.

Keys (set in `.env` and in Vercel → Settings → Environment Variables). Any AI without a key shows "Not set up":

| Variable | AI | Default model (override) |
|---|---|---|
| `OPENAI_API_KEY` | ChatGPT | `gpt-6.2-sol` (`AI_OPENAI_MODEL`) |
| `ANTHROPIC_API_KEY` | Claude (also extracts business names from every answer) | `claude-opus-5-5` (`AI_CLAUDE_MODEL`) |
| `GEMINI_API_KEY` | Gemini (a key from Google AI Studio, not the Places key) | `gemini-4-hydrogen` (`AI_GEMINI_MODEL`) |
| `PERPLEXITY_API_KEY` | Perplexity | `sonar` (`AI_PERPLEXITY_MODEL`) |

Run `supabase_migrations/2026-11-29_ai_visibility.sql` once so the results can be saved.
