import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  getPackageForFamilySize,
  ITEM_UNITS,
} from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

const expectPackageForFamilySize = (
  members: number,
  expectedPackage: Record<Item, number>,
) => {
  expect(getPackageForFamilySize(members)).toEqual(expectedPackage);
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

  it("R11-b: initializes oil at 0 and identifies its unit as litres", () => {
    const desk = createRationDesk();

    expect(desk.getStock().oil).toBe(0);
    expect(ITEM_UNITS.oil).toBe("litres");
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

  it("R13-a: calculates the Small package for 1 member without distribution", () => {
    expectPackageForFamilySize(1, {
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-b: calculates the Small package for 4 members without distribution", () => {
    expectPackageForFamilySize(4, {
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-c: calculates the Large package for 5 members without distribution", () => {
    expectPackageForFamilySize(5, {
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R13-d: calculates the Large package for 20 members without distribution", () => {
    expectPackageForFamilySize(20, {
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R14-a (unconfirmed zero-only assumption): reports flour as low at 0 kg", () => {
    const desk = createRationDesk();

    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b (unconfirmed zero-only assumption): does not report flour as low at 1 kg", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 1);

    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-c (unconfirmed zero-only assumption): does not report sugar as low at 2 kg", () => {
    const desk = createRationDesk();
    desk.addStock("sugar", 2);

    expect(desk.getLowStockItems()).not.toContain("sugar");
  });

  it("R14-d (unconfirmed zero-only assumption): does not report oil as low at 1 litre", () => {
    const desk = createRationDesk();
    desk.addStock("oil", 1);

    expect(desk.getLowStockItems()).not.toContain("oil");
  });
});
