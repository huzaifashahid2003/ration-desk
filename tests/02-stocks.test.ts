import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StockSection } from "@/app/stock-section";
import {
  createRationDesk,
  getPackageForFamilySize,
  ITEMS,
  ITEM_UNITS,
  type RationDesk,
  validateStockInput,
} from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

const renderStockSection = (
  desk: RationDesk,
  fieldErrors: { item?: string; quantity?: string } = {},
) =>
  renderToStaticMarkup(
    createElement(StockSection, {
      desk,
      onAddStock: () => {},
      fieldErrors,
    }),
  );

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

  it("R11-c: displays all stock items and their units in a table", () => {
    const markup = renderStockSection(createRationDesk());
    const stockTable = markup.match(
      /<table[^>]*aria-label="Current stock"[^>]*>([\s\S]*?)<\/table>/,
    )?.[1];

    expect(stockTable).toBeDefined();
    expect((stockTable?.match(/<tr/g) ?? []).length).toBe(6);
    for (const item of ITEMS) {
      expect(stockTable).toContain(
        `<th scope="row">${item}</th><td>0</td><td>${ITEM_UNITS[item]}</td>`,
      );
    }
  });

  it("R11-d: shows updated quantities in the stock table", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 12);

    expect(renderStockSection(desk)).toContain(
      "<th scope=\"row\">flour</th><td>12</td><td>kg</td>",
    );
  });

  it("R12-h: displays five stock choices, a required placeholder, and quantity controls", () => {
    const markup = renderStockSection(createRationDesk());
    const itemSelect = markup.match(/<select name="item"[^>]*>([\s\S]*?)<\/select>/)?.[1];

    expect(itemSelect).toBeDefined();
    expect((itemSelect?.match(/<option\b/g) ?? []).length).toBe(ITEMS.length + 1);
    expect(itemSelect).toMatch(
      /<option value=""[^>]*>Select an item<\/option>/,
    );
    for (const item of ITEMS) {
      expect(itemSelect).toContain(`<option value="${item}">${item}</option>`);
    }
    expect(markup).toMatch(/<input[^>]*type="number"[^>]*name="quantity"/);
    expect(markup).toContain(">Add stock</button>");
  });

  it("R11-persistence: round-trips stock through getData and createRationDesk(saved)", () => {
    const savedStock: Record<Item, number> = {
      flour: 12,
      rice: 8,
      sugar: 3,
      oil: 4,
      daal: 6,
    };
    const desk = createRationDesk({ families: [], stock: savedStock });

    expect(desk.getStock()).toEqual(savedStock);
    expect(desk.getData()).toEqual({ families: [], stock: savedStock });

    const restoredDesk = createRationDesk(desk.getData());
    expect(restoredDesk.getStock()).toEqual(savedStock);
  });

  it("R11-persistence-validation: rejects malformed saved stock instead of defaulting it", () => {
    expect(() =>
      createRationDesk({
        families: [],
        stock: { flour: -1, rice: 8, sugar: 3, oil: 4, daal: 6 },
      }),
    ).toThrow(/saved stock quantity for flour/i);
    expect(() =>
      createRationDesk({
        families: [],
        stock: { flour: 12, rice: "8", sugar: 3, oil: 4, daal: 6 },
      }),
    ).toThrow(/saved stock quantity for rice/i);
  });

  it("R11-isolation: keeps stock separate between desks", () => {
    const firstDesk = createRationDesk();
    const secondDesk = createRationDesk();

    expect(firstDesk.addStock("flour", 5)).toMatchObject({ ok: true });
    expect(firstDesk.getStock().flour).toBe(5);
    expect(secondDesk.getStock().flour).toBe(0);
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

  it("R12-f: rejects adding stock to an unknown item", () => {
    const desk = createRationDesk();
    const stockBefore = { ...desk.getStock() };

    expect(desk.addStock("beans", 1)).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual(stockBefore);
  });

  it("R12-g: leaves all stock unchanged after an invalid addition", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 40);
    desk.addStock("rice", 20);
    const stockBefore = { ...desk.getStock() };

    expect(desk.addStock("sugar", 0)).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual(stockBefore);
  });

  it("R12-i: rejects invalid quantity types without changing existing stock", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 40);
    const stockBefore = desk.getStock();

    expect(desk.addStock("flour", Number.NaN)).toMatchObject({ ok: false });
    expect(validateStockInput("flour", "2").quantity).toMatch(/quantity/i);
    expect(validateStockInput(2, 1).item).toMatch(/item/i);
    expect(desk.getStock()).toEqual(stockBefore);
  });

  it("R12-j: prevents a stock total from exceeding the safe integer range", () => {
    const desk = createRationDesk();

    expect(desk.addStock("flour", Number.MAX_SAFE_INTEGER)).toMatchObject({
      ok: true,
    });
    expect(desk.addStock("flour", 1)).toMatchObject({ ok: false });
    expect(desk.getStock().flour).toBe(Number.MAX_SAFE_INTEGER);
  });

  it("R12-k: associates stock validation errors with their form controls", () => {
    const markup = renderStockSection(createRationDesk(), {
      item: "Choose an item.",
      quantity: "Enter a whole quantity.",
    });

    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('id="stock-item-error"');
    expect(markup).toContain('id="stock-quantity-error"');
    expect(markup).toContain("Enter a whole quantity.");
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

  it("R13-e: displays both packages with every quantity and unit", () => {
    const markup = renderStockSection(createRationDesk());

    for (const [label, members] of [
      ["Small package", 1],
      ["Large package", 5],
    ] as const) {
      const packageTable = markup.match(
        new RegExp(
          `<table[^>]*aria-label="${label}"[^>]*>([\\s\\S]*?)</table>`,
        ),
      )?.[1];
      const quantities = getPackageForFamilySize(members);

      expect(packageTable).toBeDefined();
      for (const item of ITEMS) {
        expect(packageTable).toContain(
          `<th scope="row">${item}</th><td>${quantities[item]}</td><td>${ITEM_UNITS[item]}</td>`,
        );
      }
    }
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

  it("R14-e: names every item currently considered low in one warning", () => {
    const markup = renderStockSection(createRationDesk());

    expect(markup).toContain(
      "Low stock (provisional): flour, rice, sugar, oil, daal",
    );
  });

  it("R14-f: updates the consolidated warning after stock changes", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 1);
    desk.addStock("rice", 1);

    const markup = renderStockSection(desk);

    expect(markup).toContain("Low stock (provisional): sugar, oil, daal");
    expect(markup).not.toContain("Low stock (provisional): flour, rice");
  });

  it("R14-g: hides the consolidated warning when no items are low", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) desk.addStock(item, 1);

    const markup = renderStockSection(desk);

    expect(markup).not.toContain("Low stock (provisional)");
  });

  it.todo(
    "R14-h (blocked): verify exact-threshold behavior after client confirmation",
  );
});
