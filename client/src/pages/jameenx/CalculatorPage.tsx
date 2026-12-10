import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "../../components/PageSection";
import { money } from "../../data/listings";

export const CalculatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  const [cost, setCost] = useState(
    searchParams.get("cost") || "10000000"
  );
  const [rent, setRent] = useState(searchParams.get("rent") || "50000");
  const [expense, setExpense] = useState("60000");
  const [vacancy, setVacancy] = useState("1");
  const [growth, setGrowth] = useState("5");
  const [years, setYears] = useState("5");

  useEffect(() => {
    const qCost = searchParams.get("cost");
    const qRent = searchParams.get("rent");
    if (qCost) setCost(qCost);
    if (qRent) setRent(qRent);
  }, [searchParams]);

  const c = Math.max(1, Number(cost) || 0);
  const r = Math.max(0, Number(rent) || 0);
  const e = Math.max(0, Number(expense) || 0);
  const v = Math.max(0, Math.min(12, Number(vacancy) || 0));
  const g = Math.max(-100, Math.min(100, Number(growth) || 0));
  const y = Math.max(1, Math.min(50, Number(years) || 0));
  const net = r * (12 - v) - e;

  const metrics: [string, string][] = [
    ["Gross rental yield", `${((r * 12) / c * 100).toFixed(2)}%`],
    ["Net rental yield", `${((net / c) * 100).toFixed(2)}%`],
    ["Annual net income", money(net)],
    [
      "Illustrative future value",
      money(Math.round(c * (1 + g / 100) ** y)),
    ],
  ];

  return (
    <>
      <PageHeader
        kicker="Investment assessment"
        title="Understand your potential returns"
        subtitle="Adjust the assumptions to compare rental income and property value scenarios."
      />

      <section className="section">
        <div className="wrap form-area">
          <div className="card form-card">
            <h3>Investment assumptions</h3>
            <div className="form-grid" id="calc">
              <div>
                <label htmlFor="cost">Acquisition cost (₹)</label>
                <input
                  id="cost"
                  type="number"
                  min={1}
                  value={cost}
                  onChange={(ev) => setCost(ev.target.value)}
                />
              </div>
              <div>
                <label htmlFor="rent">Monthly rent (₹)</label>
                <input
                  id="rent"
                  type="number"
                  min={0}
                  value={rent}
                  onChange={(ev) => setRent(ev.target.value)}
                />
              </div>
              <div>
                <label htmlFor="expense">Annual operating costs (₹)</label>
                <input
                  id="expense"
                  type="number"
                  min={0}
                  value={expense}
                  onChange={(ev) => setExpense(ev.target.value)}
                />
              </div>
              <div>
                <label htmlFor="vacancy">Vacancy (months/year)</label>
                <input
                  id="vacancy"
                  type="number"
                  min={0}
                  max={12}
                  value={vacancy}
                  onChange={(ev) => setVacancy(ev.target.value)}
                />
              </div>
              <div>
                <label htmlFor="growth">
                  Annual appreciation assumption (%)
                </label>
                <input
                  id="growth"
                  type="number"
                  min={-100}
                  max={100}
                  value={growth}
                  onChange={(ev) => setGrowth(ev.target.value)}
                />
              </div>
              <div>
                <label htmlFor="years">Holding period (years)</label>
                <input
                  id="years"
                  type="number"
                  min={1}
                  max={50}
                  value={years}
                  onChange={(ev) => setYears(ev.target.value)}
                />
              </div>
            </div>

            <div className="notice">
              Illustrative only; excludes financing, income tax and resale
              costs. Values can fall and rental income may be lower than
              expected.
            </div>
          </div>

          <aside className="card detail-aside">
            <h3>Estimated results</h3>
            <div id="metrics" className="grid g2" style={{ margin: "20px 0" }}>
              {metrics.map(([label, val]) => (
                <div key={label} className="metric">
                  <span>{label}</span>
                  <strong>{val}</strong>
                </div>
              ))}
            </div>
            <Link className="btn gold" to="/invest/consult">
              Book a consultation
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
};
