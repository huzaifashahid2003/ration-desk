"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  getPackageForFamilySize,
  ITEMS,
  ITEM_UNITS,
  maskCnic,
  type DeskData,
  type Family,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

export type DistributionReceipt = {
  slip: string;
  date: string;
  family: Family;
  package: Record<Item, number>;
};

type DistributionSectionProps = {
  desk: RationDesk;
  onSaved: (data: DeskData) => void;
};

function getLocalToday(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPackageLabel(packageForFamily: Record<Item, number>): string {
  const smallPackage = getPackageForFamilySize(4);
  if (ITEMS.every((item) => packageForFamily[item] === smallPackage[item])) {
    return "Small package";
  }

  const largePackage = getPackageForFamilySize(5);
  if (ITEMS.every((item) => packageForFamily[item] === largePackage[item])) {
    return "Large package";
  }

  throw new Error("Distribution returned an unknown ration package.");
}

export function DistributionSlip({
  receipt,
}: {
  receipt: DistributionReceipt;
}) {
  return (
    <section className="distribution-slip" aria-label="Distribution slip">
      <h3>Distribution slip</h3>
      <dl>
        <div>
          <dt>Slip number</dt>
          <dd>{receipt.slip}</dd>
        </div>
        <div>
          <dt>Family name</dt>
          <dd>{receipt.family.name}</dd>
        </div>
        <div>
          <dt>CNIC</dt>
          <dd>{maskCnic(receipt.family.cnic)}</dd>
        </div>
        <div>
          <dt>Area</dt>
          <dd>{receipt.family.area}</dd>
        </div>
        <div>
          <dt>Distribution date</dt>
          <dd>{receipt.date}</dd>
        </div>
        <div>
          <dt>Package size</dt>
          <dd>{getPackageLabel(receipt.package)}</dd>
        </div>
      </dl>

      <table className="stock-table" aria-label="Distributed ration">
        <caption>Items distributed</caption>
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
              <td>{receipt.package[item]}</td>
              <td>{ITEM_UNITS[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function DistributionSection({
  desk,
  onSaved,
}: DistributionSectionProps) {
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState<DistributionReceipt | null>(null);

  useEffect(() => {
    setDate(getLocalToday());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cnicValue = formData.get("cnic");
    const dateValue = formData.get("date");
    const cnic = typeof cnicValue === "string" ? cnicValue.trim() : "";
    const distributionDate =
      typeof dateValue === "string" ? dateValue : "";

    setReceipt(null);
    const result = desk.distribute(cnic, distributionDate);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    const family = desk.getFamily(cnic);
    if (!family) {
      throw new Error("Successful distribution has no registered family.");
    }

    onSaved(desk.getData());
    setReceipt({
      slip: result.slip,
      date: distributionDate,
      family,
      package: result.package,
    });
    setMessage("Ration distributed successfully.");
  }

  return (
    <section className="distribution-section">
      <h2>Distribution Day</h2>
      <form className="distribution-form" onSubmit={handleSubmit}>
        <label htmlFor="distribution-cnic">Family CNIC</label>
        <input
          id="distribution-cnic"
          name="cnic"
          placeholder="42101-1234567-1"
          autoComplete="off"
          required
        />

        <label htmlFor="distribution-date">Distribution date</label>
        <input
          id="distribution-date"
          name="date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.currentTarget.value)}
          required
        />

        <button type="submit">Give Ration</button>
      </form>

      {message && (
        <p className="distribution-message" role="status" aria-live="polite">
          {message}
        </p>
      )}
      {receipt && <DistributionSlip receipt={receipt} />}
    </section>
  );
}
