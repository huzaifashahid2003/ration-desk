import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";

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

const smallPackagePlusOne: Record<Item, number> = {
  flour: 11,
  rice: 6,
  sugar: 3,
  oil: 3,
  daal: 3,
};

const doubleSmallPackage: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

const tripleSmallPackage: Record<Item, number> = {
  flour: 30,
  rice: 15,
  sugar: 6,
  oil: 6,
  daal: 6,
};

function makeFamily(cnic: string, members: number, income: number): FamilyInput {
  return {
    name: "Test Family",
    cnic,
    phone: "03001234567",
    area: "Orangi",
    members,
    income,
  };
}

function registerFamily(
  desk: RationDesk,
  cnic: string,
  members: number,
  income: number,
  status: Status,
): void {
  expect(
    desk.registerFamily(makeFamily(cnic, members, income)),
  ).toMatchObject({ ok: true, status });
}

function registerEligibleFamily(
  desk: RationDesk,
  cnic: string,
  members = 1,
): void {
  registerFamily(desk, cnic, members, members * 8000, "eligible");
}

function addStock(
  desk: RationDesk,
  quantities: Record<Item, number>,
): void {
  for (const item of ITEMS) {
    expect(desk.addStock(item, quantities[item])).toMatchObject({ ok: true });
  }
}

function expectAccepted(
  desk: RationDesk,
  cnic: string,
  date: string,
  expectedPackage: Record<Item, number>,
  expectedSlip?: string,
): void {
  const result = desk.distribute(cnic, date);
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.package).toEqual(expectedPackage);
    if (expectedSlip !== undefined) expect(result.slip).toBe(expectedSlip);
  }
}

function serialize(value: unknown): string {
  return JSON.stringify(value) ?? "undefined";
}

function getDistributionHistory(data: unknown): unknown[] {
  if (
    !data ||
    typeof data !== "object" ||
    !("distributions" in data) ||
    !Array.isArray(data.distributions)
  ) {
    throw new Error("Saved data must include distribution history.");
  }
  return data.distributions;
}

function expectRefusedWithoutChanges(
  desk: RationDesk,
  cnic: string,
  date: string,
): void {
  const stockBefore = serialize(desk.getStock());
  const dataBefore = serialize(desk.getData());
  const result = desk.distribute(cnic, date);

  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error.trim()).not.toBe("");
  expect(serialize(desk.getStock())).toBe(stockBefore);
  expect(serialize(desk.getData())).toBe(dataBefore);
}

function expectFirstSlipAvailableAfterRefusal(
  desk: RationDesk,
  nextCnic: string,
): void {
  addStock(desk, smallPackage);
  registerEligibleFamily(desk, nextCnic);
  expectAccepted(desk, nextCnic, "2026-12-20", smallPackage, "1");
}

