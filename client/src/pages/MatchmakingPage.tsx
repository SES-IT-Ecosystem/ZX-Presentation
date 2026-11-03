import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Sparkles, HeartHandshake, ShieldCheck, MessageSquare, CheckCircle2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface RoommateMatch {
  id: number;
  initials: string;
  nameAlias: string;
  profession: string;
  compatibilityScore: number;
  budgetShare: string;
  city: string;
  habits: string[];
  schedule: string;
  diet: string;
  about: string;
}

const MOCK_MATCHES: RoommateMatch[] = [
  {
    id: 1,
    initials: 'AK',
    nameAlias: 'Alex K.',
    profession: 'Senior Product Designer',
    compatibilityScore: 94,
    budgetShare: '₹25,000 / mo',
    city: 'Bengaluru (Indiranagar / Koramangala)',
    habits: ['Non-smoker', 'Early Riser', 'High Cleanliness'],
    schedule: 'Day Shift (Hybrid)',
    diet: 'Vegetarian Friendly',
    about: 'Works at a fintech firm. Values a tidy, peaceful living space on weekdays and exploring cafes on weekends.',
  },
  {
    id: 2,
    initials: 'RS',
    nameAlias: 'Rohit S.',
    profession: 'Software Engineer',
    compatibilityScore: 88,
    budgetShare: '₹22,000 / mo',
    city: 'Bengaluru (Whitefield / Bellandur)',
    habits: ['Quiet Evenings', 'Gym Enthusiast', 'No Smoking'],
    schedule: 'Regular 9-6',
    diet: 'Any',
    about: 'Relocating from Pune. Looking for a 2BHK flat share with someone respectful of privacy.',
  },
  {
    id: 3,
    initials: 'TM',
    nameAlias: 'Tariq M.',
    profession: 'Financial Analyst',
    compatibilityScore: 91,
    budgetShare: 'AED 4,500 / mo',
    city: 'Dubai (Downtown / Business Bay)',
    habits: ['Professional', 'Weekend Cook', 'Non-smoker'],
    schedule: 'Day Shift',
    diet: 'Any',
    about: 'Working in DIFC. Looking for a co-living flatmate for a high-floor 2BHK with balcony.',
  },
];

export default function MatchmakingPage() {
  const [chatInitiated, setChatInitiated] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 mb-3 px-3 py-1">
            <Users className="w-3.5 h-3.5 mr-1 inline" /> Roommate Compatibility Engine
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-semibold text-white mb-3">
            Platform-Mediated Matchmaking
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            Opt-in only. Zero contact leakage. Connect with verified professionals through structured compatibility signals before sharing a home.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_MATCHES.map((m) => (
            <Card
              key={m.id}
              className="bg-slate-900 border-slate-800 hover:border-amber-500/50 transition-all text-white flex flex-col justify-between shadow-2xl relative overflow-hidden"
            >
              <div className="p-6">
                {/* Score Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 border border-amber-500/30 flex items-center justify-center font-serif text-lg font-bold text-amber-400">
                    {m.initials}
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-serif font-bold text-emerald-400">
                      {m.compatibilityScore}%
                    </span>
                    <span className="block text-[10px] text-slate-400 uppercase tracking-widest">
                      Compatibility
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-serif font-semibold text-white">{m.nameAlias}</h3>
                <p className="text-xs text-amber-400/90 font-medium">{m.profession}</p>
                <p className="text-xs text-slate-400 mt-1">{m.city}</p>

                <div className="my-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Budget Contribution:</span>
                    <span className="font-semibold text-white">{m.budgetShare}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Work Schedule:</span>
                    <span className="text-slate-300">{m.schedule}</span>
                  </div>
                </div>

                {/* Habit Tags */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {m.habits.map((h, i) => (
                    <Badge key={i} variant="outline" className="text-[10px] bg-slate-950 border-slate-800 text-slate-300">
                      {h}
                    </Badge>
                  ))}
                </div>

                <p className="text-xs text-slate-400 mt-4 leading-relaxed line-clamp-3">
                  "{m.about}"
                </p>
              </div>

              {/* Mediated Chat CTA */}
              <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Private Channel
                </span>
                <Button
                  size="sm"
                  onClick={() => setChatInitiated(m.id)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-3"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1" />
                  {chatInitiated === m.id ? 'Channel Open ✓' : 'Connect'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

