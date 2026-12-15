import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  getPackageForFamilySize,
  type Family,
  type Item,
} from "@/lib/ration-desk";
import {
  createMonthlyReportCsv,
  escapeCsvValue,
} from "@/app/monthly-report-section";

const smallPackage: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const largePackage: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function makeFamily(
  cnic: string,
  area: (typeof AREAS)[number],
  members = 1,
  status: Family["status"] = "eligible",
): Family {
  return {
    name: "Test Family",
    cnic,
    phone: "03001234567",
    area,
    members,
    income: members * 8000,
    status,
  };
}

function makeDistribution(
  cnic: string,
  date: string,
  members = 1,
): {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
} {
  return {
    cnic,
    date,
    slip: "1",
    package: getPackageForFamilySize(members),
  };
}

function makeSavedDesk(
  families: Family[],
  distributions: Array<{
    cnic: string;
    date: string;
    slip: string;
    package: Record<Item, number>;
  }>,
) {
  return createRationDesk({
    families,
    stock: { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 },
    distributions,
  });
}

describe("Feature 04: Monthly Report", () => {
  it("R22-a: December 2026 has zero served families", () => {
    const desk = makeSavedDesk([], []);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });

  it("R22-b: December 2026 has one served family after one distribution", () => {
    const family = makeFamily("42101-1234567-1", "Orangi");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-01")],
    );

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("R22-c: December 2026 has twelve served families", () => {
    const families = Array.from({ length: 12 }, (_, index) =>
      makeFamily(`42101-${String(index + 1234567).padStart(7, "0")}-1`, "Malir"),
    );
    const desk = makeSavedDesk(
      families,
      families.map((family, index) =>
        makeDistribution(family.cnic, `2026-12-${String(index + 1).padStart(2, "0")}`),
      ),
    );

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(12);
  });

  it("R22-d: one family with two distributions is counted once", () => {
    const family = makeFamily("42101-1234567-1", "Orangi");
    const desk = makeSavedDesk(
      [family],
      [
        makeDistribution(family.cnic, "2026-12-01"),
        makeDistribution(family.cnic, "2026-12-31"),
      ],
    );

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("R22-e: a December 31 distribution is excluded from January", () => {
    const family = makeFamily("42101-1234567-1", "Lyari");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-31")],
    );

    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(0);
  });

  it("R22-f: a January 1 distribution is included in January", () => {
    const family = makeFamily("42101-1234567-1", "Lyari");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2027-01-01")],
    );

    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(1);
  });

  it("R23-a: Orangi is 3 and all other areas are 0", () => {
    const families = Array.from({ length: 3 }, (_, index) =>
      makeFamily(`42101-${String(index + 1234567).padStart(7, "0")}-1`, "Orangi"),
    );
    const desk = makeSavedDesk(
      families,
      families.map((family, index) =>
        makeDistribution(family.cnic, `2026-12-${String(index + 1).padStart(2, "0")}`),
      ),
    );
    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 3,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
  });

  it("R23-b: Korangi is 1 and all other areas are 0", () => {
    const family = makeFamily("42101-1234567-1", "Korangi");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-01", 1)],
    );
    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea.Korangi).toBe(1);
    for (const area of AREAS.filter((candidate) => candidate !== "Korangi")) {
      expect(report.byArea[area]).toBe(0);
    }
  });

  it("R23-c: Malir is 2 and all five areas remain included", () => {
    const families = [
      makeFamily("42101-1234567-1", "Malir"),
      makeFamily("42101-7654321-2", "Malir"),
    ];
    const desk = makeSavedDesk(
      families,
      families.map((family, index) =>
        makeDistribution(
          family.cnic,
          `2026-12-${String(index + 1).padStart(2, "0")}`,
        ),
      ),
    );
    const report = desk.getMonthlyReport("2026-12");

    expect(Object.keys(report.byArea)).toEqual(
      expect.arrayContaining([...AREAS]),
    );
    expect(Object.keys(report.byArea)).toHaveLength(AREAS.length);
    expect(report.byArea.Malir).toBe(2);
    for (const area of AREAS.filter((candidate) => candidate !== "Malir")) {
      expect(report.byArea[area]).toBe(0);
    }
  });

  it("R23-d: repeated distributions count one family once in its area", () => {
    const family = makeFamily("42101-1234567-1", "Naya Nazimabad");
    const desk = makeSavedDesk(
      [family],
      [
        makeDistribution(family.cnic, "2026-12-01"),
        makeDistribution(family.cnic, "2026-12-31"),
      ],
    );

    expect(desk.getMonthlyReport("2026-12").byArea["Naya Nazimabad"]).toBe(1);
  });

  it("R24-a: no December distributions use zero of every item", () => {
    const report = makeSavedDesk([], []).getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R24-b: one Small package uses exact Small quantities", () => {
    const family = makeFamily("42101-1234567-1", "Orangi", 4);
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-01", 4)],
    );

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(smallPackage);
  });

  it("R24-c: one Large package uses exact Large quantities", () => {
    const family = makeFamily("42101-1234567-1", "Orangi", 5);
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-01", 5)],
    );

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(largePackage);
  });

  it("R24-d: two Small and one Large package use combined totals", () => {
    const families = [
      makeFamily("42101-1234567-1", "Orangi", 1),
      makeFamily("42101-7654321-2", "Lyari", 4),
      makeFamily("42101-1111111-3", "Malir", 5),
    ];
    const desk = makeSavedDesk(
      families,
      [
        makeDistribution(families[0].cnic, "2026-12-01", 1),
        makeDistribution(families[1].cnic, "2026-12-10", 4),
        makeDistribution(families[2].cnic, "2026-12-20", 5),
      ],
    );

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 40,
      rice: 20,
      sugar: 8,
      oil: 8,
      daal: 8,
    });
  });

  it("R24-e: November excludes a December 31 Small package", () => {
    const family = makeFamily("42101-1234567-1", "Korangi");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-31")],
    );
    const usage = desk.getMonthlyReport("2026-11").stockUsed;

    expect(usage).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R24-f: December excludes a January 1 Large package", () => {
    const families = [
      makeFamily("42101-1234567-1", "Orangi", 1),
      makeFamily("42101-7654321-2", "Malir", 5),
    ];
    const desk = makeSavedDesk(
      families,
      [
        makeDistribution(families[0].cnic, "2026-12-31", 1),
        makeDistribution(families[1].cnic, "2027-01-01", 5),
      ],
    );

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(smallPackage);
  });

  it("R25-a: all three eligible unserved families are listed", () => {
    const families = [
      makeFamily("42101-1234567-1", "Orangi"),
      makeFamily("42101-7654321-2", "Lyari"),
      makeFamily("42101-1111111-3", "Malir"),
    ];
    const report = makeSavedDesk(families, []).getMonthlyReport("2026-12");

    expect(report.notServed).toHaveLength(3);
    expect(report.notServed).toEqual(
      expect.arrayContaining(families.map((family) => family.cnic)),
    );
  });

  it("R25-b: only the eligible unserved family is listed", () => {
    const served = makeFamily("42101-1234567-1", "Orangi");
    const missed = makeFamily("42101-7654321-2", "Lyari");
    const review = makeFamily("42101-1111111-3", "Malir", 1, "review");
    const desk = makeSavedDesk(
      [served, missed, review],
      [makeDistribution(served.cnic, "2026-12-15")],
    );

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([missed.cnic]);
  });

  it("R25-c: a December-served eligible family is missed in January", () => {
    const family = makeFamily("42101-1234567-1", "Korangi");
    const desk = makeSavedDesk(
      [family],
      [makeDistribution(family.cnic, "2026-12-31")],
    );

    expect(desk.getMonthlyReport("2027-01").notServed).toEqual([family.cnic]);
  });

  it("R25-d: one successful distribution prevents a duplicate-attempt family being missed", () => {
    const desk = createRationDesk();
    const cnic = "42101-1234567-1";
    const registered = desk.registerFamily({
      name: "Test Family",
      cnic,
      phone: "03001234567",
      area: "Orangi",
      members: 1,
      income: 8000,
    });
    expect(registered).toMatchObject({ ok: true, status: "eligible" });

    for (const item of ["flour", "rice", "sugar", "oil", "daal"] as const) {
      expect(desk.addStock(item, 20)).toMatchObject({ ok: true });
    }

    expect(desk.distribute(cnic, "2026-12-15").ok).toBe(true);
    expect(desk.distribute(cnic, "2026-12-15").ok).toBe(false);

    const missed = desk.getMonthlyReport("2026-12").notServed;
    expect(missed).not.toContain(cnic);
  });

  it("R25-e: a not-eligible unserved family is excluded", () => {
    const family = makeFamily(
      "42101-1234567-1",
      "Naya Nazimabad",
      1,
      "not_eligible",
    );
    const report = makeSavedDesk([family], []).getMonthlyReport("2026-12");

    expect(report.notServed).not.toContain(family.cnic);
  });

  it("R26-a: CSV download content is consistent with R22-R25", () => {
    const family = makeFamily("42101-1234567-1", "Orangi", 4);
    const missed = makeFamily("42101-7654321-2", "Lyari");
    const desk = makeSavedDesk(
      [family, missed],
      [makeDistribution(family.cnic, "2026-12-01", 4)],
    );
    const report = desk.getMonthlyReport("2026-12");
    const csv = createMonthlyReportCsv("2026-12", report);

    expect(csv).toContain("Families served,1");
    expect(csv).toContain("Orangi,1");
    expect(csv).toContain("flour,10,kg");
    expect(csv).toContain("42101-7654321-2");
  });

  it("R26-b: CSV preserves zero totals, five areas, usage totals and missed families", () => {
    const families = [
      makeFamily("42101-1234567-1", "Orangi"),
      makeFamily("42101-7654321-2", "Lyari"),
    ];
    const report = makeSavedDesk(families, []).getMonthlyReport("2026-12");
    const csv = createMonthlyReportCsv("2026-12", report);

    expect(csv).toContain("Families served,0");
    for (const area of AREAS) {
      expect(csv).toContain(`${area},0`);
    }
    expect(csv).toContain("flour,0,kg");
    expect(csv).toContain("rice,0,kg");
    expect(csv).toContain("sugar,0,kg");
    expect(csv).toContain("oil,0,litres");
    expect(csv).toContain("daal,0,kg");
    expect(csv).toContain("42101-1234567-1");
  });

  it("R26-c: CSV safely quotes comma-containing report values", () => {
    expect(escapeCsvValue("North, West")).toBe('"North, West"');
    expect(escapeCsvValue('Name "Test", District')).toBe(
      '"Name ""Test"", District"',
    );
  });
});
