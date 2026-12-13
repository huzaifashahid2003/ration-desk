# Spec: Families

- Feature: 01 Families
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to register families who come to the welfare desk for monthly ration. The system records the family details, prevents duplicate CNIC registrations and identifies families that are eligible, need supervisor review or are not eligible.

## 2. User stories
- As a volunteer, I want to register a family's details, so that the desk can keep a record of families seeking ration.
- As a supervisor, I want to see which families need review, so that I can check their cases before any ration is given.

## 3. Rules
- R1: A family registration must include the head of the family's name.
- R2: A CNIC must have exactly 5 digits, a dash, 7 digits, a dash and 1 digit.
- R3: A phone number must have exactly 11 digits and start with `03`.
- R4: The area must be Naya Nazimabad, Orangi, Korangi, Lyari or Malir.
- R5: Family members must be a whole number from 1 through 20, inclusive.
- R6: The family's monthly income must be a whole number of rupees.
- R7: A CNIC already registered for a family cannot be registered again.
- R8: Classify a family using its monthly income divided by its number of members: up to Rs 8,000 per person is eligible; more than Rs 8,000 and up to Rs 12,000 is review (supervisor check required, no ration yet); more than Rs 12,000 is not eligible.
- R9: Never show a full CNIC on screen. Always show its first 5 digits and last 1 digit, and mask the middle 7 digits; for example, `42101-*******-1`.
- R10: If any submitted information is wrong, save nothing and show a clear message.

## 4. Acceptance criteria
- R1-a: Given a registration with head name `Amina Khan`, when the volunteer submits it, then the name is present in the family record.
- R1-b: Given a registration with no head name, when the volunteer submits it, then it is rejected and no family is saved.
- R2-a: Given the CNIC `42101-1234567-1`, when the volunteer submits it, then it matches the required format.
- R2-b: Given the CNIC `4210-1234567-1` with only 4 digits in the first part, when it is submitted, then it is rejected.
- R2-c: Given the CNIC `421012-1234567-1` with 6 digits in the first part, when it is submitted, then it is rejected.
- R2-d: Given the CNIC `42101-123456-1` with only 6 digits in the second part, when it is submitted, then it is rejected.
- R2-e: Given the CNIC `42101-12345678-1` with 8 digits in the second part, when it is submitted, then it is rejected.
- R2-f: Given the CNIC `42101-1234567-` with no digit in the last part, when it is submitted, then it is rejected.
- R2-g: Given the CNIC `42101-1234567-12` with 2 digits in the last part, when it is submitted, then it is rejected.
- R3-a: Given the phone number `03001234567`, when it is submitted, then it is accepted as 11 digits starting with `03`.
- R3-b: Given the 10-digit phone number `0300123456`, when it is submitted, then it is rejected.
- R3-c: Given the 12-digit phone number `030012345678`, when it is submitted, then it is rejected.
- R3-d: Given the 11-digit phone number `04001234567`, when it is submitted, then it is rejected because it does not start with `03`.
- R4-a: Given the area `Korangi`, when it is submitted, then it is accepted as one of the listed areas.
- R4-b: Given the area `Gulshan`, when it is submitted, then it is rejected because it is not one of the listed areas.
- R5-a: Given a family with 1 member, when it is submitted, then the member count is accepted.
- R5-b: Given a family with 0 members, when it is submitted, then the member count is rejected as below the minimum.
- R5-c: Given a family with 2 members, when it is submitted, then the member count is accepted as just above the minimum.
- R5-d: Given a family with 19 members, when it is submitted, then the member count is accepted as just below the maximum.
- R5-e: Given a family with 20 members, when it is submitted, then the member count is accepted.
- R5-f: Given a family with 21 members, when it is submitted, then the member count is rejected as above the maximum.
- R5-g: Given a family with 1.5 members, when it is submitted, then the member count is rejected because it is not a whole number.
- R6-a: Given a monthly income of Rs 25,000, when it is submitted, then it is accepted as a whole number of rupees.
- R6-b: Given a monthly income of Rs 25,000.50, when it is submitted, then it is rejected because it is not a whole number of rupees.
- R7-a: Given that CNIC `42101-1234567-1` is already registered, when another family is submitted with that same CNIC, then the registration is rejected.
- R7-b: Given that CNIC `42101-1234567-1` is already registered, when a family is submitted with the different CNIC `42101-7654321-2`, then it is not rejected as a duplicate of the first CNIC.
- R7-c: Given a CNIC that is already registered, when the volunteer attempts to register another family with that CNIC, then the registration is rejected and the existing family record remains unchanged.
- R8-a: Given 1 family member and monthly income of Rs 7,999, when the family is classified, then it is eligible.
- R8-b: Given 1 family member and monthly income of Rs 8,000, when the family is classified, then it is eligible.
- R8-c: Given 1 family member and monthly income of Rs 8,001, when the family is classified, then it is review and requires a supervisor check before any ration.
- R8-d: Given 1 family member and monthly income of Rs 11,999, when the family is classified, then it is review and requires a supervisor check before any ration.
- R8-e: Given 1 family member and monthly income of Rs 12,000, when the family is classified, then it is review and requires a supervisor check before any ration.
- R8-f: Given 1 family member and monthly income of Rs 12,001, when the family is classified, then it is not eligible.
- R8-g: Given 2 family members and monthly income of Rs 16,000, when the family is classified, then the income per person is Rs 8,000 and the family is eligible.
- R9-a: Given the registered CNICs `42101-1234567-1` and `12345-9876543-6`, when they are shown on screen, then they appear as `42101-*******-1` and `12345-*******-6` respectively, with each CNIC's first 5 digits and last 1 digit shown and middle 7 digits masked.
- R10-a: Given a registration with phone number `04001234567`, when it is submitted, then no family is saved and a clear message identifies the incorrect phone number.
- R10-b: Given a registration with both a valid phone number and a member count of 21, when it is submitted, then no family is saved and a clear message identifies the incorrect member count.

## 5. Edge cases
- A registration that contains more than one incorrect value saves no family and shows a clear message.
- Income-per-person values exactly at Rs 8,000 and Rs 12,000 follow the inclusive boundaries stated in R8.
- The brief does not state a minimum or maximum monthly income; this spec sets no income cap.

## 6. Not included
- Deleting or editing families
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|

## 8. Change log
- v1 (2026-12-14): first version based on CLIENT-BRIEF.md.
