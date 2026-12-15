import type { FormEvent } from "react";
import {
  getPackageForFamilySize,
  ITEMS,
  ITEM_UNITS,
  type RationDesk,
} from "@/lib/ration-desk";

type StockSectionProps = {
  desk: RationDesk;
  onAddStock: (event: FormEvent<HTMLFormElement>) => void;
};

export function StockSection({ desk, onAddStock }: StockSectionProps) {
  const stock = desk.getStock();
  const lowStockItems = desk.getLowStockItems();
  const packages = [
    {
      label: "Small package",
      familySize: "1-4 members",
      quantities: getPackageForFamilySize(1),
    },
    {
      label: "Large package",
      familySize: "5 or more members",
      quantities: getPackageForFamilySize(5),
    },
  ];

  return (
    <section className="stock-section">
      <h2>Stock</h2>
      <p className="stock-note">
        The low-stock threshold is provisional and has not been confirmed by
        the client.
      </p>
      {lowStockItems.length > 0 && (
        <p className="stock-warning-summary" role="status" aria-live="polite">
          Low stock (provisional): {lowStockItems.join(", ")}
        </p>
      )}

      <table className="stock-table" aria-label="Current stock">
        <caption>Current stock</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Current quantity</th>
            <th scope="col">Unit</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <th scope="row">{item}</th>
              <td>{stock[item]}</td>
              <td>{ITEM_UNITS[item]}</td>
              <td>
                {lowStockItems.includes(item) && (
                  <span className="stock-warning">Low stock (provisional)</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="package-grid">
        {packages.map(({ label, familySize, quantities }) => (
          <section className="package-card" key={label}>
            <h3>
              {label} <span>({familySize})</span>
            </h3>
            <table className="stock-table" aria-label={label}>
              <caption>{label}</caption>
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
                    <td>{quantities[item]}</td>
                    <td>{ITEM_UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>

      <form className="stock-form" onSubmit={onAddStock}>
        <label>
          Item
          <select name="item" required>
            {ITEMS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Quantity
          <input name="quantity" type="number" min="1" step="1" required />
        </label>

        <button type="submit">Add stock</button>
      </form>
    </section>
  );
}
