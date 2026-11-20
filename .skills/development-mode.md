## Client-Side Development Mode — Minimize Token and Tool Usage

Work only on the frontend scope explicitly requested.

Optimize for:

* minimal file reads
* minimal tool calls
* minimal code changes
* minimal verification
* reuse of existing components and styles
* no unnecessary exploration

Do not attempt to understand or improve the entire frontend before making the requested change.

### Repository exploration

Before editing:

1. Read only the route/page/component directly involved.
2. Read only its immediately imported components when necessary.
3. Read the relevant shared UI component only if you plan to reuse or modify it.
4. Read global styles/theme/config only if the requested change actually depends on them.

Do NOT:

* scan the entire frontend directory
* inspect every page for consistency
* read unrelated dashboards
* inspect the backend unless frontend behavior cannot be understood without it
* search the entire repository repeatedly
* read large files when a targeted search/snippet is sufficient
* investigate unrelated components or architecture

Prefer targeted searches for exact component names, routes, props, API functions, or CSS classes.

---

## Scope discipline

Modify only files required for the requested UI change.

For example:

If asked to redesign:

`/student/dashboard`

Do not also modify:

* company dashboard
* college dashboard
* admin dashboard
* login/register pages
* global navigation
* backend APIs
* unrelated shared components

unless the requested page cannot function correctly without that change.

If a shared component change would affect many pages, prefer a local implementation unless reuse clearly provides a meaningful benefit.

Do not perform unrelated refactors.

---

## UI implementation rules

Prefer the existing:

* component library
* design tokens
* typography
* spacing system
* icons
* buttons
* forms
* tables
* cards
* badges
* layout primitives

Do not create a new design system.

Do not introduce new dependencies unless absolutely necessary.

Do not install packages just to implement simple UI behavior that can be achieved with the existing stack.

Do not replace working components merely because another implementation might be cleaner.

---

## Styling rules

For styling/layout requests:

* change only the relevant component styles
* reuse existing utility classes/tokens
* avoid unnecessary abstractions
* avoid creating excessive wrapper components
* avoid rewriting components that only require layout changes
* preserve existing behavior unless behavior changes were requested

Do not perform repository-wide formatting or CSS cleanup.

---

## Design reference usage

If I provide references such as:

* Handshake
* Simplify
* Greenhouse
* Stripe
* Linear
* another screenshot/product

use them as **design direction**, not as a reason to rebuild the entire application.

Extract only the relevant patterns such as:

* information hierarchy
* density
* spacing
* table structure
* status presentation
* navigation
* filtering
* action placement

Adapt those patterns to the existing application architecture.

Do not attempt to reproduce the reference pixel-for-pixel.

---

## Avoid AI-dashboard overengineering

Do not automatically add:

* decorative charts
* fake analytics
* gradient KPI cards
* excessive cards
* glassmorphism
* excessive shadows
* animations
* new icon libraries
* decorative illustrations
* placeholder features
* invented statistics
* functionality not supported by existing data

Only display data already available from the application unless I explicitly ask for mocked data.

---

## API usage

Reuse existing API hooks/services/functions whenever possible.

Before creating a new API function:

1. Search specifically for an existing implementation.
2. Reuse it if suitable.
3. Create a new one only if necessary.

Do not redesign the API layer.

Do not modify backend code during a frontend-only task unless I explicitly request it.

If required backend data does not exist, leave the unsupported feature out and mention it at the end rather than implementing a backend feature automatically.

---

## Testing and verification

Use the smallest verification appropriate to the change.

For simple visual changes:

* do not run the full test suite
* do not run E2E tests
* do not run backend tests

For component/logic changes:

* run only the relevant targeted test if one already exists

For TypeScript changes:

* run a targeted type check when possible
* otherwise run the project's normal type check once if necessary

For build-sensitive changes:

* run the frontend build only when there is a meaningful risk of compilation failure

Do not repeatedly run:

* `npm test`
* `pnpm test`
* `npm run build`
* `pnpm build`
* Playwright
* Cypress
* full lint
* full TypeScript checks

after every small edit.

Prefer:

implement → one relevant verification → stop.

---

## Browser and screenshot usage

Do not automatically launch a browser or inspect every viewport.

Use browser/UI verification only when:

* the task specifically requires visual validation
* layout correctness cannot reasonably be determined from the code
* I explicitly ask for browser testing

If browser verification is needed:

* inspect only the changed route
* use one representative desktop viewport
* inspect mobile only if responsive behavior was part of the request
* avoid repeated screenshot cycles for tiny cosmetic differences

Do not perform pixel-perfect iteration unless explicitly requested.

---

## Responsive design

Preserve reasonable responsiveness, but do not exhaustively test every breakpoint.

For a normal dashboard change:

* ensure the layout does not obviously break on smaller screens
* use the project's existing responsive conventions
* do not perform dedicated tablet/mobile redesign unless requested

---

## Error handling

If you encounter an unrelated frontend issue:

* do not investigate it deeply
* do not fix it automatically
* mention it briefly in the final response if relevant

If the requested feature exposes a small directly related bug, fix only that bug.

Do not turn the task into general frontend cleanup.

---

## File-change budget

Prefer modifying the fewest files possible.

Typical UI task target:

* 1–3 files for a page redesign
* 1–5 files for a small feature

Exceed this only when genuinely required by the requested functionality.

Before adding another file, ask internally:

"Is this required for the requested feature?"

If not, do not modify it.

---

## Token-efficient reasoning

Avoid repeatedly summarizing the repository or restating the task.

Do not produce extensive implementation plans unless the task genuinely requires one.

Do not repeatedly reread files already inspected unless they have changed or specific information is missing.

Prefer acting on existing context rather than re-exploring the same code.

When searching, use exact targeted searches instead of broad repository scans.

---

## Completion rule

Once:

1. the requested UI/feature is implemented,
2. the relevant page compiles logically,
3. the smallest necessary verification passes,

STOP.

Do not continue with:

* additional polish
* refactors
* repository cleanup
* additional tests
* documentation
* accessibility audits
* performance audits
* SEO improvements
* browser compatibility testing
* dependency upgrades
* codebase-wide consistency changes

unless specifically requested.

### Final response

Keep the final response concise.

Report:

* files/components changed
* what changed
* verification performed
* anything intentionally left untouched because it was outside scope

Do not provide a long implementation diary.
