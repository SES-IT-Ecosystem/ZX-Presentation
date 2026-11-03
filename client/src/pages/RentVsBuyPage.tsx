import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertTriangle, ArrowRight, TrendingUp, HelpCircle, ShieldAlert, Sparkles, Building2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function RentVsBuyPage() {
  const [region, setRegion] = useState<'INDIA' | 'UAE'>('INDIA');
  const [income, setIncome] = useState(200000);
  const [savings, setSavings] = useState(3000000);
  const [rentBudget, setRentBudget] = useState(45000);
  const [purchasePrice, setPurchasePrice] = useState(12000000);
  const [stayHorizon, setStayHorizon] = useState(7);
  const [interestRate, setInterestRate] = useState(8.5);

  const currency = region === 'INDIA' ? '₹' : 'AED ';

  // Calculations
  const downpayment = Math.round(purchasePrice * 0.20);
  const loanAmount = purchasePrice - downpayment;
  const monthlyRate = interestRate / (12 * 100);
  const tenureMonths = 20 * 12;
  const emi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  );

  const emiToIncome = Math.round((emi / (income || 1)) * 100);
  const breakEvenYears = 5;

  // Decision logic (BRD §6.2)
  let decision: 'BUY' | 'RENT' | 'WAIT' = 'RENT';
  let badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/40';
  let reason = '';

  if (emiToIncome > 45 || savings < downpayment * 1.15) {
    decision = 'WAIT';
    badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    reason = `EMI would take ${emiToIncome}% of monthly earnings or leave inadequate cash reserves. Prioritize strengthening liquidity reserves.`;
  } else if (stayHorizon >= breakEvenYears) {
    decision = 'BUY';
    badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    reason = `With a ${stayHorizon}-year horizon exceeding the ${breakEvenYears}-year break-even threshold, purchasing builds substantial long-term real estate equity.`;
  } else {
    decision = 'RENT';
    badgeColor = 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    reason = `Your expected stay of ${stayHorizon} years is under the break-even threshold. Renting and compounding downpayment capital yields superior mobility and wealth creation.`;
  }

  // Cost estimates for 3, 5, 10 years
  const horizonTable = [3, 5, 10].map((yr) => {
    const rentPaid = Math.round(rentBudget * 12 * yr * 1.15); // with rent escalation
    const buyCostsPaid = Math.round(downpayment + emi * 12 * yr + (purchasePrice * 0.01 * yr));
    const estimatedValue = Math.round(purchasePrice * Math.pow(1 + 0.06, yr));
    const remainingLoanApprox = Math.round(loanAmount * Math.max(0, 1 - (yr / 20)));
    const buyerEquity = estimatedValue - remainingLoanApprox;
    const renterPortfolio = Math.round(downpayment * Math.pow(1 + 0.10, yr));

    return {
      year: yr,
      rentPaid,
      buyCostsPaid,
      buyerEquity,
      renterPortfolio,
      advantage: buyerEquity > renterPortfolio ? 'BUY' : 'RENT',
      diff: Math.abs(buyerEquity - renterPortfolio),
    };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 mb-3 px-3 py-1">
            <TrendingUp className="w-3.5 h-3.5 mr-1 inline" /> Decision Intelligence Engine
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-semibold text-white mb-3">
            Rent vs Buy & ROI Evaluator
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            No broker bias. Mathematical clarity on your 3, 5, and 10-year financial outcomes and risk thresholds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inputs Section */}
          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                Financial Baseline
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setRegion('INDIA'); setInterestRate(8.5); }}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                    region === 'INDIA' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  India (₹)
                </button>
                <button
                  type="button"
                  onClick={() => { setRegion('UAE'); setInterestRate(4.8); }}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                    region === 'UAE' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  UAE (AED)
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-slate-300 text-xs">Monthly Net Income</Label>
                <Input
                  type="number"
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="bg-slate-950 border-slate-800 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Liquid Savings (for Downpayment)</Label>
                <Input
                  type="number"
                  value={savings}
                  onChange={(e) => setSavings(Number(e.target.value))}
                  className="bg-slate-950 border-slate-800 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Target Monthly Rent</Label>
                <Input
                  type="number"
                  value={rentBudget}
                  onChange={(e) => setRentBudget(Number(e.target.value))}
                  className="bg-slate-950 border-slate-800 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Target Property Purchase Price</Label>
                <Input
                  type="number"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(Number(e.target.value))}
                  className="bg-slate-950 border-slate-800 text-white mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <Label className="text-slate-300">Expected Stay Horizon</Label>
                  <span className="text-amber-400 font-medium">{stayHorizon} Years</span>
                </div>
                <Slider
                  value={[stayHorizon]}
                  min={1}
                  max={20}
                  step={1}
                  onValueChange={(val) => setStayHorizon(val[0])}
                  className="my-2"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <Label className="text-slate-300">Mortgage Interest Rate</Label>
                  <span className="text-amber-400 font-medium">{interestRate}% p.a.</span>
                </div>
                <Slider
                  value={[interestRate]}
                  min={3}
                  max={14}
                  step={0.1}
                  onValueChange={(val) => setInterestRate(val[0])}
                  className="my-2"
                />
              </div>
            </div>
          </div>

          {/* Visual Decision Card & Output */}
          <div className="lg:col-span-7 space-y-6">
            {/* Recommendation Banner */}
            <div className={`p-6 rounded-2xl border ${badgeColor} backdrop-blur-xl relative overflow-hidden shadow-2xl`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs uppercase tracking-widest font-semibold opacity-80">
                    Calculated Recommendation
                  </div>
                  <div className="text-3xl font-serif font-bold text-white mt-1 flex items-center gap-2">
                    {decision === 'BUY' && '✅ Buy Recommended'}
                    {decision === 'RENT' && '✅ Rent Recommended'}
                    {decision === 'WAIT' && '⚠️ Wait Recommended'}
                  </div>
                </div>
                <Badge className="bg-slate-950 text-white border-slate-800">
                  Break-Even: ~{breakEvenYears} Yrs
                </Badge>
              </div>

              <p className="mt-4 text-sm text-slate-200 leading-relaxed">
                {reason}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/10 text-xs">
                <div>
                  <span className="text-slate-400 block">Estimated EMI</span>
                  <span className="font-semibold text-white text-sm">{currency}{emi.toLocaleString()}/mo</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Downpayment (20%)</span>
                  <span className="font-semibold text-white text-sm">{currency}{downpayment.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">EMI-to-Income</span>
                  <span className={`font-semibold text-sm ${emiToIncome > 45 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {emiToIncome}% {emiToIncome > 45 ? '(High Stress)' : '(Healthy)'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3 / 5 / 10 Year Horizon Comparison */}
            <Card className="bg-slate-900 border-slate-800 text-white">
              <CardHeader className="pb-3 border-b border-slate-800">
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-400" /> Multi-Year Net Wealth Projection
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs">
                  Comparing Property Net Equity (Price minus debt) vs Renting + Investing the downpayment at 10% CAGR
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5">Horizon</th>
                      <th className="py-2.5">Buyer Net Equity</th>
                      <th className="py-2.5">Renter Portfolio</th>
                      <th className="py-2.5">Advantage</th>
                      <th className="py-2.5 text-right">Net Gap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {horizonTable.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-800/30">
                        <td className="py-3 font-semibold text-slate-300">{row.year} Years</td>
                        <td className="py-3 text-slate-200">{currency}{row.buyerEquity.toLocaleString()}</td>
                        <td className="py-3 text-slate-200">{currency}{row.renterPortfolio.toLocaleString()}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              row.advantage === 'BUY'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-cyan-500/20 text-cyan-400'
                            }`}
                          >
                            +{row.advantage}
                          </span>
                        </td>
                        <td className="py-3 text-right font-medium text-amber-400">
                          {currency}{row.diff.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

