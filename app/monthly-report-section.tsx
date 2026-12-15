"use client";

import { useState } from "react";
import {
  AREAS,
  ITEMS,
  ITEM_UNITS,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";

export function escapeCsvValue(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function createMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
): string {
  const rows: Array<Array<string | number>> = [
    ["Monthly report", month],
    ["Families served", report.familiesServed],
    [],
  ];

  rows.push(["Area", "Families served"]);
  for (const area of AREAS) {
    rows.push([area, report.byArea[area]]);
  }

  rows.push([], ["Item", "Quantity", "Unit"]);
  for (const item of ITEMS) {
    rows.push([item, report.stockUsed[item], ITEM_UNITS[item]]);
  }

  rows.push([], ["Missed eligible family CNIC"]);
  if (report.notServed.length === 0) {
    rows.push(["None"]);
  } else {
    for (const cnic of report.notServed) {
      rows.push([cnic]);
    }
  }

  return rows
    .map((row) => row.map((value) => escapeCsvValue(value)).join(","))
    .join("\r\n");
}

export const generateMonthlyReportCsv = createMonthlyReportCsv;

function getLocalMonth(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
}

type MonthlyReportSectionProps = {
  desk: RationDesk;
};

export function MonthlyReportSection({ desk }: MonthlyReportSectionProps) {
  const [month, setMonth] = useState(getLocalMonth);
  const report = desk.getMonthlyReport(month);

  function handleDownload() {
    const csv = createMonthlyReportCsv(month, report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `monthly-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="monthly-report-section" aria-label="Monthly report">
      <h2>Monthly Report</h2>
      <form className="monthly-report-form">
        <label htmlFor="report-month">Report month</label>
        <input
          id="report-month"
          name="month"
          type="month"
          value={month}
          onChange={(event) => setMonth(event.currentTarget.value)}
        />
        <button type="button" onClick={handleDownload}>
          Download CSV
        </button>
      </form>

      <p className="monthly-family-total">
        Families served: <strong>{report.familiesServed}</strong>
      </p>

      <table className="monthly-area-table">
        <caption>Families served by area</caption>
        <thead>
          <tr>
            <th scope="col">Area</th>
            <th scope="col">Families served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area}>
              <th scope="row">{area}</th>
              <td>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="monthly-usage-table">
        <caption>Item usage</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Quantity</th>
            <th scope="col">Unit</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <th scope="row">{item}</th>
              <td>{report.stockUsed[item]}</td>
              <td>{ITEM_UNITS[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="monthly-missed-section" aria-label="Missed eligible families">
        <h3>Missed eligible families</h3>
        {report.notServed.length === 0 ? (
          <p>No eligible families missed ration.</p>
        ) : (
          <ul>
            {report.notServed.map((cnic) => (
              <li key={cnic}>{cnic}</li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
