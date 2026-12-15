# Spec: Distribution Day

- Feature: 03 Distribution Day
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to give the correct monthly ration to the right families and keep stock accurate. The desk must refuse distributions that are not allowed or cannot be fulfilled, without changing stock.

## 2. User stories
- As a volunteer, I want to distribute the right package to an eligible registered family, so that each family receives its monthly ration once.
- As a supervisor, I want ineligible, unregistered or already-served families refused clearly, so that ration is distributed fairly and stock remains accurate.
- As a volunteer, I want a numbered slip for every successful distribution, so that each handout can be tracked.

## 3. Rules
- R16: Only families whose recorded status is `eligible` may receive ration. Families with status `review` or `not_eligible` must be refused with a clear message.
- R17: A CNIC that does not match a registered family must be refused with a clear message.
- R18: A family may receive ration only once in each calendar month. The calendar month is determined by the distribution date.
- R19: A family receives the package for its member count. If stock of even one package item is less than required, refuse the distribution and change no stock.
- R20: On a successful distribution, subtract the full package quantities from stock.
- R21: Every ration handed out receives a slip number. Slip numbering restarts at 1 for each calendar month, based on the distribution date, and increases by 1 for each subsequent ration handed out that month. This draft uses plain integers; no prefix or zero-padding was specified.

## 4. Acceptance criteria
- R16-a: Given an eligible family with 1 member, monthly income of Rs 7,999 and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes ration, then the distribution is accepted.
- R16-b: Given an eligible family with 1 member, monthly income of Rs 8,000 and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes ration, then the distribution is accepted.
- R16-c: Given a family with 1 member and monthly income of Rs 8,001 (status `review`) and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer attempts to distribute ration, then it is refused with a clear message, stock is unchanged, no distribution record is created and no slip number is allocated or advanced.
- R16-d: Given a family with 1 member and monthly income of Rs 11,999 (status `review`) and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer attempts to distribute ration, then it is refused with a clear message, stock is unchanged, no distribution record is created and no slip number is allocated or advanced.
- R16-e: Given a family with 1 member and monthly income of Rs 12,000 (status `review`) and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer attempts to distribute ration, then it is refused with a clear message, stock is unchanged, no distribution record is created and no slip number is allocated or advanced.
- R16-f: Given a family with 1 member and monthly income of Rs 12,001 (status `not_eligible`) and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer attempts to distribute ration, then it is refused with a clear message, stock is unchanged, no distribution record is created and no slip number is allocated or advanced.
- R17-a: Given eligible family `42101-1234567-1` is registered with 2 members, monthly income of Rs 16,000 and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes to that CNIC, then the distribution is accepted for the registered family.
- R17-b: Given CNIC `42101-7654321-2` is not registered and stock is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer attempts to distribute to that CNIC, then it is refused with a clear message, stock is unchanged, no distribution record is created and no slip number is allocated or advanced.
- R18-a: Given an eligible 1-member family has not received ration in December 2026 and stock is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes to them on `2026-12-01`, then the distribution is accepted.
- R18-b: Given that family received ration on `2026-12-01` and stock then has another Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg), when the volunteer attempts a second distribution on `2026-12-31`, then it is refused, stock is unchanged, no second distribution record is created and no slip number is allocated or advanced.
- R18-c: Given that family's previous distribution was on `2026-12-31` and stock on `2027-01-01` is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes to them on `2027-01-01`, then it is accepted as the next calendar month.
- R19-a: Given a 4-member eligible family needs the Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg) and stock has exactly those amounts, when the volunteer distributes, then it is accepted.
- R19-b: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 9 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes, then it is refused, every stock quantity remains unchanged, no distribution record is created and no slip number is allocated or advanced.
- R19-c: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 11 kg, rice 6 kg, sugar 3 kg, oil 3 litres and daal 3 kg, when the volunteer distributes, then it is accepted.
- R19-d: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 10 kg, rice 5 kg, sugar 2 kg, oil 1 litre and daal 2 kg, when the volunteer distributes, then it is refused, every stock quantity remains unchanged, no distribution record is created and no slip number is allocated or advanced.
- R19-e: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 10 kg, rice 4 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the volunteer distributes, then it is refused, every stock quantity remains unchanged, no distribution record is created and no slip number is allocated or advanced.
- R19-f: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 10 kg, rice 5 kg, sugar 1 kg, oil 2 litres and daal 2 kg, when the volunteer distributes, then it is refused, every stock quantity remains unchanged, no distribution record is created and no slip number is allocated or advanced.
- R19-g: Given a 4-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 1 kg, when the volunteer distributes, then it is refused, every stock quantity remains unchanged, no distribution record is created and no slip number is allocated or advanced.
- R19-h: Given a 5-member eligible family needs the Large package (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg) and stock has exactly those amounts, when the volunteer distributes, then it is accepted.
- R19-i: Given a 3-member eligible family needs the Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg) and stock has exactly those amounts, when the volunteer distributes, then it is accepted.
- R20-a: Given a 1-member eligible family needs flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, and stock is respectively 11 kg, 6 kg, 3 kg, 3 litres and 3 kg, when the distribution succeeds, then the remaining stock is respectively 1 kg, 1 kg, 1 kg, 1 litre and 1 kg.
- R21-a: Given no ration has been distributed in December 2026, an eligible 1-member family, and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the family receives ration on `2026-12-01`, then its slip number is `1`.
- R21-b: Given one 1-member family received ration on `2026-12-01` with slip `1`, a second eligible 1-member family, and one Small package remaining in stock (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg), when the second family receives ration on `2026-12-15`, then its slip number is `2`.
- R21-c: Given December 2026 distributions have used slips `1` and `2`, an eligible 1-member family, and stock of flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg, when the family receives ration on `2027-01-01`, then its slip number is `1`.

## 5. Edge cases
- If any one package item is short, refuse the entire distribution; do not reduce any other item.
- A second attempt in the same calendar month is refused even when there is enough stock.
- A successful distribution on the last day of a month does not prevent the next distribution on the first day of the following month.
- Refused attempts do not consume stock and do not receive or advance a slip number.
- An eligible family's monthly limit is tracked using the distribution date's calendar month.
- If the same date is submitted for two attempts, the once-per-calendar-month rule still applies.

## 6. Not included
- Deleting or editing families
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How is the monthly distribution window determined? | By calendar month based on the distribution date. |
| Does slip numbering restart each month? | Yes. Numbering resets once per calendar month based on the distribution date. |
| What exact slip number format should be displayed (for example, `1` or `001`)? | No exact display format was supplied. This draft assumes plain integers starting at `1`; prefix and zero-padding remain unconfirmed. |
| Were additional meeting answers provided for R16, R17, R19 or R20? | None were supplied for this draft; those criteria follow the client brief. |

## 8. Change log
- v1 (2026-12-14): first draft based on the client brief and supplied calendar-month and monthly-reset answers.
- v2 (2026-12-14): verified R16-R21 against the client brief; clarified refusal invariants and stock sufficiency boundaries.
- v3 (2026-12-14): added the family-size case just below the Small-package upper boundary.
- v4 (2026-12-15): implemented and verified R16-R21. Added valid calendar-date validation as an implementation edge case; it does not change the approved calendar-month rule. Kept slip numbering as plain integers and the R14 low-stock threshold outside Feature 03 scope.
