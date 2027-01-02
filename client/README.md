# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Admin portal and enquiries

- The portal is at `/admin`. It manages listings and shows website enquiries.
- `public/api/index.php` and `lib.php` are the backend. It needs PHP 7.4+ with `pdo_sqlite` and `gd`.
- The database and sessions live in `jameenx-data`, next to the web root and outside it. Deploys do not touch it. **Back it up**: it holds every lead and listing.
- Uploaded photos are stored in `/uploads/listings` in the web root.
- Articles and the Analytics and search engine codes are also managed in the portal.
- The database is filled from `src/data/listings.json` the first time the API runs. After that, edit listings in the portal, not in that file.
- To set or reset the password, use the button on the sign-in page. The link is emailed to `ADMIN_EMAIL` and also written to `jameenx-data/password-link.txt`.
- An enquiry is emailed to `ADMIN_EMAIL` only if it cannot be saved in the portal.
- `npm run dev` has no PHP, so it shows the listings from `listings.json`, and the portal and server-made pages are unavailable. For the whole site, run `npm run build` and then `php -S localhost:8080 -t dist dist/index.php`.

## Pages and search engines

Every address is served as complete HTML by `public/index.php`, which uses `public/api/site.php`.

- **React pages** (home, landing pages, forms) are turned into HTML during `npm run build` by `scripts/prerender.mjs`. Their titles and descriptions are in `src/data/site/pages.json`. A new React page needs a route in `App.tsx` **and** an entry there, or it returns 404.
- **Server pages** are made from the live database: `/p/...` (properties), `/hyderabad/...` (types and areas) and `/insights/...` (articles). React shows their HTML as it is.
- Types and areas are in `src/data/site/categories.json` and `localities.json`. `match` decides which listings appear. A type or area page is marked `noindex` and left out of the sitemap until it has a listing. A combined page such as `/hyderabad/kokapet/food-court-space` needs three.
- `/sitemap.xml` is made on request, so new listings and articles appear in it at once.
- A property address ends in its ID, which is what finds it. If the title changes, the old address redirects.
- `articles.json` only fills the database once. After that, edit articles in the portal.
