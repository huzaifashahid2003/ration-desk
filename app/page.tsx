"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Family,
  type DeskData,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import { DistributionSection } from "@/app/distribution-section";
import { StockSection } from "@/app/stock-section";
import { MonthlyReportSection } from "@/app/monthly-report-section";

const STORAGE_KEY = "ration-desk-data";

export default function Home() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setFamilies([]);
      return;
    }

    try {
      const restoredDesk = createRationDesk(JSON.parse(saved));
      setDesk(restoredDesk);

      const restoredData = restoredDesk.getData();
      if (
        restoredData &&
        typeof restoredData === "object" &&
        "families" in restoredData &&
        Array.isArray(restoredData.families)
      ) {
        setFamilies(restoredData.families as Family[]);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      setFamilies([]);
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: FamilyInput = {
      name: String(form.get("name") ?? ""),
      cnic: String(form.get("cnic") ?? ""),
      phone: String(form.get("phone") ?? ""),
      area: String(form.get("area") ?? ""),
      members: Number(form.get("members")),
      income: Number(form.get("income")),
    };

    const result = desk.registerFamily(input);
    if (!result.ok) {
      setStatus(null);
      setMessage(result.error);
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    const savedData = desk.getData();
    if (
      savedData &&
      typeof savedData === "object" &&
      "families" in savedData &&
      Array.isArray(savedData.families)
    ) {
      setFamilies(savedData.families as Family[]);
    }
    setStatus(result.status);
    setMessage(`Registration saved for ${maskCnic(input.cnic)}.`);
  }

  function handleAddStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const item = String(form.get("item") ?? "");
    const quantity = Number(form.get("quantity"));
    const result = desk.addStock(item, quantity);

    if (!result.ok) {
      setStatus(null);
      setMessage(result.error);
      return;
    }

    const savedData = desk.getData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
    setDesk(createRationDesk(savedData));
    setStatus(null);
    setMessage(`Stock updated for ${item}.`);
    event.currentTarget.reset();
  }

  function handleDeskSaved(savedData: DeskData) {
    const serialized = JSON.stringify(savedData);
    if (serialized === undefined) {
      throw new Error("Could not serialize ration desk data.");
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
    setDesk(createRationDesk(savedData));
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">
          RD
        </div>
        <div className="app-heading">
          <p className="eyebrow">COMMUNITY SUPPORT · KARACHI</p>
          <h1>Ration Desk</h1>
          <p className="app-subtitle">
            Monthly essentials, managed with care.
          </p>
        </div>
        <span className="header-badge">Welfare desk</span>
      </header>

      <section className="registration-section" aria-labelledby="registration-title">
        <div className="section-heading">
          <p className="section-kicker">Family management</p>
          <h2 id="registration-title">Register a family</h2>
          <p>Enter household details to check eligibility and save a registration.</p>
        </div>
        <form className="registration-form" onSubmit={handleSubmit}>
          <label>
            Head of family name
            <input
              name="name"
              autoComplete="name"
              pattern="[A-Za-z]+"
              title="Use English letters A-Z or a-z only"
              required
            />
          </label>

          <label>
            CNIC
            <input
              name="cnic"
              placeholder="42101-1234567-1"
              autoComplete="off"
              required
            />
          </label>

          <label>
            Phone
            <input
              name="phone"
              placeholder="03001234567"
              type="tel"
              autoComplete="tel"
              required
            />
          </label>

          <label>
            Area
            <select name="area" required defaultValue="">
              <option value="">Select an area</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>

          <label>
            Family members
            <input name="members" type="number" min="1" max="20" required />
          </label>

          <label>
            Monthly income
            <input name="income" type="number" step="1" required />
          </label>

          <button type="submit">Register family</button>
        </form>
      </section>

      {status && (
        <p className="eligibility-status">
          Eligibility status <strong>{status}</strong>
        </p>
      )}
      {message && (
        <p
          className={`form-feedback ${status ? "is-success" : "is-error"}`}
          role={status ? "status" : "alert"}
          aria-live={status ? "polite" : "assertive"}
        >
          {message}
        </p>
      )}

      {families.length > 0 && (
        <section
          className="registered-families"
          aria-labelledby="registered-families-title"
        >
          <div className="section-heading">
            <p className="section-kicker">Household records</p>
            <h2 id="registered-families-title">Registered families</h2>
          </div>
          <ul>
            {families.map((family) => (
              <li key={family.cnic}>
                <span className="family-name">{family.name}</span>
                <span className="family-cnic">{maskCnic(family.cnic)}</span>
                <span className={`family-status status-${family.status}`}>
                  {family.status.replace("_", " ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <DistributionSection desk={desk} onSaved={handleDeskSaved} />
      <StockSection desk={desk} onAddStock={handleAddStock} />
      <MonthlyReportSection desk={desk} />
    </main>
  );
}