describe("Feature 03: Distribution Day", () => {
  it("R16-a: accepts an eligible family at Rs 7,999 per person", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 7999, "eligible");
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R16-b: accepts an eligible family at Rs 8,000 per person", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 8000, "eligible");
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R16-c: refuses a review family at Rs 8,001 without side effects", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 8001, "review");
    addStock(desk, smallPackage);

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R16-d: refuses a review family at Rs 11,999 without side effects", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 11999, "review");
    addStock(desk, smallPackage);

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R16-e: refuses a review family at Rs 12,000 without side effects", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 12000, "review");
    addStock(desk, smallPackage);

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R16-f: refuses a not-eligible family at Rs 12,001 without side effects", () => {
    const desk = createRationDesk();
    registerFamily(desk, "42101-1234567-1", 1, 12001, "not_eligible");
    addStock(desk, smallPackage);

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R17-a: accepts a registered eligible family's CNIC", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 2);
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R17-b: refuses an unregistered CNIC without side effects", () => {
    const desk = createRationDesk();
    addStock(desk, smallPackage);

    expectRefusedWithoutChanges(desk, "42101-7654321-2", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-1");
  });

  it("R18-a: accepts the first distribution in December 2026", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R18-b: refuses a second December distribution without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, doubleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-31");
    registerEligibleFamily(desk, "42101-1234567-2");
    expectAccepted(desk, "42101-1234567-2", "2026-12-31", smallPackage, "2");
  });

  it("R18-b-persistence: refuses a repeat after restoring saved data without changing stock, history, or slip sequence", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    registerEligibleFamily(desk, "42101-1234567-2");
    addStock(desk, doubleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");

    const savedData = JSON.parse(serialize(desk.getData()));
    const restoredDesk = createRationDesk(savedData);
    expect(restoredDesk.getFamily("42101-1234567-1")).toMatchObject({
      status: "eligible",
    });

    const stockBefore = serialize(restoredDesk.getStock());
    const historyBefore = serialize(getDistributionHistory(restoredDesk.getData()));
    const dataBefore = serialize(restoredDesk.getData());
    expect(getDistributionHistory(restoredDesk.getData())).toHaveLength(1);

    const repeated = restoredDesk.distribute(
      "42101-1234567-1",
      "2026-12-31",
    );
    expect(repeated.ok).toBe(false);
    if (!repeated.ok) expect(repeated.error.trim()).not.toBe("");
    expect(serialize(restoredDesk.getStock())).toBe(stockBefore);
    expect(
      serialize(getDistributionHistory(restoredDesk.getData())),
    ).toBe(historyBefore);
    expect(serialize(restoredDesk.getData())).toBe(dataBefore);

    expectAccepted(
      restoredDesk,
      "42101-1234567-2",
      "2026-12-31",
      smallPackage,
      "2",
    );
  });

  it("R18-c: accepts the same family's distribution in the next calendar month", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, doubleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-31", smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2027-01-01", smallPackage);
  });

  it("R19-a: accepts a 4-member family with exactly enough Small-package stock", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R19-b: refuses when flour is 1 kg short without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, flour: 9 });

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R19-c: accepts when every item is 1 unit above package need", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, smallPackagePlusOne);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R19-d: refuses when oil is 1 litre short without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, oil: 1 });

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R19-e: refuses when rice is 1 kg short without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, rice: 4 });

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R19-f: refuses when sugar is 1 kg short without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, sugar: 1 });

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R19-g: refuses when daal is 1 kg short without side effects", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, daal: 1 });

    expectRefusedWithoutChanges(desk, "42101-1234567-1", "2026-12-01");
    expectFirstSlipAvailableAfterRefusal(desk, "42101-1234567-2");
  });

  it("R19-h: accepts a 5-member family with exactly enough Large-package stock", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 5);
    addStock(desk, largePackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", largePackage);
  });

  it("R19-i: accepts a 3-member family with exactly enough Small-package stock", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 3);
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
  });

  it("R20-a: deducts the exact full package from stock", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, smallPackagePlusOne);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage);
    expect(desk.getStock()).toEqual({
      flour: 1,
      rice: 1,
      sugar: 1,
      oil: 1,
      daal: 1,
    });
  });

  it("R21-a: assigns slip 1 to the first December distribution", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, smallPackage);

    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");
  });

  it("R21-b: assigns slip 2 to the subsequent December distribution", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    registerEligibleFamily(desk, "42101-1234567-2");
    addStock(desk, doubleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");

    expectAccepted(desk, "42101-1234567-2", "2026-12-15", smallPackage, "2");
  });

  it("R21-c: resets slip numbering to 1 in the next month by distribution date", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    registerEligibleFamily(desk, "42101-1234567-2");
    registerEligibleFamily(desk, "42101-1234567-3");
    addStock(desk, tripleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");
    expectAccepted(desk, "42101-1234567-2", "2026-12-15", smallPackage, "2");

    expectAccepted(desk, "42101-1234567-3", "2027-01-01", smallPackage, "1");
  });

  it("R16-g: reports a clear eligibility refusal for review and not-eligible families", () => {
    const cases = [
      { income: 8001, message: /review|eligible/i },
      { income: 12001, message: /not eligible/i },
    ];

    for (const [index, testCase] of cases.entries()) {
      const desk = createRationDesk();
      const cnic = `42101-1234567-${index + 1}`;
      registerFamily(desk, cnic, 1, testCase.income, index === 0 ? "review" : "not_eligible");
      addStock(desk, smallPackage);
      const stockBefore = serialize(desk.getStock());
      const dataBefore = serialize(desk.getData());

      const result = desk.distribute(cnic, "2026-12-01");

      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(testCase.message);
      expect(serialize(desk.getStock())).toBe(stockBefore);
      expect(serialize(desk.getData())).toBe(dataBefore);
    }
  });

  it("R17-c: reports that an unknown CNIC is not registered", () => {
    const desk = createRationDesk();
    addStock(desk, smallPackage);
    const stockBefore = serialize(desk.getStock());
    const dataBefore = serialize(desk.getData());

    const result = desk.distribute("42101-7654321-2", "2026-12-01");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/not registered/i);
    expect(serialize(desk.getStock())).toBe(stockBefore);
    expect(serialize(desk.getData())).toBe(dataBefore);
  });

  it("R18-d: rejects an invalid calendar date without changing desk data", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, smallPackage);
    const stockBefore = serialize(desk.getStock());
    const dataBefore = serialize(desk.getData());

    const result = desk.distribute("42101-1234567-1", "2026-02-30");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/date/i);
    expect(serialize(desk.getStock())).toBe(stockBefore);
    expect(serialize(desk.getData())).toBe(dataBefore);
  });

  it("R18-e: checks registration before validating a distribution date", () => {
    const desk = createRationDesk();
    const dataBefore = serialize(desk.getData());

    const result = desk.distribute("42101-7654321-2", "not-a-date");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/not registered/i);
    expect(serialize(desk.getData())).toBe(dataBefore);
  });

  it("R18-f: refuses a monthly duplicate before checking insufficient stock", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    addStock(desk, smallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");

    const result = desk.distribute("42101-1234567-1", "2026-12-31");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/already received|once.*month/i);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
    expect(getDistributionHistory(desk.getData())).toHaveLength(1);
  });

  it("R19-j: identifies the insufficient item and leaves every quantity unchanged", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1", 4);
    addStock(desk, { ...smallPackage, rice: 4 });
    const stockBefore = serialize(desk.getStock());
    const dataBefore = serialize(desk.getData());

    const result = desk.distribute("42101-1234567-1", "2026-12-01");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/insufficient.*rice/i);
    expect(serialize(desk.getStock())).toBe(stockBefore);
    expect(serialize(desk.getData())).toBe(dataBefore);
  });

  it("R21-d: persists the successful slip record and continues its monthly sequence", () => {
    const desk = createRationDesk();
    registerEligibleFamily(desk, "42101-1234567-1");
    registerEligibleFamily(desk, "42101-1234567-2");
    addStock(desk, doubleSmallPackage);
    expectAccepted(desk, "42101-1234567-1", "2026-12-01", smallPackage, "1");

    const savedData = JSON.parse(serialize(desk.getData()));
    const history = getDistributionHistory(savedData);
    expect(history).toEqual([
      {
        cnic: "42101-1234567-1",
        date: "2026-12-01",
        slip: "1",
        package: smallPackage,
      },
    ]);

    const restoredDesk = createRationDesk(savedData);
    expectAccepted(
      restoredDesk,
      "42101-1234567-2",
      "2026-12-15",
      smallPackage,
      "2",
    );
  });
});
