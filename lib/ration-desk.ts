/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;
export const ITEM_UNITS = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
} as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) return cnic;
  return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
}

export function getPackageForFamilySize(
  _members: number,
): Record<Item, number> {
  throw new Error("Package calculation is not implemented.");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  type SavedData = { families?: Family[] };

  const savedObject =
    saved && typeof saved === "object" ? (saved as SavedData) : {};
  const families: Family[] = Array.isArray(savedObject.families)
    ? savedObject.families
        .filter((family): family is Family =>
          Boolean(
            family &&
              typeof family === "object" &&
              typeof family.name === "string" &&
              typeof family.cnic === "string" &&
              typeof family.phone === "string" &&
              typeof family.area === "string" &&
              typeof family.members === "number" &&
              typeof family.income === "number" &&
              (family.status === "eligible" ||
                family.status === "review" ||
                family.status === "not_eligible"),
          ),
        )
        .map((family) => ({ ...family }))
    : [];

  const getFamily = (cnic: string): Family | undefined =>
    families.find((family) => family.cnic === cnic);

  const registerFamily = (
    input: FamilyInput,
  ): Result<{ status: Status }> => {
    if (!input.name || !input.name.trim()) {
      return { ok: false, error: "Head-of-family name is required." };
    }

    if (!/^\d{5}-\d{7}-\d$/.test(input.cnic)) {
      return {
        ok: false,
        error: "CNIC must use 5 digits, 7 digits, and a final digit.",
      };
    }

    if (!/^03\d{9}$/.test(input.phone)) {
      return {
        ok: false,
        error: "Phone number must be 11 digits and start with 03.",
      };
    }

    if (!(AREAS as readonly string[]).includes(input.area)) {
      return {
        ok: false,
        error: "Area must be Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.",
      };
    }

    if (
      !Number.isInteger(input.members) ||
      input.members < 1 ||
      input.members > 20
    ) {
      return {
        ok: false,
        error: "Family member count must be a whole number from 1 through 20.",
      };
    }

    if (!Number.isInteger(input.income)) {
      return {
        ok: false,
        error: "Monthly income must be a whole number of rupees.",
      };
    }

    if (getFamily(input.cnic)) {
      return {
        ok: false,
        error: "A family with this CNIC is already registered.",
      };
    }

    const incomePerPerson = input.income / input.members;
    const status: Status =
      incomePerPerson <= 8000
        ? "eligible"
        : incomePerPerson <= 12000
          ? "review"
          : "not_eligible";

    const family: Family = { ...input, name: input.name.trim(), status };
    families.push(family);
    return { ok: true, status };
  };

  return {
    registerFamily,
    getFamily,
    addStock(_item: string, _quantity: number): Result {
      return { ok: false, error: "Stock management is not implemented." };
    },
    getStock(): Record<Item, number> {
      throw new Error("Stock management is not implemented.");
    },
    getLowStockItems(): Item[] {
      throw new Error("Low-stock reporting is not implemented.");
    },
    distribute(_cnic: string, _date: string): Result<{
      slip: string;
      package: Record<Item, number>;
    }> {
      return { ok: false, error: "Distribution is not implemented." };
    },
    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Monthly reporting is not implemented.");
    },
    getData(): DeskData {
      return {
        families: families.map((family) => ({ ...family })),
      };
    },
  };
}
