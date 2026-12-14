import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { FamilyInput, Item, Result } from "@/lib/ration-desk";

const eligibleFamily = (
  members: number,
  cnic = "42101-1234567-1",
): FamilyInput => ({
  name: "Amina Khan",
  cnic,
  phone: "03001234567",
  area: "Korangi",
  members,
  income: members * 8000,
});

const fullStock = (desk: ReturnType<typeof createRationDesk>, flour = 20) => {
  for (const [item, quantity] of [
    ["flour", flour],
    ["rice", 10],
    ["sugar", 4],
    ["oil", 4],
    ["daal", 4],
  ] as [Item, number][]) {
    desk.addStock(item, quantity);
  }
};

const expectDistributionPackage = (
  result: Result<{ slip: string; package: Record<Item, number> }>,
  expectedPackage: Record<Item, number>,
) => {
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.package).toEqual(expectedPackage);
  }
};

describe("Stocks", () => {
  it("R11-a: initializes flour, rice, sugar, oil and daal at 0", () => {
    const desk = createRationDesk();

    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R11-b: initializes oil at 0 litres", () => {
    const desk = createRationDesk();

    expect(desk.getStock().oil).toBe(0);
  });

  it("R12-a: adds 12 kg to 40 kg of flour", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 40);

    expect(desk.addStock("flour", 12)).toMatchObject({ ok: true });
    expect(desk.getStock().flour).toBe(52);
  });

  it("R12-b: accepts 1 kg as just above the quantity minimum", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 20);

    expect(desk.addStock("rice", 1)).toMatchObject({ ok: true });
    expect(desk.getStock().rice).toBe(21);
  });

  it("R12-c: rejects adding 0 kg of sugar", () => {
    const desk = createRationDesk();

    expect(desk.addStock("sugar", 0)).toMatchObject({ ok: false });
    expect(desk.getStock().sugar).toBe(0);
  });

  it("R12-d: rejects adding -1 kg of daal", () => {
    const desk = createRationDesk();
    desk.addStock("daal", 10);

    expect(desk.addStock("daal", -1)).toMatchObject({ ok: false });
    expect(desk.getStock().daal).toBe(10);
  });

  it("R12-e: rejects adding a fractional oil quantity", () => {
    const desk = createRationDesk();
    desk.addStock("oil", 4);

    expect(desk.addStock("oil", 2.5)).toMatchObject({ ok: false });
    expect(desk.getStock().oil).toBe(4);
  });

  it("R13-a: gives a 1-member family the Small package", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(1));
    fullStock(desk, 10);

    expectDistributionPackage(desk.distribute("42101-1234567-1", "2026-12-14"), {
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-b: gives a 4-member family the Small package", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(4));
    fullStock(desk, 10);

    expectDistributionPackage(desk.distribute("42101-1234567-1", "2026-12-14"), {
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-c: gives a 5-member family the Large package", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(5));
    fullStock(desk, 20);

    expectDistributionPackage(desk.distribute("42101-1234567-1", "2026-12-14"), {
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R13-d: gives a 20-member family the Large package", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(20));
    fullStock(desk, 20);

    expectDistributionPackage(desk.distribute("42101-1234567-1", "2026-12-14"), {
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R14-a: reports flour as low at 0 kg", () => {
    const desk = createRationDesk();

    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b: does not report flour as low at 1 kg", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 1);

    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-c: does not report sugar as low at 2 kg", () => {
    const desk = createRationDesk();
    desk.addStock("sugar", 2);

    expect(desk.getLowStockItems()).not.toContain("sugar");
  });

  it("R14-d: does not report oil as low at 1 litre", () => {
    const desk = createRationDesk();
    desk.addStock("oil", 1);

    expect(desk.getLowStockItems()).not.toContain("oil");
  });

  it("R15-a: allows flour stock to reach 0", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(1));
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);

    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R15-b: rejects a rice update that would reach -1", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(5));
    desk.addStock("flour", 20);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 4);
    desk.addStock("daal", 4);

    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(false);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R15-c: rejects removal from 0 kg of daal", () => {
    const desk = createRationDesk();
    desk.registerFamily(eligibleFamily(1));
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);

    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(false);
    expect(desk.getStock().daal).toBe(0);
  });
});
