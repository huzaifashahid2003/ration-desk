# Plan: Distribution Day

- Spec: specs/03-distribution-day/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Use the existing `distribute(cnic, date)` business-logic contract and keep all eligibility, monthly-limit, package, stock and slip decisions in the rules layer.
Validate the registered family and all refusal conditions before changing stock or saving a successful distribution.
Use the stock state from Feature 02; do not duplicate or bypass stock-management rules.
Persist successful distribution history so monthly limits and slip numbering remain correct after saved data is restored.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implement distribution validation, monthly history, package stock checks, deductions and slip allocation through the existing contract. |
| `app/page.tsx` | Changed | Integrate the distribution form and stock refresh into the existing application. |
| `app/distribution-section.tsx` | New | Render the distribution form, refusal/status feedback and complete masked-CNIC success slip. |
| `app/globals.css` | Changed | Style the distribution form and slip using existing project conventions. |
| `tests/03-Distributionday.test.ts` | New/Existing | Cover R16-R21 business rules, refusal invariants, persistence and monthly/slip boundaries. |
| `tests/03-distribution-ui.test.ts` | New | Verify distribution form fields and complete masked-CNIC slip markup. |

## 3. Data
Persist successful distribution records alongside existing family and stock data. Refused attempts do not create records.

```text
distributions:
  - cnic: "42101-1234567-1"
    date: "2026-12-01"
    slip: "1"
    package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
```

The slip is stored as text to match the existing `distribute` result contract; the unconfirmed plain-integer display assumption remains provisional.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | CNIC and distribution date | Success with slip and package, or a clear refusal result | R16, R17, R18, R19, R20, R21 |
| `getFamily(cnic)` | CNIC | Registered family or no match | R16, R17 |
| `getStock()` | None | Current quantity for every stock item | R19, R20 |
| `getData()` | None | Saved data including successful distribution history | R18, R21 |

## 5. Screens
The volunteer enters or selects a family's CNIC and the distribution date, then submits a distribution attempt. Show a clear refusal message without a slip when the attempt is refused. On success, show the package and its slip number. Do not expose a family's full CNIC in displayed results.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R16-a: accepts eligible family at Rs 7,999 per person` | R16-a | `tests/03-Distributionday.test.ts` |
| `R16-b: accepts eligible family at Rs 8,000 per person` | R16-b | `tests/03-Distributionday.test.ts` |
| `R16-c: refuses review family at Rs 8,001 without side effects` | R16-c | `tests/03-Distributionday.test.ts` |
| `R16-d: refuses review family at Rs 11,999 without side effects` | R16-d | `tests/03-Distributionday.test.ts` |
| `R16-e: refuses review family at Rs 12,000 without side effects` | R16-e | `tests/03-Distributionday.test.ts` |
| `R16-f: refuses not-eligible family at Rs 12,001 without side effects` | R16-f | `tests/03-Distributionday.test.ts` |
| `R17-a: accepts a registered eligible CNIC` | R17-a | `tests/03-Distributionday.test.ts` |
| `R17-b: refuses an unregistered CNIC without side effects` | R17-b | `tests/03-Distributionday.test.ts` |
| `R18-a: accepts the first distribution in December` | R18-a | `tests/03-Distributionday.test.ts` |
| `R18-b: refuses a second December distribution without side effects` | R18-b | `tests/03-Distributionday.test.ts` |
| `R18-b-persistence: keeps the monthly limit after restoring saved data` | R18-b | `tests/03-Distributionday.test.ts` |
| `R18-c: accepts a distribution on the first day of the next month` | R18-c | `tests/03-Distributionday.test.ts` |
| `R19-a: accepts a Small package with exactly sufficient stock` | R19-a | `tests/03-Distributionday.test.ts` |
| `R19-b: refuses when flour is one kg short` | R19-b | `tests/03-Distributionday.test.ts` |
| `R19-c: accepts when every item is one unit above package need` | R19-c | `tests/03-Distributionday.test.ts` |
| `R19-d: refuses when oil is one litre short` | R19-d | `tests/03-Distributionday.test.ts` |
| `R19-e: refuses when rice is one kg short` | R19-e | `tests/03-Distributionday.test.ts` |
| `R19-f: refuses when sugar is one kg short` | R19-f | `tests/03-Distributionday.test.ts` |
| `R19-g: refuses when daal is one kg short` | R19-g | `tests/03-Distributionday.test.ts` |
| `R19-h: accepts a Large package with exactly sufficient stock` | R19-h | `tests/03-Distributionday.test.ts` |
| `R19-i: accepts the Small package for 3 family members` | R19-i | `tests/03-Distributionday.test.ts` |
| `R20-a: deducts the exact full Small package from stock` | R20-a | `tests/03-Distributionday.test.ts` |
| `R21-a: assigns slip 1 to the first monthly distribution` | R21-a | `tests/03-Distributionday.test.ts` |
| `R21-b: assigns slip 2 to the next monthly distribution` | R21-b | `tests/03-Distributionday.test.ts` |
| `R21-c: resets slip numbering to 1 in the next month by distribution date` | R21-c | `tests/03-Distributionday.test.ts` |

## 7. Risks
- Distribution depends on Feature 02 stock operations; unfinished stock behavior will block integration tests.
- A partial stock update or early slip allocation on refusal would violate the spec; all refusal tests assert unchanged state.
- If distribution history is not saved and restored, the monthly limit could be bypassed after reload.
- Slip format beyond the plain-integer draft assumption is not confirmed by the client.
