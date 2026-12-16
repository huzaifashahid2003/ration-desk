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

type DistributionRecord = {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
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
  members: number,
): Record<Item, number> {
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

  return { ...(members <= 4 ? smallPackage : largePackage) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isValidDistributionDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return day >= 1 && day <= daysInMonth[month - 1];
}

function isDistributionRecord(value: unknown): value is DistributionRecord {
  if (!isRecord(value) || !isRecord(value.package)) return false;
  const quantities = value.package;
  const slipNumber = Number(value.slip);

  return (
    typeof value.cnic === "string" &&
    /^\d{5}-\d{7}-\d$/.test(value.cnic) &&
    isValidDistributionDate(value.date) &&
    typeof value.slip === "string" &&
    /^\d+$/.test(value.slip) &&
    Number.isSafeInteger(slipNumber) &&
    slipNumber > 0 &&
    ITEMS.every(
      (item) =>
        typeof quantities[item] === "number" &&
        Number.isInteger(quantities[item]) &&
        quantities[item] > 0,
    )
  );
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  type SavedData = {
    families?: Family[];
    stock?: Record<string, unknown>;
    distributions?: unknown[];
  };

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
  const stock: Record<Item, number> = {
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  };
  if (savedObject.stock && typeof savedObject.stock === "object") {
    for (const item of ITEMS) {
      const quantity = savedObject.stock[item];
      if (
        typeof quantity === "number" &&
        Number.isInteger(quantity) &&
        quantity >= 0
      ) {
        stock[item] = quantity;
      }
    }
  }
  const distributions: DistributionRecord[] = Array.isArray(
    savedObject.distributions,
  )
    ? savedObject.distributions
        .filter(isDistributionRecord)
        .map((distribution) => ({
          ...distribution,
          package: { ...distribution.package },
        }))
    : [];

  const getFamily = (cnic: string): Family | undefined =>
    families.find((family) => family.cnic === cnic);

  const registerFamily = (
    input: FamilyInput,
  ): Result<{ status: Status }> => {
    if (typeof input.name !== "string") {
      return {
        ok: false,
        error: "Head-of-family name must contain English letters only.",
      };
    }

    const trimmedName = input.name.trim();
    if (!trimmedName) {
      return {
        ok: false,
        error: "Head-of-family name is required.",
      };
    }

    if (!/^[A-Za-z]+$/.test(trimmedName)) {
      return {
        ok: false,
        error: "Head-of-family name must contain English letters only.",
      };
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

    const family: Family = { ...input, name: trimmedName, status };
    families.push(family);
    return { ok: true, status };
  };

  return {
    registerFamily,
    getFamily,
    addStock(item: string, quantity: number): Result {
      const stockItem = ITEMS.find((candidate) => candidate === item);
      if (!stockItem) {
        return { ok: false, error: "Unknown stock item." };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return {
          ok: false,
          error: "Stock quantity must be a positive whole number.",
        };
      }

      stock[stockItem] += quantity;
      return { ok: true };
    },
    getStock(): Record<Item, number> {
      return { ...stock };
    },
    getLowStockItems(): Item[] {
      // Provisional R14 draft threshold; pending client confirmation.
      return ITEMS.filter((item) => stock[item] === 0);
    },
    distribute(cnic: string, date: string): Result<{
      slip: string;
      package: Record<Item, number>;
    }> {
      if (typeof cnic !== "string" || !/^\d{5}-\d{7}-\d$/.test(cnic)) {
        return { ok: false, error: "CNIC is not registered." };
      }

      const family = getFamily(cnic);
      if (!family) {
        return { ok: false, error: "CNIC is not registered." };
      }

      if (family.status !== "eligible") {
        return {
          ok: false,
          error: `Family is not eligible for ration (status: ${family.status}).`,
        };
      }

      if (!isValidDistributionDate(date)) {
        return {
          ok: false,
          error: "Distribution date must be a valid date in YYYY-MM-DD format.",
        };
      }

      const distributionMonth = date.slice(0, 7);
      if (
        distributions.some(
          (distribution) =>
            distribution.cnic === cnic &&
            distribution.date.slice(0, 7) === distributionMonth,
        )
      ) {
        return {
          ok: false,
          error: "Family already received ration this calendar month.",
        };
      }

      const packageForFamily = getPackageForFamilySize(family.members);
      const insufficientItem = ITEMS.find(
        (item) => stock[item] < packageForFamily[item],
      );
      if (insufficientItem) {
        return {
          ok: false,
          error: `Insufficient stock: ${insufficientItem}.`,
        };
      }

      const nextSlip =
        distributions.reduce((highest, distribution) => {
          if (distribution.date.slice(0, 7) !== distributionMonth) {
            return highest;
          }
          return Math.max(highest, Number(distribution.slip));
        }, 0) + 1;
      const slip = String(nextSlip);

      for (const item of ITEMS) {
        stock[item] -= packageForFamily[item];
      }
      distributions.push({
        cnic,
        date,
        slip,
        package: { ...packageForFamily },
      });

      return {
        ok: true,
        slip,
        package: { ...packageForFamily },
      };
    },
    getMonthlyReport(month: string): MonthlyReport {
      const byArea: Record<Area, number> = {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      };
      const stockUsed: Record<Item, number> = {
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      };

      if (
        typeof month !== "string" ||
        !/^(\d{4})-(0[1-9]|1[0-2])$/.test(month)
      ) {
        return {
          familiesServed: 0,
          byArea,
          stockUsed,
          notServed: families
            .filter((family) => family.status === "eligible")
            .map((family) => family.cnic),
        };
      }

      const monthlyDistributions = distributions.filter(
        (distribution) => distribution.date.slice(0, 7) === month,
      );
      const servedCnicSet = new Set(
        monthlyDistributions.map((distribution) => distribution.cnic),
      );

      for (const cnic of servedCnicSet) {
        const family = getFamily(cnic);
        if (family && (AREAS as readonly string[]).includes(family.area)) {
          byArea[family.area as Area] += 1;
        }
      }

      for (const distribution of monthlyDistributions) {
        for (const item of ITEMS) {
          stockUsed[item] += distribution.package[item];
        }
      }

      const servedCnicSetForMissed = new Set(
        distributions
          .filter(
            (distribution) => distribution.date.slice(0, 7) === month,
          )
          .map((distribution) => distribution.cnic),
      );

      return {
        familiesServed: servedCnicSet.size,
        byArea,
        stockUsed,
        notServed: families
          .filter(
            (family) =>
              family.status === "eligible" &&
              !servedCnicSetForMissed.has(family.cnic),
          )
          .map((family) => family.cnic),
      };
    },
    getData(): DeskData {
      const data = {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
      };
      if (distributions.length === 0) return data;
      return {
        ...data,
        distributions: distributions.map((distribution) => ({
          ...distribution,
          package: { ...distribution.package },
        })),
      };
    },
  };
}
