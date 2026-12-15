# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
A welfare desk in Karachi gives free monthly ration to families who need it. Today they use a register and WhatsApp, so some families take ration twice, stock runs out without warning, and nobody knows how many families were helped. You will build their web app.

## 2. Tech and folders
Folder	Purpose
app/	Application pages and UI
lib/	Business logic and rules
tests/	Automated tests
specs/	Feature specifications, plans and tasks

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
Read the feature's Spec.md, Plan.md and Tasks.md first.
Do not start coding before reviewing all three files.
Complete one task at a time.
Ask for approval before making decisions not defined in the specifications.
Stop after completing each task and report the result.

## 5. Code rules
Use small functions with clear names.
Avoid unnecessary code duplication.
Do not install new libraries without asking for approval.
Keep business logic separate from UI code.

## 6. Testing rules
Every acceptance criterion must have a corresponding test.
Use the rule ID in test names.
Test both valid and invalid inputs.
Run relevant tests after completing each task.
Do not claim tests passed unless they actually pass.
Never delete, skip, or weaken existing tests without explicit approval.

## 7. Git rules
Never commit directly to main.
Create a separate branch for each feature.
Use clear commit messages.
Review changes before creating a pull request.
Merge changes through pull requests only.

## 8. Safety and data
- Use only fictional data in examples and tests.
- Never display a family's full CNIC. Always use the masked format: 42101-*******-1.
- Do not expose personal information unnecessarily.
- Do not install new packages without asking for approval.
- Do not delete files or existing data without asking for approval.
- Validate all user inputs before saving data.
- Never modify or delete existing family records without following the defined permissions.
- Never expose, hardcode, or commit secrets, API keys, passwords, or credentials.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- The implementation matches the approved specification and plan.
- All acceptance criteria for the task are implemented.
- Relevant automated tests pass.
- No existing tests are broken.
- The application builds successfully.
- The completed task is marked as done in Tasks.md.
- Changes are reviewed and reported before creating a pull request.


## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- `getPackageForFamilySize(members: number): Record<Item, number>` returns the package for a valid family size.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
