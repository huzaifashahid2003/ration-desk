# Plan: Stocks

- Spec: specs/02-stocks/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement the Stocks rules inside `lib/ration-desk.ts` using the existing stock contract. Keep one stock record per desk, persist it with the desk data through `getData`, and restore it from saved data when `createRationDesk(saved)` is called. Expose package calculation as a pure helper so it can be tested without distribution behavior. The R14 threshold is provisional; stock-reduction cases for R15 are deferred to Feature 3.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Add stock state, unit metadata and the package-calculation contract; implement in-scope stock rules. |
| `app/page.tsx` | Changed | Add the stock view and quantity-entry controls for adding stock. |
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
| `createRationDesk(saved?)` | Optional saved desk data | A desk with independent stock initialized to 0 or restored from saved data | R11 |
| `addStock(item, quantity)` | Item string and quantity number | Success or a clear failure result; valid quantities increase only that item's stock | R12 |
| `getStock()` | None | `Record<Item, number>` for flour, rice, sugar, oil and daal | R11 |
| `getLowStockItems()` | None | Items with stock 0, in stock-item order (provisional threshold) | R14 |
| `ITEM_UNITS` | Item | `kg` or `litres` label | R11 |
| `getPackageForFamilySize(members)` | Valid family member count | Small or Large package quantities | R13 |

## 5. Screens
The stock screen shows the current quantity for each of the five items and renders each unit from `ITEM_UNITS`. It provides item selection, quantity entry and an add-stock action. After success, the updated quantity appears immediately; after failure, a clear message appears and quantities remain unchanged. Any item with stock 0 is provisionally marked as low stock pending client confirmation.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a initialized stock for all five items` | R11-a | `tests/02-stocks.test.ts` |
| `R11-b oil starts at zero and has litres unit metadata` | R11-b | `tests/02-stocks.test.ts` |
| `R12-a add 12 to flour stock of 40` | R12-a | `tests/02-stocks.test.ts` |
| `R12-b add 1 rice quantity at minimum-plus-one` | R12-b | `tests/02-stocks.test.ts` |
| `R12-c reject adding 0 sugar` | R12-c | `tests/02-stocks.test.ts` |
| `R12-d reject negative daal quantity` | R12-d | `tests/02-stocks.test.ts` |
| `R12-e reject fractional oil quantity` | R12-e | `tests/02-stocks.test.ts` |
| `R13-a calculate package for 1 member without distribution` | R13-a | `tests/02-stocks.test.ts` |
| `R13-b calculate package for 4 members without distribution` | R13-b | `tests/02-stocks.test.ts` |
| `R13-c calculate package for 5 members without distribution` | R13-c | `tests/02-stocks.test.ts` |
| `R13-d calculate package for 20 members without distribution` | R13-d | `tests/02-stocks.test.ts` |
| `R14-a provisional warning at flour stock 0` | R14-a | `tests/02-stocks.test.ts` |
| `R14-b provisional no warning at flour stock 1` | R14-b | `tests/02-stocks.test.ts` |
| `R14-c provisional no warning at sugar stock 2` | R14-c | `tests/02-stocks.test.ts` |
| `R14-d provisional no warning at oil stock 1` | R14-d | `tests/02-stocks.test.ts` |
| `R15-a deferred: allow stock to reach 0 through distribution` | R15-a | Future Feature 3 distribution test suite |
| `R15-b deferred: refuse distribution that would reduce rice to -1` | R15-b | Future Feature 3 distribution test suite |
| `R15-c deferred: refuse distribution requiring daal from 0` | R15-c | Future Feature 3 distribution test suite |

## 7. Risks
- Stock could be omitted or shared incorrectly between desks; independent-desk tests catch this.
- An invalid item or quantity could change stock; result and unchanged-stock tests catch this.
- Package boundaries could be shifted; tests at 4 and 5 members catch the Small/Large boundary.
- The low-stock threshold is unconfirmed; R14 tests explicitly record a provisional 0-only assumption.
- R15 decrement behavior cannot be exercised within Stocks because it has no decrement operation; Feature 3 must test the invariant during distribution.
