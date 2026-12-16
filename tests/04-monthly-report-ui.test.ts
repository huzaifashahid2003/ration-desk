import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MonthlyReportSection } from "@/app/monthly-report-section";
import { AREAS, createRationDesk, getPackageForFamilySize, type Family } from "@/lib/ration-desk";

describe("Monthly Report screen", () => {
  it("R22-R25: renders month selection and all report values", () => {
    const served: Family = {
      name: "Served Family",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 32000,
      status: "eligible",
    };
    const missed: Family = {
      name: "Missed Family",
      cnic: "42101-7654321-2",
      phone: "03001234568",
      area: "Lyari",
      members: 1,
      income: 8000,
      status: "eligible",
    };
    const desk = createRationDesk({
      families: [served, missed],
      stock: { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 },
      distributions: [
        {
          cnic: served.cnic,
          date: "2026-12-01",
          slip: "1",
          package: getPackageForFamilySize(served.members),
        },
      ],
    });

    const markup = renderToStaticMarkup(
      createElement(MonthlyReportSection, { desk }),
    );

    expect(markup).toContain('name="month"');
    expect(markup).toContain('type="month"');
    expect(markup).toMatch(/<input[^>]*id="report-month"/);
    expect(markup).toMatch(/<input[^>]*name="month"/);
    expect(markup).toMatch(/<input[^>]*type="month"/);
    expect(markup).toContain("Families served:");
    expect(markup).toContain("Families served:");
    expect(markup).toContain("<strong>1</strong>");
    for (const area of AREAS) {
      expect(markup).toContain(area);
    }
    expect(markup).toContain(">Orangi</th>");
    expect(markup).toContain(">Lyari</th>");
    expect(markup).toContain("10");
    expect(markup).toContain("5");
    expect(markup).toContain("2");
    expect(markup).toContain("litres");
    expect(markup).toContain("Missed eligible families");
    expect(markup).toContain("42101-*******-2");
    expect(markup).not.toContain("42101-7654321-2");
    expect(markup).toContain(">Download CSV</button>");
  });
});
