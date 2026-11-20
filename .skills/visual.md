
# Strict Visual-Change Mode

For visual, CSS, Tailwind, spacing, typography, color, border, shadow, layout, and styling changes:

DO NOT perform runtime/browser verification unless I explicitly request it.

Specifically, do not:

* launch Chromium, Chrome, Firefox, or WebKit
* use Playwright or Cypress
* use `npm exec`, `npx`, or similar commands to temporarily install/run browser tools
* install or download browser automation packages
* take screenshots
* create screenshot comparison workflows
* log into the application for visual inspection
* call authentication APIs to prepare browser sessions
* extract or manipulate authentication cookies
* inspect backend authentication implementation
* create browser storage/session files
* start browser-based development servers solely for verification
* inspect unrelated backend files
* perform responsive browser testing
* perform visual regression testing

For a CSS-only or presentation-only change:

1. inspect the relevant frontend component
2. make the requested change
3. optionally run the existing targeted linter on that file once, if already configured
4. STOP

Code inspection is sufficient for ordinary visual changes.

Do not attempt to prove visually that the change works.

If visual confirmation would be useful, mention in the final response that browser verification was intentionally not performed.

Never use `npm exec --yes`, `npx`, package downloading, or temporary tooling for verification unless I explicitly request it.

## Authentication boundary

For frontend visual work, do not:

* inspect backend authentication handlers
* search cookie implementation
* log into seeded accounts
* generate authenticated browser sessions
* read seeding credentials
* call login endpoints

Authentication investigation is outside scope unless the task itself is about authentication.

## Tool-call budget

For a simple styling task, target:

* 1–3 relevant file reads
* 1 edit operation
* at most 1 existing lint/type-check command

Do not escalate beyond this unless the code change fails or I explicitly ask for broader verification.

Once the requested visual change is applied, stop.
