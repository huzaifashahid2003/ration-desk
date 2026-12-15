# Plan: Monthly Report

- Spec: specs/04-monthly-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement R22-R25 inside `lib/ration-desk.ts` through the existing `getMonthlyReport(month)` contract. Filter persisted successful distribution records by the `YYYY-MM` distribution date, deduplicate families for monthly and area counts, and sum the package quantities recorded for each successful distribution.
Use the existing family and distribution data so R25 can identify eligible families that were not served and return CNICs in the existing `notServed` format. The order of missed-family records is unresolved. Add one report UI section that displays the selected month, total families, all five area counts, all five item usage totals and missed eligible families. Generate R26 CSV content from the same report data shown on screen and keep the exact column layout, filename and CNIC display unresolved until the client confirms them.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implement `getMonthlyReport(month)` with R22-R25 filtering and totals. |
| `app/page.tsx` | Changed | Add the monthly-report section and month selection to the existing page flow. |
| `app/monthly-report-section.tsx` | New | Render month controls, R22-R25 report values and the R26 CSV download action. |
| `app/globals.css` | Changed | Style the monthly report and CSV download control using existing project conventions. |
| `tests/04-monthly-report.test.ts` | New | Test R22-R25 business-logic criteria and R26 CSV data behavior. |
| `tests/04-monthly-report-ui.test.ts` | New | Test report rendering and CSV download markup or action. |

## 3. Data
The report reads `families` and successful `distributions` from saved desk data. It does not add a separate report store.

```ts
{
  familiesServed: 12,
  byArea: {
    "Naya Nazimabad": 2,
    Orangi: 3,
    Korangi: 2,
    Lyari: 2,
    Malir: 3
  },
  stockUsed: {
    flour: 40,
    rice: 20,
    sugar: 8,
    oil: 8,
    daal: 8
  },
  notServed: ["42101-1234567-1"]
}
```

CNIC display in the report screen and CSV is unresolved; the existing `notServed` contract remains in the rules layer.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | Month string in `YYYY-MM` form | `MonthlyReport` with total families, area counts, item usage and missed eligible CNICs | R22, R23, R24, R25 |
| `createRationDesk(saved?)` | Existing saved desk data | Restored desk data including distribution records | R22-R25 |
| `getData()` | None | Saved desk data used to restore successful distributions | R22-R25 |
| Monthly report screen | Selected month and desk | Report values and CSV download | R22-R26 |

## 5. Screens
The supervisor selects a calendar month and sees R22's unique served-family count, R23's five area rows including zeroes, R24's five item usage totals with units and R25's current eligible families that were not served. The CSV download action exports the displayed report data and does not change any desk state. Exact CSV columns, filename and missed-family CNIC display remain provisional because the client did not confirm them.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R22-a: December has zero served families` | R22-a | `tests/04-monthly-report.test.ts` |
| `R22-b: December has one served family after one distribution` | R22-b | `tests/04-monthly-report.test.ts` |
| `R22-c: December has twelve served families` | R22-c | `tests/04-monthly-report.test.ts` |
| `R22-d: one family with two distributions is counted once` | R22-d | `tests/04-monthly-report.test.ts` |
| `R22-e: December distribution is excluded from January` | R22-e | `tests/04-monthly-report.test.ts` |
| `R22-f: January distribution is included in January` | R22-f | `tests/04-monthly-report.test.ts` |
| `R23-a: Orangi is 3 and all other areas are 0` | R23-a | `tests/04-monthly-report.test.ts` |
| `R23-b: Korangi is 1 and all other areas are 0` | R23-b | `tests/04-monthly-report.test.ts` |
| `R23-c: Malir is 2 and all other areas remain visible` | R23-c | `tests/04-monthly-report.test.ts` |
| `R23-d: repeated distributions still count each area family once` | R23-d | `tests/04-monthly-report.test.ts` |
| `R24-a: no December distributions use zero of every item` | R24-a | `tests/04-monthly-report.test.ts` |
| `R24-b: one Small package uses exact Small quantities` | R24-b | `tests/04-monthly-report.test.ts` |
| `R24-c: one Large package uses exact Large quantities` | R24-c | `tests/04-monthly-report.test.ts` |
| `R24-d: two Small and one Large package use combined totals` | R24-d | `tests/04-monthly-report.test.ts` |
| `R24-e: November excludes a December 31 Small package` | R24-e | `tests/04-monthly-report.test.ts` |
| `R24-f: December excludes a January 1 Large package` | R24-f | `tests/04-monthly-report.test.ts` |
| `R25-a: all three eligible families with no distributions are listed` | R25-a | `tests/04-monthly-report.test.ts` |
| `R25-b: only the eligible unserved family is listed` | R25-b | `tests/04-monthly-report.test.ts` |
| `R25-c: December-distributed eligible family is missed in January` | R25-c | `tests/04-monthly-report.test.ts` |
| `R25-d: successful distribution prevents duplicate-attempt family being missed` | R25-d | `tests/04-monthly-report.test.ts` |
| `R25-e: not-eligible family is excluded from missed list` | R25-e | `tests/04-monthly-report.test.ts` |
| `R26-a: CSV download content matches the valid December report` | R26-a | `tests/04-monthly-report.test.ts`, `tests/04-monthly-report-ui.test.ts` |
| `R26-b: CSV preserves zero total, five areas, usage totals and missed families` | R26-b | `tests/04-monthly-report.test.ts`, `tests/04-monthly-report-ui.test.ts` |
| `R26-c: CSV escapes comma-containing family names and areas` | R26-c | `tests/04-monthly-report.test.ts`, `tests/04-monthly-report-ui.test.ts` |
| `R22-R25 report screen: all report sections and values are displayed` | R22-R25 screen behavior | `tests/04-monthly-report-ui.test.ts` |

## 7. Risks
- Incorrect month filtering could count distributions across month boundaries; tests for December 31 and January 1 isolate this risk.
- Deduplicating only final totals but not area totals could overcount repeated distributions; R22-d and R23-d catch this.
- Summing families instead of recorded package quantities could produce wrong item usage; R24-d and R24-f catch this.
- R25 could use historical or review status incorrectly; tests preserve current-status behavior and make point-in-time status remain unconfirmed.
- Missed-family record order is unresolved: do not assume registration order until the client confirms it.
- CNIC masking in the report screen and CSV is unresolved: do not treat masked or full-CNIC display as an approved requirement.
- CSV layout could diverge from the shown report; R26 tests verify consistent values and do not establish an unconfirmed CNIC-display requirement.
