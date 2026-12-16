import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

const familyInput = (overrides: Partial<FamilyInput> = {}): FamilyInput => ({
  name: "Amina",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Korangi",
  members: 2,
  income: 16000,
  ...overrides,
});

describe("Families", () => {
  it("R1-a: saves the submitted head of family name", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ name: "Amina" }));

    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Amina");
  });

  it("R1-b: rejects a registration with no head name", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ name: "" }));

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R1-c: accepts alphabetic names and trims leading or trailing whitespace", () => {
    const desk = createRationDesk();

    expect(desk.registerFamily(familyInput({ name: "Amina" }))).toMatchObject({
      ok: true,
    });
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Amina");

    const trimmedDesk = createRationDesk();
    expect(
      trimmedDesk.registerFamily(familyInput({ name: "  Alice  " })),
    ).toMatchObject({ ok: true });
    expect(trimmedDesk.getFamily("42101-1234567-1")?.name).toBe("Alice");
  });

  it("R1-d: rejects whitespace-only, numeric, mixed, spaced, and special-character names", () => {
    const desk = createRationDesk();
    const invalidNames = [
      "   ",
      "12345",
      "Amina1",
      "Amina Khan",
      "Amina-Khan",
      "Amina_Khan",
      "Amina!",
    ];

    for (const name of invalidNames) {
      const result = desk.registerFamily(
        familyInput({
          name,
          cnic: `42101-${String(invalidNames.indexOf(name) + 1234567).padStart(7, "0")}-1`,
        }),
      );
      expect(result).toMatchObject({ ok: false });
      if (!result.ok) {
        expect(result.error).toMatch(
          name.trim() === "" ? /required/i : /English letters/i,
        );
      }
    }
  });

  it("R1-e: rejects a non-string name", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(
      familyInput({ name: 12345 as unknown as string }),
    );

    expect(result).toMatchObject({ ok: false });
    if (!result.ok) {
      expect(result.error).toMatch(/English letters/i);
    }
  });

  it("R2-a: accepts a CNIC in the required format", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "42101-1234567-1" }))).toMatchObject({ ok: true });
  });

  it("R2-b: rejects a CNIC with only 4 digits in the first part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "4210-1234567-1" }))).toMatchObject({ ok: false });
  });

  it("R2-c: rejects a CNIC with 6 digits in the first part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "421012-1234567-1" }))).toMatchObject({ ok: false });
  });

  it("R2-d: rejects a CNIC with only 6 digits in the second part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "42101-123456-1" }))).toMatchObject({ ok: false });
  });

  it("R2-e: rejects a CNIC with 8 digits in the second part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "42101-12345678-1" }))).toMatchObject({ ok: false });
  });

  it("R2-f: rejects a CNIC with no digit in the final part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "42101-1234567-" }))).toMatchObject({ ok: false });
  });

  it("R2-g: rejects a CNIC with 2 digits in the final part", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ cnic: "42101-1234567-12" }))).toMatchObject({ ok: false });
  });

  it("R3-a: accepts an 11-digit phone number starting with 03", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ phone: "03001234567" }))).toMatchObject({ ok: true });
  });

  it("R3-b: rejects a 10-digit phone number", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ phone: "0300123456" }))).toMatchObject({ ok: false });
  });

  it("R3-c: rejects a 12-digit phone number", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ phone: "030012345678" }))).toMatchObject({ ok: false });
  });

  it("R3-d: rejects an 11-digit phone number that does not start with 03", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ phone: "04001234567" }))).toMatchObject({ ok: false });
  });

  it("R4-a: accepts all five listed areas", () => {
    const desk = createRationDesk();
    const validAreas = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"];

    validAreas.forEach((area, index) => {
      const cnic = `4210${index}-1234567-${index + 1}`;
      const result = desk.registerFamily(familyInput({ area, cnic }));

      expect(result).toMatchObject({ ok: true });
    });
  });

  it("R4-b: rejects an area that is not listed", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ area: "Gulshan" }))).toMatchObject({ ok: false });
  });

  it("R5-a: accepts 1 family member", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 1 }))).toMatchObject({ ok: true });
  });

  it("R5-b: rejects 0 family members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 0 }))).toMatchObject({ ok: false });
  });

  it("R5-c: accepts 2 family members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 2 }))).toMatchObject({ ok: true });
  });

  it("R5-d: accepts 19 family members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 19 }))).toMatchObject({ ok: true });
  });

  it("R5-e: accepts 20 family members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 20 }))).toMatchObject({ ok: true });
  });

  it("R5-f: rejects 21 family members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 21 }))).toMatchObject({ ok: false });
  });

  it("R5-g: rejects a fractional family member count", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ members: 1.5 }))).toMatchObject({ ok: false });
  });

  it("R6-a: accepts whole-rupee income", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ income: 25000 }))).toMatchObject({ ok: true });
  });

  it("R6-b: rejects fractional-rupee income", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(familyInput({ income: 25000.5 }))).toMatchObject({ ok: false });
  });

  it("R7-a: rejects a duplicate CNIC", () => {
    const desk = createRationDesk();
    const firstResult = desk.registerFamily(familyInput());
    expect(firstResult).toMatchObject({ ok: true });
    expect(desk.registerFamily(familyInput({ name: "AnotherPerson" }))).toMatchObject({ ok: false });
  });

  it("R7-b: accepts a family with a different CNIC", () => {
    const desk = createRationDesk();
    const firstResult = desk.registerFamily(familyInput());
    expect(firstResult).toMatchObject({ ok: true });
    expect(desk.registerFamily(familyInput({ cnic: "42101-7654321-2" }))).toMatchObject({ ok: true });
  });

  it("R7-c: leaves the existing record unchanged after a duplicate attempt", () => {
    const desk = createRationDesk();
    const firstResult = desk.registerFamily(familyInput({ name: "Amina", income: 16000 }));
    expect(firstResult).toMatchObject({ ok: true });

    const existing = desk.getFamily("42101-1234567-1");
    expect(existing).toMatchObject({
      name: "Amina",
      cnic: "42101-1234567-1",
      income: 16000,
    });

    const duplicateResult = desk.registerFamily(familyInput({ name: "ChangedName", income: 30000 }));
    expect(duplicateResult).toMatchObject({ ok: false });

    expect(desk.getFamily("42101-1234567-1")).toEqual(existing);
  });

  it("R8-a: classifies 1 member with Rs 7,999 income as eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 7999 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R8-b: classifies 1 member with Rs 8,000 income as eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 8000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R8-c: classifies 1 member with Rs 8,001 income as review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 8001 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("review");
  });

  it("R8-d: classifies 1 member with Rs 11,999 income as review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 11999 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("review");
  });

  it("R8-e: classifies 1 member with Rs 12,000 income as review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 12000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("review");
  });

  it("R8-f: classifies 1 member with Rs 12,001 income as not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 1, income: 12001 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("not_eligible");
  });

  it("R8-g: divides Rs 16,000 across 2 members and classifies it eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ members: 2, income: 16000 }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.status).toBe("eligible");
  });

  it("R9-a: masks the middle seven digits of registered CNIC examples", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
    expect(maskCnic("12345-9876543-6")).toBe("12345-*******-6");
  });

  it("R10-a: does not save an invalid phone and identifies the phone error", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ phone: "04001234567" }));

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    if (!result.ok) expect(result.error).toMatch(/phone/i);
  });

  it("R10-b: does not save 21 members and identifies the member-count error", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(familyInput({ phone: "03001234567", members: 21 }));

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    if (!result.ok) expect(result.error).toMatch(/member/i);
  });

  it("API contract: restored saved data round-trips through getData", () => {
    const desk = createRationDesk();
    desk.registerFamily(familyInput({ name: "Amina" }));

    const restored = createRationDesk(desk.getData());

    expect(restored.getFamily("42101-1234567-1")).toMatchObject({
      name: "Amina",
      status: "eligible",
    });
  });

  it("API contract: different desks keep isolated family data", () => {
    const firstDesk = createRationDesk();
    const secondDesk = createRationDesk();

    firstDesk.registerFamily(familyInput());

    expect(secondDesk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("API contract: stock and monthly report methods are available", () => {
    const desk = createRationDesk();

    expect(desk.addStock("flour", 10)).toMatchObject({ ok: true });
    expect(desk.getStock().flour).toBe(10);
    expect(() => desk.getLowStockItems()).not.toThrow();
    expect(desk.distribute("42101-1234567-1", "2026-12-14")).toMatchObject({ ok: false });
    expect(desk.getMonthlyReport("2026-12")).toMatchObject({
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: {
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      },
      notServed: [],
    });
  });
});
