# Creative & Digital Contributions Portal

A lightweight Bootstrap + Supabase portfolio/CMS for documenting annual creative, digital, AI and presentation contributions with a small amount of relevant analytics.

## Structure

- `index.html` — CMO-facing portal
- `admin/login.html` — CMS login
- `admin/index.html` — CMS entries manager
- `assets/css/style.css` — public UI
- `assets/css/admin.css` — CMS UI
- `assets/js/app.js` — filtering, gallery, chart, video modal
- `assets/js/admin.js` — authentication and CRUD
- `assets/js/config.js` — Supabase configuration
- `assets/js/sample-data.js` — demo/fallback content
- `assets/img/` — placeholder media
- `supabase/schema.sql` — database tables and RLS policies

## Tech Stack

Bootstrap 5.3, Vanilla JavaScript, Chart.js, GLightbox, Supabase PostgreSQL/Auth/Storage, Manrope (local licensed font fallback) and Inter.

## Quick Preview

Open `index.html` in a local web server. The project ships with `useSampleData: true` so the public portal works immediately.

For example:

```bash
python3 -m http.server 8000
```

Then browse to `http://localhost:8000`.

## Supabase Setup

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication, create the CMS admin user.
4. In Storage, create a **public** bucket named `portfolio-media`.
5. Open `assets/js/config.js` and replace:
   - `YOUR_SUPABASE_URL`
   - `YOUR_SUPABASE_ANON_KEY`
6. Change `useSampleData` to `false`.
7. Open `/admin/login.html` and sign in.

## CMS Fields

Each contribution contains title, section, date, auto-derived year/quarter, description, status, media type, media URL, optional video/deck URL, orientation and visibility.

## Statuses

- Published
- Completed
- Presented
- Proposed
- Liked — On Hold
- Rejected
- In Progress

## Fonts

The CSS is configured for `GT-Walsheim-Regular`. Place your licensed `Manrope via Google Fonts` file inside `assets/fonts/` (and optionally `Manrope via Google Fonts` as a fallback). The public and admin stylesheets will then load it automatically. Do not distribute licensed font files unless permitted by your licence.

## Notes

The current CMS uses URL fields for media so the project stays framework-free and simple. After creating the Supabase Storage bucket, upload images/videos in Supabase and paste their public URLs into the CMS. A direct file uploader can be added later without changing the database model.

## Dashboard layout update
The viewer portal now uses a fixed dashboard shell rather than one long page. The left sidebar switches between Overview and the six contribution areas, while the right workspace renders only the selected section. Year and quarter filters remain persistent in the top bar. On mobile, the sidebar becomes an off-canvas navigation panel.

## Current contribution sections
- Moment Marketing
- AI Creative Visuals
- Initiative Ideas Proposed
- AI Enablement & Brand Automation
- AI Tools & Models Explored
- Website Excellence & Digital Experience
- Executive Communications & Strategic Presentations

The public sidebar uses shortened labels for readability while section page titles retain the full formal names.
