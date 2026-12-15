import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  DistributionSection,
  DistributionSlip,
  type DistributionReceipt,
} from "@/app/distribution-section";
import { createRationDesk } from "@/lib/ration-desk";

describe("Distribution Day screen", () => {
  it("R16-R21: renders the CNIC and date inputs with a Give Ration action", () => {
    const markup = renderToStaticMarkup(
      createElement(DistributionSection, {
        desk: createRationDesk(),
        onSaved: () => {},
      }),
    );

    expect(markup).toContain('name="cnic"');
    expect(markup).toContain('name="date"');
    expect(markup).toContain('type="date"');
    expect(markup).toContain(">Give Ration</button>");
  });

  it("R21: renders a complete receipt without exposing the full CNIC", () => {
    const receipt: DistributionReceipt = {
      slip: "1",
      date: "2026-12-01",
      family: {
        name: "Amina Khan",
        cnic: "42101-1234567-1",
        phone: "03001234567",
        area: "Korangi",
        members: 4,
        income: 32000,
        status: "eligible",
      },
      package: {
        flour: 10,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      },
    };
    const markup = renderToStaticMarkup(
      createElement(DistributionSlip, { receipt }),
    );

    expect(markup).toContain("Slip number");
    expect(markup).toContain(">1</dd>");
    expect(markup).toContain("Amina Khan");
    expect(markup).toContain("42101-*******-1");
    expect(markup).not.toContain("42101-1234567-1");
    expect(markup).toContain("Korangi");
    expect(markup).toContain("2026-12-01");
    expect(markup).toContain("Small package");
    expect(markup).toContain('<th scope="row">flour</th><td>10</td><td>kg</td>');
    expect(markup).toContain('<th scope="row">rice</th><td>5</td><td>kg</td>');
    expect(markup).toContain('<th scope="row">sugar</th><td>2</td><td>kg</td>');
    expect(markup).toContain('<th scope="row">oil</th><td>2</td><td>litres</td>');
    expect(markup).toContain('<th scope="row">daal</th><td>2</td><td>kg</td>');
  });
});
