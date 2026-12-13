# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for each of the 37 acceptance criteria before implementation.
Implement the existing Families API without changing its signatures, and keep business logic in the rules module.
Connect the registration page to the API. Full CNIC entry is visible while typing; use the masking helper for CNICs displayed elsewhere.
Leave stock, distribution and report methods as explicit not-implemented stubs.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| tests/01-families.test.ts | New | One test per acceptance criterion, plus API-contract tests |
| lib/ration-desk.ts | Changed | Implement Families rules and explicit stubs for out-of-scope methods |
| app/page.tsx | Changed | Provide the family registration screen and call the library |
| specs/01-families/plan.md | Changed | Document this implementation plan |
| specs/01-families/tasks.md | Changed | List the ordered, estimated implementation tasks |

## 3. Data
Use the existing Family shape: submitted family fields plus computed status. A proposed private saved-data example is:

{
  "families": [
    {
      "name": "Amina Khan",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Korangi",
      "members": 2,
      "income": 16000,
      "status": "eligible"
    }
  ]
}

Test save/restore through getData() and createRationDesk(saved), rather than coupling tests to this private shape. Full CNIC entry may be visible while typing; use maskCnic for CNICs displayed elsewhere.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily | FamilyInput | Result<{ status: Status }> | R1–R8, R10 |
| getFamily | CNIC | Family or undefined | R1, R7; retrieve saved details and verify a duplicate attempt did not change the existing record |
| maskCnic | CNIC | Masked CNIC string | R9 |
| createRationDesk | Optional saved DeskData | RationDesk | Creates family state and the required API; preserves saved-data and desk-isolation contracts; keeps non-Families methods as explicit not-implemented stubs |

## 5. Screens
The registration screen has fields for name, CNIC, phone, area, members and income. Submitting calls registerFamily. Show the resulting status or a clear failure message. The entry field may show the full CNIC while typing; use maskCnic for CNICs displayed elsewhere. Do not add stock, distribution or report screens.

## 6. Test plan
Each acceptance criterion has its own test in tests/01-families.test.ts. R9 is tested at the maskCnic helper level with Vitest; rendered-screen masking remains unverified.

| Test name | Checks criterion | Test file |
|---|---|---|
| acceptsHeadName | R1-a; verifies the submitted name is present in the saved family | tests/01-families.test.ts |
| rejectsMissingHeadName | R1-b; verifies rejection and no saved family | tests/01-families.test.ts |
| acceptsValidCnic | R2-a | tests/01-families.test.ts |
| rejectsShortCnicPrefix | R2-b | tests/01-families.test.ts |
| rejectsLongCnicPrefix | R2-c | tests/01-families.test.ts |
| rejectsShortCnicMiddle | R2-d | tests/01-families.test.ts |
| rejectsLongCnicMiddle | R2-e | tests/01-families.test.ts |
| rejectsMissingFinalCnicDigit | R2-f | tests/01-families.test.ts |
| rejectsExtraFinalCnicDigit | R2-g | tests/01-families.test.ts |
| acceptsValidPhone | R3-a | tests/01-families.test.ts |
| rejectsShortPhone | R3-b | tests/01-families.test.ts |
| rejectsLongPhone | R3-c | tests/01-families.test.ts |
| rejectsPhoneWithout03Prefix | R3-d | tests/01-families.test.ts |
| acceptsListedArea | R4-a | tests/01-families.test.ts |
| rejectsUnlistedArea | R4-b | tests/01-families.test.ts |
| acceptsOneMember | R5-a | tests/01-families.test.ts |
| rejectsZeroMembers | R5-b | tests/01-families.test.ts |
| acceptsTwoMembers | R5-c | tests/01-families.test.ts |
| acceptsNineteenMembers | R5-d | tests/01-families.test.ts |
| acceptsTwentyMembers | R5-e | tests/01-families.test.ts |
| rejectsTwentyOneMembers | R5-f | tests/01-families.test.ts |
| rejectsFractionalMembers | R5-g | tests/01-families.test.ts |
| acceptsWholeRupeeIncome | R6-a | tests/01-families.test.ts |
| rejectsFractionalRupeeIncome | R6-b | tests/01-families.test.ts |
| rejectsDuplicateCnic | R7-a | tests/01-families.test.ts |
| acceptsDifferentCnic | R7-b | tests/01-families.test.ts |
| leavesExistingRecordUnchangedOnDuplicate | R7-c | tests/01-families.test.ts |
| classifies7999PerPersonAsEligible | R8-a; calls registerFamily with 1 member and Rs 7,999 income, then asserts returned status eligible | tests/01-families.test.ts |
| classifies8000PerPersonAsEligible | R8-b; calls registerFamily with 1 member and Rs 8,000 income, then asserts returned status eligible | tests/01-families.test.ts |
| classifies8001PerPersonAsReview | R8-c; calls registerFamily with 1 member and Rs 8,001 income, then asserts returned status review | tests/01-families.test.ts |
| classifies11999PerPersonAsReview | R8-d; calls registerFamily with 1 member and Rs 11,999 income, then asserts returned status review | tests/01-families.test.ts |
| classifies12000PerPersonAsReview | R8-e; calls registerFamily with 1 member and Rs 12,000 income, then asserts returned status review | tests/01-families.test.ts |
| classifies12001PerPersonAsNotEligible | R8-f; calls registerFamily with 1 member and Rs 12,001 income, then asserts returned status not_eligible | tests/01-families.test.ts |
| dividesIncomeAcrossMultipleMembers | R8-g; calls registerFamily with 2 members and Rs 16,000 income, then asserts returned status eligible | tests/01-families.test.ts |
| masksCnicMiddleDigits | R9-a; verifies the helper masks the middle seven digits for both example CNICs | tests/01-families.test.ts |
| doesNotSaveInvalidPhoneAndIdentifiesPhoneError | R10-a; verifies no save and a clear error identifying the phone | tests/01-families.test.ts |
| doesNotSaveInvalidMemberCountAndIdentifiesMemberError | R10-b; verifies no save and a clear error identifying the member count | tests/01-families.test.ts |

Add API-contract tests for saved-data round-trip, desk isolation, and explicit unavailable stubs. For methods returning Result, the stubs return a clear not-implemented failure. For methods whose return types cannot express failure (getStock, getLowStockItems and getMonthlyReport), the stubs throw an explicit not-implemented error. These are contract checks, not new business rules.

## 7. Risks
- Rendered-screen masking remains unverified; the approved R9 test checks only the helper, and no UI testing tools will be added.
- The RationDesk interface includes methods outside Feature 01. Keep them present as explicit stubs; do not implement future stock, distribution or report behavior.
- Leave malformed-input behavior for maskCnic unspecified; call it with valid formatted CNICs.
