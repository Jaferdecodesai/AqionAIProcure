# Security Policy

## Supported versions

Security fixes land on the `main` branch. This repository does not publish other supported release lines.

## Reporting a vulnerability

Report vulnerabilities privately by email to **jaferm@aqionlabs.com**.

Include:

- What the issue is
- How to reproduce it, without exposing other people's data
- The commit you tested, if you know it
- How to reach you if you want a reply

Do not open a public GitHub issue, pull request, or discussion for an unfixed vulnerability.

The maintainer will acknowledge the report by email and follow up on the same thread. Please give them time to investigate before any public disclosure.

## Secrets

This app does not need API keys, tokens, passwords, or database URLs to run. Do not commit them. If a change introduces one, store the value in a gitignored `.env.local` file and add only the variable name to `.env.example`.
