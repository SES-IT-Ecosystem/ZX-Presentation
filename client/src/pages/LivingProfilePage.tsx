import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Compass, Sparkles, TrendingUp, ShieldCheck, Home, Users, CheckCircle2, AlertTriangle } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function LivingProfilePage() {
  const [step, setStep] = useState(1);
  const [region, setRegion] = useState<'INDIA' | 'UAE'>('INDIA');
  const [city, setCity] = useState('Bengaluru');
  const [income, setIncome] = useState(150000);
  const [budgetMax, setBudgetMax] = useState(45000);
  const [intent, setIntent] = useState<'RENT' | 'BUY' | 'CO_LIVING'>('RENT');
  const [commuteMinutes, setCommuteMinutes] = useState(35);
  const [facing, setFacing] = useState('EAST');
  const [hasPets, setHasPets] = useState(false);
  const [roommateOpenness, setRoommateOpenness] = useState(false);
  const [plannedMonths, setPlannedMonths] = useState(24);
  const [saved, setSaved] = useState(false);

  const currency = region === 'INDIA' ? '₹' : 'AED ';

  // Instant calculated preview
  const budgetRatio = Math.round((budgetMax / (income || 1)) * 100);
  const livingScore = Math.min(96, Math.max(55, Math.round(100 - (budgetRatio > 35 ? (budgetRatio - 35) * 1.5 : 0) - (commuteMinutes > 45 ? 12 : 0))));

  const handleSave = () => {
    setSaved(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-12 w-full">
        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 mb-3 px-3 py-1">
            <Sparkles className="w-3.5 h-3.5 mr-1 inline" /> CX Living Profile Engine
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-semibold tracking-tight text-white mb-3">
            Build Your Living Profile
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            ZameenX builds your single living operating profile to customize search, verify roommates, and optimize long-term housing decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Wizard Column */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                Step {step} of 3
              </span>
              <div className="flex gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      step >= s ? 'w-8 bg-amber-500' : 'w-4 bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-slate-300 text-sm">Select Operating Geography</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => setRegion('INDIA')}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        region === 'INDIA'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <div className="font-semibold text-sm">🇮🇳 India</div>
                      <div className="text-xs text-slate-400 mt-1">INR, Societies, Gated Layouts</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegion('UAE')}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        region === 'UAE'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <div className="font-semibold text-sm">🇦🇪 UAE (Dubai)</div>
                      <div className="text-xs text-slate-400 mt-1">AED, EJARI, Chiller-free</div>
                    </button>
                  </div>
                </div>

                <div>
                  <Label className="text-slate-300 text-sm">Target City</Label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Mumbai, Dubai Marina"
                    className="mt-2 bg-slate-950 border-slate-800 text-white focus:border-amber-500"
                  />
                </div>

                <div>
                  <Label className="text-slate-300 text-sm">Primary Housing Intent</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {[
                      { id: 'RENT', label: 'Rent Flat' },
                      { id: 'BUY', label: 'Purchase' },
                      { id: 'CO_LIVING', label: 'Co-Living / PG' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setIntent(item.id as any)}
                        className={`p-3 rounded-lg border text-xs font-medium text-center transition-all ${
                          intent === item.id
                            ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button onClick={() => setStep(2)} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-6">
                    Continue to Financials →
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <Label className="text-slate-300">Monthly Net Income</Label>
                    <span className="text-amber-400 font-medium">{currency}{income.toLocaleString()}</span>
                  </div>
                  <Input
                    type="number"
                    value={income}
                    onChange={(e) => setIncome(Number(e.target.value))}
                    className="bg-slate-950 border-slate-800 text-white"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <Label className="text-slate-300">Target Monthly Housing Budget</Label>
                    <span className="text-amber-400 font-medium">{currency}{budgetMax.toLocaleString()}</span>
                  </div>
                  <Slider
                    value={[budgetMax]}
                    max={income * 0.8}
                    step={1000}
                    onValueChange={(val) => setBudgetMax(val[0])}
                    className="my-3"
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Conservative (20%)</span>
                    <span className={budgetRatio > 40 ? 'text-rose-400 font-semibold' : 'text-emerald-400'}>
                      {budgetRatio}% of total income
                    </span>
                    <span>Max ceiling</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <Label className="text-slate-300">Planned Stay Horizon</Label>
                    <span className="text-amber-400 font-medium">{plannedMonths} Months</span>
                  </div>
                  <Slider
                    value={[plannedMonths]}
                    min={3}
                    max={84}
                    step={3}
                    onValueChange={(val) => setPlannedMonths(val[0])}
                    className="my-3"
                  />
                </div>

                <div className="pt-4 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="text-slate-400">
                    ← Back
                  </Button>
                  <Button onClick={() => setStep(3)} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-6">
                    Next: Lifestyle & Comfort →
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <Label className="text-slate-300">Max Commute Tolerance</Label>
                    <span className="text-amber-400 font-medium">{commuteMinutes} Minutes</span>
                  </div>
                  <Slider
                    value={[commuteMinutes]}
                    min={15}
                    max={90}
                    step={5}
                    onValueChange={(val) => setCommuteMinutes(val[0])}
                    className="my-3"
                  />
                </div>

                <div>
                  <Label className="text-slate-300 text-sm">Facing Preference (Vastu / Sunlight)</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {['ANY', 'EAST', 'NORTH', 'NORTH_EAST', 'WEST'].map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setFacing(dir)}
                        className={`p-2.5 rounded-lg border text-xs font-medium text-center transition-all ${
                          facing === dir
                            ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {dir.replace('_', '-')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRoommateOpenness(!roommateOpenness)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      roommateOpenness
                        ? 'border-amber-500 bg-amber-500/10 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <Users className="w-4 h-4 mb-1.5 text-amber-400" />
                    <div className="text-xs font-semibold">Open to Roommates</div>
                    <div className="text-[11px] text-slate-500">Unlocks Matchmaking Engine</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHasPets(!hasPets)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      hasPets
                        ? 'border-amber-500 bg-amber-500/10 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 mb-1.5 text-amber-400" />
                    <div className="text-xs font-semibold">Pet Owner</div>
                    <div className="text-[11px] text-slate-500">Filters pet-friendly societies</div>
                  </button>
                </div>

                <div className="pt-4 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(2)} className="text-slate-400">
                    ← Back
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6"
                  >
                    Save & Generate Score ✓
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Real-Time Living Intelligence Summary */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
              <CardHeader className="pb-3 border-b border-slate-800">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>Living Intelligence Score</span>
                  <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    AI Diagnostic
                  </Badge>
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs">
                  Real-time health of your housing allocation
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center gap-5">
                  <div className="relative flex items-center justify-center w-24 h-24 rounded-full border-4 border-amber-500/30 bg-slate-950">
                    <span className="text-3xl font-serif font-bold text-amber-400">{livingScore}</span>
                    <span className="text-[10px] text-slate-400 absolute bottom-3">/ 100</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-200 text-sm">
                      {livingScore > 80 ? 'Highly Balanced Profile' : 'High Budget Strain'}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {budgetRatio <= 33
                        ? 'Allocation follows the 30% golden rule for housing stability.'
                        : 'Budget allocation exceeds 35% of net income; consider co-living.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Budget Health</span>
                    <span className="font-semibold text-amber-400">{100 - Math.min(60, budgetRatio)}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-400 h-full transition-all duration-500"
                      style={{ width: `${100 - Math.min(60, budgetRatio)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-slate-300 pt-2">
                    <span>Commute Feasibility</span>
                    <span className="font-semibold text-emerald-400">
                      {commuteMinutes <= 45 ? 'Optimal (88%)' : 'Strenuous (62%)'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-400 h-full transition-all duration-500"
                      style={{ width: commuteMinutes <= 45 ? '88%' : '62%' }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                  <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Initial AI Recommendation
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    {plannedMonths >= 48
                      ? 'Horizon suggests analyzing the Rent vs Buy Decision Engine to compare equity build-up.'
                      : 'Rental or premium co-living maintains optimum mobility for your projected stay.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {saved && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <div className="font-semibold text-emerald-400">Living Profile Activated</div>
                  Your verified marketplace queries and roommate matchmaking signals are now calibrated.
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

