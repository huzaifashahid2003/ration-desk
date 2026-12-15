# Spec: Stocks

- Feature: 02 Stocks
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to record ration stock as it arrives and see how much of each item is available. Stock data must be accurate and must warn the desk before an item is unavailable.

## 2. User stories
- As a volunteer, I want to add received stock, so that the desk knows what ration is available.
- As a supervisor, I want to see low-stock warnings, so that we can arrange more stock before ration runs out.
- As a volunteer, I want package quantities based on family size, so that the system knows how much stock one family needs.

## 3. Rules
- R11: The system tracks exactly flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Each item starts at 0.
- R12: When stock arrives, a volunteer can add a whole-number quantity above 0 to an item.
- R13: A family with 1 to 4 members receives the Small package: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg. A family with 5 or more members receives the Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R14: The system shows a warning when an item is running low. **Unconfirmed draft assumption:** until the client confirms the threshold, this draft treats stock 0 as low and stock 1 or more as not low. This is not a client-approved threshold.
- R15: Stock quantity must never be below 0.

## 4. Acceptance criteria
- R11-a: Given the system has just been initialized, when any volunteer views stock, then flour, rice, sugar, oil and daal are all 0.
- R11-b: Given the stock item `oil`, when stock is initialized, then it is measured in litres and starts at 0.
- R12-a: Given flour stock is 40 kg, when the volunteer adds 12 kg, then flour stock is 52 kg.
- R12-b: Given rice stock is 20 kg, when the volunteer adds 1 kg, then the quantity is accepted as just above the minimum.
- R12-c: Given sugar stock is 0 kg, when the volunteer tries to add 0 kg, then it is rejected and stock remains 0 kg.
- R12-d: Given daal stock is 10 kg, when the volunteer tries to add -1 kg, then it is rejected and stock remains 10 kg.
- R12-e: Given oil stock is 4 litres, when the volunteer tries to add 2.5 litres, then it is rejected because the quantity is not a whole number.
- R13-a: Given a family has 1 member, when its package is calculated, then it receives the Small package of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-b: Given a family has 4 members, when its package is calculated, then it receives the Small package.
- R13-c: Given a family has 5 members, when its package is calculated, then it receives the Large package of flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-d: Given a family has 20 members, when its package is calculated, then it receives the Large package.
- R14-a (provisional; unconfirmed zero-only assumption): Given flour stock is 0 kg, when stock is viewed, then a low-stock warning is shown for flour.
- R14-b (provisional; unconfirmed zero-only assumption): Given flour stock is 1 kg, when stock is viewed, then no low-stock warning is shown for flour.
- R14-c (provisional; unconfirmed zero-only assumption): Given sugar stock is 2 kg and the Small package needs 2 kg, when stock is viewed, then no low-stock warning is shown by the assumed 0-only threshold.
- R14-d (provisional; unconfirmed zero-only assumption): Given oil stock is 1 litre and the Small package needs 2 litres, when stock is viewed, then no low-stock warning is shown by the assumed 0-only threshold.
- R15-a (deferred to Feature 3: Distribution): Given flour stock is 10 kg and a 1-member family's package needs 10 kg, when that distribution is made, then flour stock is allowed to reach 0 kg.
- R15-b (deferred to Feature 3: Distribution): Given rice stock is 9 kg and a 5-member family's package needs 10 kg, when that distribution would reduce rice stock to -1 kg, then it is refused and rice stock remains 9 kg.
- R15-c (deferred to Feature 3: Distribution): Given daal stock is 0 kg and a 1-member family's package needs 2 kg, when that distribution is attempted, then it is refused and daal stock remains 0 kg.

## 5. Edge cases
- All five stock quantities start independently at 0.
- Adding 0, a negative number or a fractional quantity rejects the update and makes no change to stock.
- The family-size package boundary is 4 members for Small and 5 members for the start of Large.
- R14's low-stock threshold is not defined in the client brief. The 0-only threshold is an unconfirmed draft assumption, not an approved requirement.
- A failed stock update makes no change to the other stock items.
- R15 remains a binding non-negative-stock invariant. Its decrement scenarios above are deferred to Feature 3 because this feature has no stock-reduction operation.

## 6. Not included
- Distribution and stock reduction by distributions
- Monthly reporting
- Editing or deleting stock records
- Printing or exporting stock

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What exact quantity counts as “running low” for R14, and is that threshold the same for all five items? | No meeting answer was supplied. The zero-only threshold is an unconfirmed draft assumption, not client-approved. |

## 8. Change log
- v1 (2026-12-14): first draft based on CLIENT-BRIEF.md.
- v2 (2026-12-14): identified R14's threshold as unconfirmed and deferred R15 decrement scenarios to Feature 3.
