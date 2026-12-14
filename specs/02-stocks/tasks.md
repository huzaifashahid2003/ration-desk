# Tasks: Stocks

- Plan: specs/02-stocks/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11): Add R11 stock-initialization tests first. | Files: `tests/02-stocks.test.ts` | Done when: tests named R11-a and R11-b cover all five items starting at 0 and oil starting at 0 litres.
- [ ] 2 (R12): Add R12 valid and invalid add-stock tests before code. | Files: `tests/02-stocks.test.ts` | Done when: tests named R12-a through R12-e cover adding 12 kg, quantity 1, zero, negative and fractional quantities and unchanged stock after failures.
- [ ] 3 (R13): Add R13 package-boundary tests using the pure package calculator, not distribution. | Files: `tests/02-stocks.test.ts` | Done when: tests named R13-a through R13-d call `getPackageForFamilySize` for 1, 4, 5 and 20 members and assert the exact Small and Large quantities.
- [ ] 4 (R14): Add provisional R14 low-stock tests before code. | Files: `tests/02-stocks.test.ts` | Done when: tests named R14-a through R14-d cover stock 0, 1, 2 and 1 and clearly identify the zero-only threshold as unconfirmed.
- [x] 5 (R15; deferred to Feature 3): Preserve the non-negative invariant and defer decrement scenarios to Distribution. | Files: `specs/02-stocks/spec.md`, `specs/02-stocks/plan.md`, `specs/02-stocks/tasks.md` | Done when: R15 remains stated, the decrement examples are explicitly deferred, and Feature 2 does not test distribution behavior.
- [ ] 6 (R11, R12): Implement saved and initialized stock state plus validated stock additions. | Files: `lib/ration-desk.ts` | Done when: R11-a, R11-b, R12-a through R12-e pass; invalid additions return clear failures without changing stock.
- [ ] 7 (R13, R14): Implement package mapping and low-stock reporting. | Files: `lib/ration-desk.ts` | Done when: R13-a through R13-d and provisional R14-a through R14-d pass.
- [ ] 8 (R11, R12, R14): Add the stock screen using the existing stock functions. | Files: `app/page.tsx`, `app/globals.css` | Done when: the page shows all five quantities and units, can add valid stock, shows clear failures and marks the provisional 0-stock items as low.
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both `npm test` and `npm run build` are green and `specs/02-stocks/spec.md` Status is changed to Done.
