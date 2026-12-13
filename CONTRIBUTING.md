# Contributing to Aqion Procure AI

Thanks for helping improve this portal. It is a Next.js app with seeded records under `src/data` and an optional Python crawler in `scripts/live_crawler.py`.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Report a bug

Open a [bug report](.github/ISSUE_TEMPLATE/bug_report.md). Include the steps you took, what you expected, your Node.js version, and the browser if the bug is in the UI.

Do not paste secrets, passwords, or someone else's private phone number or email.

Security issues go to jaferm@aqionlabs.com. See [SECURITY.md](SECURITY.md). Please do not file those as public issues.

## Suggest a feature

Open a [feature request](.github/ISSUE_TEMPLATE/feature_request.md). Describe the behavior you want and which screen or data file it affects. This app reads local seed data; a request that assumes a live government portal feed needs to say that the feed does not exist yet.

## Set up a development environment

1. Install Node.js and npm. The maintainer checks this repo with Node.js 22.
2. Clone the repository and install JavaScript dependencies:

   ```bash
   git clone https://github.com/Jaferdecodesai/AqionProcureAI.git
   cd AqionProcureAI
   npm install
   ```

3. No environment variables are required. `.env.example` records that. Copy it to `.env.local` only when you introduce a real local override, and never commit `.env.local`.
4. Start the app:

   ```bash
   npm run dev
   ```

   The dev server listens on [http://localhost:3007](http://localhost:3007).

5. To work on the crawler, install Python 3, then:

   ```bash
   python3 -m pip install playwright
   python3 -m playwright install chromium
   ```

## Tests and lint

There is no automated test suite and no `npm test` script.

Before you open a pull request, run:

```bash
npm run build
npm run lint
```

`npm run build` compiles the Next.js app. `npm run lint` runs `next lint`. No ESLint config is committed, so the command prompts for a setup and exits non-zero. That failure is the current state of the repo. Do not add an ESLint config inside an unrelated pull request. Still run the build.

Check the screen or API route you changed. Useful manual checks:

- `npm run dev`, then use the tab you edited
- `curl "http://localhost:3007/api/scrape?target=tenders"`

## Branch and pull request flow

1. Branch from the latest `main`.
2. Use a short branch name such as `fix/mobile-overflow` or `feat/tender-filter`.
3. Keep the change focused.
4. Open a pull request into `main` and fill in the pull request template.
5. Do not force-push to `main`. Do not rewrite published history to remove a secret unless the repository owner has agreed. If you find a credential, follow [SECURITY.md](SECURITY.md) instead of opening a public patch that reprints it.

## Commit style

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add emirate filter to the workers tab
fix: keep the tender table inside the viewport
chore: refresh the gitignore
docs: correct the scrape API examples
```

Recent history already uses `feat:` and `chore:` subjects. Match that.

Write the subject in the imperative, keep it specific, and use the body when the reason is not obvious from the diff.

## Seed data

Records under `src/data` ship with the app, including phone numbers and email addresses used as sample contacts. Do not add real people's private contact details. Do not commit API keys or the contents of `.env.local`.
