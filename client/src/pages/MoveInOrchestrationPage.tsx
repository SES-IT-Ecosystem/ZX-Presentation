import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, CheckCircle2, Circle, AlertCircle, FileText, ArrowRight, MessageSquare, Key, Sparkles, Building2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface ChecklistItem {
  id: number;
  label: string;
  category: string;
  completed: boolean;
}

export default function MoveInOrchestrationPage() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 1, label: 'Key & Access Card Handover (Fob/Card)', category: 'Access', completed: true },
    { id: 2, label: 'Digital Title & Society NOC Verification', category: 'Compliance', completed: true },
    { id: 3, label: 'Electrical Fixtures & AC Inspection', category: 'Living Audit', completed: false },
    { id: 4, label: 'Water Pressure & Plumbing Check', category: 'Living Audit', completed: false },
    { id: 5, label: 'Meter Reading Sign-off (Power / Gas)', category: 'Utilities', completed: false },
    { id: 6, label: 'Society Parking Bay Assignment', category: 'Access', completed: false },
  ]);

  const toggleItem = (id: number) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const completedCount = checklist.filter((c) => c.completed).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 mb-3 px-3 py-1">
            <Key className="w-3.5 h-3.5 mr-1 inline" /> Move-in Orchestration & Protected Escrow
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-semibold text-white mb-3">
            Move-in Command Center
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            Your security deposit is held in ZameenX Trust Holding. The first 30 days are fully protected under our seamless inspection guarantee.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Active Deposit & Escrow Summary */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-slate-900 border-slate-800 text-white shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              <CardHeader className="pb-3 border-b border-slate-800">
                <div className="flex justify-between items-center">
                  <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs">
                    Deposit Escrow: Active
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-mono">ZX-DEP-84920</span>
                </div>
                <CardTitle className="text-lg font-serif mt-2">
                  Prestige Lakeside Habitat - 4B
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs">
                  Whitefield, Bengaluru • Verified Landlord
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-4 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800/80">
                  <span className="text-slate-400">Security Deposit Held:</span>
                  <span className="font-semibold text-white text-sm">₹1,50,000</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/80">
                  <span className="text-slate-400">Monthly Rent:</span>
                  <span className="font-semibold text-white text-sm">₹48,000</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/80">
                  <span className="text-slate-400">30-Day Issue Protection:</span>
                  <span className="text-emerald-400 font-medium">Active (28 Days Left)</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 mt-4">
                  <div className="flex items-center gap-2 font-semibold text-amber-300">
                    <ShieldCheck className="w-4 h-4 text-amber-400" /> WhatsApp CX Concierge
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Automatic WhatsApp reminders are scheduled for key handover, meter reading submissions, and utility setup.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800 text-white p-5">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-400" /> Digital Lease & Receipts
              </h4>
              <p className="text-xs text-slate-400 mb-4">
                Legally stamped e-agreement and official ZameenX deposit receipt.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="w-full text-xs border-slate-800 text-slate-300 hover:text-white">
                  Download Agreement (PDF)
                </Button>
                <Button variant="outline" size="sm" className="w-full text-xs border-slate-800 text-slate-300 hover:text-white">
                  Deposit Receipt
                </Button>
              </div>
            </Card>
          </div>

          {/* Inspection Checklist */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <div>
                <h3 className="text-base font-serif font-bold text-white">
                  Move-In Audit Checklist
                </h3>
                <span className="text-xs text-slate-400">
                  {completedCount} of {checklist.length} items verified
                </span>
              </div>
              <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {progressPercent}% Complete
              </Badge>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-6">
              <div
                className="bg-amber-500 h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="space-y-3">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    item.completed
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-200'
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                    )}
                    <div>
                      <div className={`text-xs font-semibold ${item.completed ? 'text-white' : 'text-slate-300'}`}>
                        {item.label}
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-amber-400/80">
                    {item.completed ? 'Verified' : 'Pending Action'}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-500">
                Need on-site assistance?
              </span>
              <Button size="sm" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-4">
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> Contact Move-in Concierge
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

