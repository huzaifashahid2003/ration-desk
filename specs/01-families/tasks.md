# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1-a, R1-b, R2-a–R2-c): Add five separate acceptance tests; R1-a must verify the submitted name is saved. | Files: tests/01-families.test.ts | Estimate: 25 min | Done when: each criterion has its own test and the R1-a assertion checks the saved family name.
- [ ] 2 (R2-d–R2-g, R3-a–R3-d): Add eight separate acceptance tests. | Files: tests/01-families.test.ts | Estimate: 25 min | Done when: each listed criterion has its own test.
- [ ] 3 (R4-a, R4-b, R5-a–R5-d): Add six separate acceptance tests. | Files: tests/01-families.test.ts | Estimate: 25 min | Done when: each listed criterion has its own test.
- [ ] 4 (R5-e–R5-g, R6-a, R6-b, R7-a–R7-c): Add eight separate acceptance tests. | Files: tests/01-families.test.ts | Estimate: 30 min | Done when: each listed criterion has its own test.
- [ ] 5 (R8-a–R8-d): Add four separate classification tests. | Files: tests/01-families.test.ts | Estimate: 20 min | Done when: each test calls registerFamily with the specified inputs and asserts the returned status.
- [ ] 6 (R8-e–R8-g, R9-a, R10-a, R10-b): Add six separate acceptance tests. | Files: tests/01-families.test.ts | Estimate: 25 min | Done when: R8 tests call registerFamily and assert returned statuses, R9 tests the helper examples, and R10 tests assert both no save and a clear field-identifying error.
- [ ] 7 (R1, R7; API contract): Add saved-data round-trip, desk-isolation and explicit-stub tests. | Files: tests/01-families.test.ts | Estimate: 25 min | Done when: each contract check has a separate test; round-trip verification is reserved for after registration implementation.
- [ ] 8 (R1, R7; API contract): Implement createRationDesk initialization and explicit unavailable stubs for stock, distribution and report methods. | Files: lib/ration-desk.ts | Estimate: 30 min | Done when: the factory initializes and every required non-Families method is present and explicitly unavailable; do not require saved-data round-trip to pass yet.
- [ ] 9 (R9): Implement maskCnic for valid formatted CNICs. | Files: lib/ration-desk.ts | Estimate: 20 min | Done when: the R9 helper test passes for both examples.
- [ ] 10 (R1–R4, R10): Implement registration validation for name, CNIC, phone and area. | Files: lib/ration-desk.ts | Estimate: 30 min | Done when: corresponding tests pass and invalid submissions save nothing with clear errors.
- [ ] 11 (R5, R6, R10): Implement member-count and whole-rupee income validation. | Files: lib/ration-desk.ts | Estimate: 25 min | Done when: corresponding tests pass; invalid member counts save nothing and identify the member-count error.
- [ ] 12 (R7): Implement duplicate-CNIC rejection and family retrieval. | Files: lib/ration-desk.ts | Estimate: 25 min | Done when: all R7 tests pass, including the unchanged existing record.
- [ ] 13 (R8): Implement income-per-person classification. | Files: lib/ration-desk.ts | Estimate: 25 min | Done when: all R8 tests call registerFamily with the specified inputs and assert returned statuses, including eligible for 2 members with Rs 16,000 income.
- [ ] 14 (R1, R7; API contract): Verify the saved-data round-trip using the test written in task 7, after registration implementation. | Files: tests/01-families.test.ts, lib/ration-desk.ts | Estimate: 25 min | Done when: a registered family restored from getData() is returned with its saved name and status.
- [ ] 15 (R1–R10): Connect the registration screen to the library; include both the page and library in its Files list. | Files: app/page.tsx, lib/ration-desk.ts | Estimate: 30 min | Done when: the form shows status or clear errors, uses maskCnic for displayed CNICs, and keeps business rules in the library. Rendered-screen masking remains unverified.
- [ ] 16 (R1–R10; API contract): Run npm test and npm run build. | Files: package.json, tests/01-families.test.ts, lib/ration-desk.ts, app/page.tsx | Estimate: 30 min | Done when: both commands pass.
