# Plan: Stocks

- Spec: specs/02-stocks/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement the Stocks rules inside `lib/ration-desk.ts` using the existing `createRationDesk`, `addStock`, `getStock` and `getLowStockItems` contract. Keep one stock record per desk, persist it with the desk data through `getData`, and restore it from saved data when `createRationDesk(saved)` is called. Implement R13's Small and Large package mapping for later distribution use; do not implement distribution day behavior in this feature.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Add stock state and implement R11-R15 in the existing business-logic contract. |
| `app/page.tsx` | Changed | Add the stock view and quantity-entry controls for adding stock. |
| `tests/02-stocks.test.ts` | New | Test every R11-R15 acceptance criterion. |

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

All five values are whole numbers and never below 0. `getData()` includes this record so a newly created desk can continue with the saved stock.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk(saved?)` | Optional saved desk data | A desk with independent stock initialized to 0 or restored from saved data | R11, R15 |
| `addStock(item, quantity)` | Item string and quantity number | Success or a clear failure result; valid quantities increase only that item's stock | R12, R15 |
| `getStock()` | None | `Record<Item, number>` for flour, rice, sugar, oil and daal | R11 |
| `getLowStockItems()` | None | Items with stock 0, in stock-item order | R14 |
| Package selection, used by distribution behavior | Family member count | Small or Large package quantities | R13 |

## 5. Screens
The stock screen shows the current quantity for each of the five items and their units. It provides item selection, quantity entry and an add-stock action. After success, the updated quantity appears immediately; after failure, a clear message appears and quantities remain unchanged. Any item with stock 0 is visibly marked as low stock.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a initialized stock for all five items` | R11-a | `tests/02-stocks.test.ts` |
| `R11-b oil starts at zero litres` | R11-b | `tests/02-stocks.test.ts` |
| `R12-a add 12 to flour stock of 40` | R12-a | `tests/02-stocks.test.ts` |
| `R12-b add 1 rice quantity at minimum-plus-one` | R12-b | `tests/02-stocks.test.ts` |
| `R12-c reject adding 0 sugar` | R12-c | `tests/02-stocks.test.ts` |
| `R12-d reject negative daal quantity` | R12-d | `tests/02-stocks.test.ts` |
| `R12-e reject fractional oil quantity` | R12-e | `tests/02-stocks.test.ts` |
| `R13-a calculate package for 1 member` | R13-a | `tests/02-stocks.test.ts` |
| `R13-b calculate package for 4 members` | R13-b | `tests/02-stocks.test.ts` |
| `R13-c calculate package for 5 members` | R13-c | `tests/02-stocks.test.ts` |
| `R13-d calculate package for 20 members` | R13-d | `tests/02-stocks.test.ts` |
| `R14-a warn at flour stock 0` | R14-a | `tests/02-stocks.test.ts` |
| `R14-b no warning at flour stock 1` | R14-b | `tests/02-stocks.test.ts` |
| `R14-c no warning at sugar stock 2` | R14-c | `tests/02-stocks.test.ts` |
| `R14-d no warning at oil stock 1` | R14-d | `tests/02-stocks.test.ts` |
| `R15-a allow flour stock to reach 0` | R15-a | `tests/02-stocks.test.ts` |
| `R15-b reject rice update that would reach -1` | R15-b | `tests/02-stocks.test.ts` |
| `R15-c reject removing daal from zero stock` | R15-c | `tests/02-stocks.test.ts` |

## 7. Risks
- Stock could be omitted or shared incorrectly between desks; independent-desk tests catch this.
- An invalid item or quantity could change stock; result and unchanged-stock tests catch this.
- Package boundaries could be shifted; tests at 4 and 5 members catch the Small/Large boundary.
- The low-stock threshold could be misinterpreted; R14 tests record the approved draft threshold of 0.
