"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

export default function Home() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    try {
      setDesk(createRationDesk(JSON.parse(saved)));
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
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
    setDesk(desk);
    setStatus(result.status);
    setMessage(`Registration saved for ${maskCnic(input.cnic)}.`);
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Head of family name
          <input name="name" required />
        </label>

        <label>
          CNIC
          <input name="cnic" placeholder="42101-1234567-1" required />
        </label>

        <label>
          Phone
          <input name="phone" placeholder="03001234567" required />
        </label>

        <label>
          Area
          <select name="area" required>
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

      {status && <p>Status: {status}</p>}
      {message && <p>{message}</p>}
    </main>
  );
}
