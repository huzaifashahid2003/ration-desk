# Spec: Monthly Report

- Feature: 04 Monthly Report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Supervisors need an end-of-month summary showing how many eligible families received ration, which areas received the most help and how much stock was used. The report must cover the selected calendar month and identify eligible families still waiting for ration.

## 2. User stories
- As a supervisor, I want to see a family's distribution count for a calendar month, so that I can understand the desk's monthly reach.
- As a supervisor, I want to see family counts for every area, so that I can compare coverage across Naya Nazimabad, Orangi, Korangi, Lyari and Malir.
- As a supervisor, I want to see monthly item usage, so that I can compare consumption with current and incoming stock.
- As a supervisor, I want to see eligible families that did not receive ration, so that I can follow up on missed distributions.
- As a supervisor, I want to download the monthly report as a CSV, so that I can keep or share a spreadsheet-friendly copy.

## 3. Rules
- R22: The report counts each family once if it received ration at least once during the selected calendar month. The month is determined by the distribution date.
- R23: The report shows a ration-receiving family count for each of the five listed areas: Naya Nazimabad, Orangi, Korangi, Lyari and Malir. Every area is shown, including areas with count `0`.
- R24: The report totals the quantities of flour, rice, sugar, oil and daal used by successful distributions during the selected calendar month. Usage is the total quantity deducted for that month.
- R25: The report lists each family whose current status is `eligible` and which received no ration during the selected calendar month. `review` and `not_eligible` families are not listed.
- R26: The report can be downloaded as a CSV file containing the data in R22-R25.

## 4. Acceptance criteria
- R22-a: Given no successful distributions in December 2026, when the supervisor views the December 2026 report, then the monthly family count is `0`.
- R22-b: Given 1 eligible family received ration once on `2026-12-01`, when the supervisor views the December 2026 report, then the monthly family count is `1`.
- R22-c: Given 12 eligible families received ration in December 2026, when the supervisor views the December 2026 report, then the monthly family count is `12`.
- R22-d: Given the same eligible family received ration on `2026-12-01` and `2026-12-31`, when the supervisor views the December 2026 report, then the family is counted once rather than twice.
- R22-e: Given a distribution occurred on `2026-12-31`, when the supervisor views the January 2027 report, then it does not include that December distribution in the January family count.
- R22-f: Given a distribution occurred on `2027-01-01`, when the supervisor views the January 2027 report, then it includes that family in the January count.
- R23-a: Given December 2026 has 3 ration-receiving families in Orangi and no ration-receiving families in Naya Nazimabad, Korangi, Lyari or Malir, when the supervisor views the report, then Naya Nazimabad is `0`, Orangi is `3`, Korangi is `0`, Lyari is `0` and Malir is `0`.
- R23-b: Given 1 Small-package family received ration in Korangi, when the supervisor views the report, then Korangi is `1` and the other four areas are `0`.
- R23-c: Given 2 ration-receiving families are in Malir, when the supervisor views the report, then Malir is `2`; the other four areas remain included with their counts.
- R23-d: Given the same family received ration twice in December 2026, when the report counts families by area, then that family contributes `1` to its area rather than `2`.
- R24-a: Given no successful distributions occurred in December 2026, when the supervisor views item usage, then flour is `0 kg`, rice is `0 kg`, sugar is `0 kg`, oil is `0 litres` and daal is `0 kg`.
- R24-b: Given 1 Small package was used in December 2026, when the supervisor views item usage, then flour is `10 kg`, rice is `5 kg`, sugar is `2 kg`, oil is `2 litres` and daal is `2 kg`.
- R24-c: Given 1 Large package was used in December 2026, when the supervisor views item usage, then flour is `20 kg`, rice is `10 kg`, sugar is `4 kg`, oil is `4 litres` and daal is `4 kg`.
- R24-d: Given 2 Small packages and 1 Large package were used in December 2026, when the supervisor views item usage, then flour is `40 kg`, rice is `20 kg`, sugar is `8 kg`, oil is `8 litres` and daal is `8 kg`.
- R24-e: Given a distribution on `2026-12-31` used 1 Small package, when the supervisor views November 2026 usage, then flour usage is `0 kg`, rice is `0 kg`, sugar is `0 kg`, oil is `0 litres` and daal is `0 kg`.
- R24-f: Given distributions used 1 Small package on `2026-12-31` and 1 Large package on `2027-01-01`, when the supervisor views December 2026 usage, then flour is `10 kg`, rice is `5 kg`, sugar is `2 kg`, oil is `2 litres` and daal is `2 kg`.
- R25-a: Given 3 registered families are currently eligible and none received ration in December 2026, when the supervisor views missed eligible families, then all 3 families are listed.
- R25-b: Given 1 eligible family received ration on `2026-12-15`, 1 eligible family received no ration and 1 review family received no ration, when the supervisor views the December 2026 report, then only the eligible family that received no ration is listed.
- R25-c: Given 1 eligible family received ration on `2026-12-31`, when the supervisor views the January 2027 report, then that family is listed as eligible and missed in January until it receives ration in January.
- R25-d: Given 1 eligible family has a duplicate distribution attempt in December 2026, when the report is generated, then the family is not listed among missed eligible families because at least 1 successful distribution occurred.
- R25-e: Given 1 `not_eligible` family received no ration in December 2026, when the supervisor views missed eligible families, then that family is not listed.
- R26-a: Given a valid December 2026 report, when the supervisor chooses Download CSV, then a CSV file is downloaded and its data is consistent with the report shown for R22-R25.
- R26-b: Given the report is opened in spreadsheet software and has 0 families served, 5 area rows, item usage totals and missed eligible families, when the CSV is read, then all report data is preserved and no report values are omitted.
- R26-c: Given a family name or area contains a comma, when the CSV is downloaded, then that value is represented safely as CSV data rather than producing a broken extra column.

## 5. Edge cases
- A family that receives ration twice in one calendar month is counted once for R22 and once for R23.
- A successful distribution on `2026-12-31` belongs only to December 2026; a distribution on `2027-01-01` belongs only to January 2027.
- Failed distribution attempts are not included in family counts or item usage.
- A family changing area or eligibility status may affect R23 and R25 based on the family's current registration and distribution records; if the client requires point-in-time historical area or status, that is unconfirmed.
- Review and not-eligible families are excluded from R25 regardless of whether they received ration.
- Families with no distributions in the selected month appear in R25 only when their current status is `eligible`.
- If no report data is available for the selected month, R22 and R24 show zeroes and R23 shows zero for all five areas.
- CSV escaping and exact file layout remain draft assumptions until confirmed by the client.

## 6. Not included
- Editing or deleting families or distributions
- SMS or WhatsApp notifications
- Printing
- Combining multiple calendar months into one report

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What exact calendar-month format should the supervisor select or enter? | Not supplied in the meeting answers. This draft assumes a calendar month is selected and filtering uses the distribution date. |
| Which family fields and columns must appear in the missed-eligible-families section? | Not supplied. This draft leaves exact columns unconfirmed. |
| What column layout and text formatting should the CSV use? | Not supplied. This draft requires R22-R25 data to be preserved and CSV-safe values, but the exact layout is unconfirmed. |
| Should R25 use a family's current eligibility or eligibility at the start/end of the report month? | Not supplied. This draft assumes current `eligible` status. |
| Should the CSV filename include the selected month? | Not supplied. This draft has no confirmed filename format. |

## 8. Change log
- v1 (2026-12-15): first draft based on CLIENT-BRIEF.md and R22-R26; meeting answers were not available, so format and historical-status details remain unconfirmed.
