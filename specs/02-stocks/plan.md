# Plan: Stocks

- Spec: specs/02-stocks/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement the Stocks rules inside `lib/ration-desk.ts` using the existing stock contract. Keep stock with each desk's existing persisted data: include it in `getData()` and restore it from saved data when `createRationDesk(saved)` is called. This follows the existing project-wide persistence requirement and does not add a new Stocks business rule. Expose package calculation as a pure helper so it can be tested without distribution behavior. The R14 threshold is provisional and unconfirmed; stock-reduction cases for R15 are deferred to Feature 3.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Add stock state, unit metadata and the package-calculation contract; implement in-scope stock rules. |
| `app/page.tsx` | Changed | Add the stock view and quantity-entry controls for adding stock. |
| `app/stock-section.tsx` | New | Render stock, package tables, low-stock warnings and the stock-add form. |
| `app/globals.css` | Changed | Style the stock view and quantity-entry controls. |
| `tests/02-stocks.test.ts` | New | Test in-scope R11-R14 criteria; R15 decrement criteria are deferred to Feature 3. |

## 3. Data
Stock is stored as one record per desk:

```ts
{
  flour: 40,
  rice: 20,
  sugar: 4,
  oil: 6,
  daal: 8
}
```

All five values are whole numbers and never below 0. `ITEM_UNITS` maps flour, rice, sugar and daal to `kg`, and oil to `litres`. `getData()` includes the stock record so a newly created desk can continue with the saved stock.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk(saved?)` | Optional saved desk data | A desk with stock initialized to 0 or restored from saved data | R11 |
| `addStock(item, quantity)` | Item string and quantity number | Success or a clear failure result; valid quantities increase only that item's stock | R12 |
| `getStock()` | None | `Record<Item, number>` for flour, rice, sugar, oil and daal | R11 |
| `getLowStockItems()` | None | Items considered low under the provisional R14 threshold | R14 |
| `ITEM_UNITS` | Item | `kg` or `litres` label | R11 |
| `getPackageForFamilySize(members)` | Valid family member count | Small or Large package quantities | R13 |

Any deterministic ordering of `getLowStockItems()` results, if needed, is an internal implementation detail and is not a business requirement.

## 5. Screens
The stock screen shows the current quantity for each of the five items in a table, renders each unit from `ITEM_UNITS`, and displays both package tables from the existing package calculator. It provides item selection, quantity entry and an add-stock action through the existing stock functions. A consolidated warning names all currently low items and updates with the current desk data; the zero-only R14 threshold remains provisional and unconfirmed.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a initialized stock for all five items` | R11-a | `tests/02-stocks.test.ts` |
| `R11-b oil starts at zero and has litres unit metadata` | R11-b | `tests/02-stocks.test.ts` |
| `R11-c displays all stock items and their units in a table` | Stock table displays all five items and their units | `tests/02-stocks.test.ts` |
| `R11-d shows updated quantities in the stock table` | Stock table reflects desk quantities after an addition | `tests/02-stocks.test.ts` |
| `R12-h displays exactly the five stock choices and quantity controls` | Stock form has five items, quantity input and submit button | `tests/02-stocks.test.ts` |
| `R11-persistence: round-trips stock through getData and createRationDesk(saved)` | Stock is included in saved desk data and restored through the existing project persistence contract | `tests/02-stocks.test.ts` |
| `R11-isolation: keeps stock separate between desks` | A stock change in one desk does not change another desk's stock, consistent with the existing desk-data contract | `tests/02-stocks.test.ts` |
| `R12-a add 12 to flour stock of 40` | R12-a | `tests/02-stocks.test.ts` |
| `R12-b add 1 rice quantity at minimum-plus-one` | R12-b | `tests/02-stocks.test.ts` |
| `R12-c reject adding 0 sugar` | R12-c | `tests/02-stocks.test.ts` |
| `R12-d reject negative daal quantity` | R12-d | `tests/02-stocks.test.ts` |
| `R12-e reject fractional oil quantity` | R12-e | `tests/02-stocks.test.ts` |
| `R12-f reject adding stock to an unknown item` | R11: only the five specified items are tracked | `tests/02-stocks.test.ts` |
| `R12-g preserve all stock after an invalid addition` | Spec §5: a failed stock update does not change other items | `tests/02-stocks.test.ts` |
| `R13-a calculate package for 1 member without distribution` | R13-a | `tests/02-stocks.test.ts` |
| `R13-b calculate package for 4 members without distribution` | R13-b | `tests/02-stocks.test.ts` |
| `R13-c calculate package for 5 members without distribution` | R13-c | `tests/02-stocks.test.ts` |
| `R13-d calculate package for 20 members without distribution` | R13-d | `tests/02-stocks.test.ts` |
| `R13-e displays both packages with every quantity and unit` | Small and Large package tables display all specified quantities and units | `tests/02-stocks.test.ts` |
| `R14-a provisional warning at flour stock 0` | R14-a | `tests/02-stocks.test.ts` |
| `R14-b provisional no warning at flour stock 1` | R14-b | `tests/02-stocks.test.ts` |
| `R14-c provisional no warning at sugar stock 2` | R14-c | `tests/02-stocks.test.ts` |
| `R14-d provisional no warning at oil stock 1` | R14-d | `tests/02-stocks.test.ts` |
| `R14-e names every item currently considered low in one warning` | Consolidated warning names all low-stock items | `tests/02-stocks.test.ts` |
| `R14-f updates the consolidated warning after stock changes` | Warning reflects current stock state | `tests/02-stocks.test.ts` |
| `R14-g hides the consolidated warning when no items are low` | No stale warning after all stock is positive | `tests/02-stocks.test.ts` |
| `R14-h exact-threshold behavior` | Blocked pending client confirmation of the threshold and equality behavior | `tests/02-stocks.test.ts` (TODO) |
| `R15-a: allows stock to reach 0 after an exact-package distribution` | R15-a; assert flour decreases from 10 kg to 0 kg after a successful Small-package distribution | `tests/03-Distributionday.test.ts` (Feature 3) |
| `R15-b: refuses distribution that would reduce rice below 0 without side effects` | R15-b; a 5-member family needs 10 kg rice but has 9 kg; refuse and preserve stock and distribution state | `tests/03-Distributionday.test.ts` (Feature 3) |
| `R15-c: refuses distribution when daal stock is 0 without side effects` | R15-c; a 1-member family needs 2 kg daal but has 0; refuse and preserve stock and distribution state | `tests/03-Distributionday.test.ts` (Feature 3) |

## 7. Risks
- Stock could be omitted or shared incorrectly between desks; independent-desk tests catch this.
- An invalid item or quantity could change stock; result and unchanged-stock tests catch this.
- Package boundaries could be shifted; tests at 4 and 5 members catch the Small/Large boundary.
- The low-stock threshold is unconfirmed; R14 tests explicitly record a provisional 0-only assumption.
- R15 decrement behavior cannot be exercised within Stocks because it has no decrement operation; Feature 3 must add the explicitly named R15-a, R15-b and R15-c tests to `tests/03-Distributionday.test.ts`.
