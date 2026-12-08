import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Compass, Lightbulb, Target, Users } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export const AboutPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <PublicNavbar />

    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Badge variant="blue">Design Thinking Project – INT335</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          P07 – Where Did I Park?
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          “Park Smart. Remember Easy. Find Faster.” — A human-centered smart parking assistance
          system designed for students, university staff, campus visitors, and everyday drivers.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Compass className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">The Problem</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              People frequently forget where they parked their vehicles in expansive parking areas,
              university campuses, and multi-level parking facilities. Uniform concrete pillars,
              rushed schedules, and unreliable indoor GPS create avoidable stress and wasted search
              time.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-parkgreen-600 dark:text-emerald-400">
              <Lightbulb className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">The Solution</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              A digital parking assistance web application that combines outdoor Google Maps
              geolocation with structured indoor memory (floor, zone, row, slot, landmark, and
              parking photo) so users can save their spot in seconds and retrieve it effortlessly.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 text-electric-600">
            <Target className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Project Objectives</h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              'Reduce time spent searching for parked vehicles.',
              'Improve parking convenience across campus and urban facilities.',
              'Provide easy location memory with indoor + outdoor fallback.',
              'Create a simple, responsive, and accessible digital experience.',
            ].map((obj) => (
              <li
                key={obj}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-parkgreen-600" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 text-electric-600">
            <Users className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Design Thinking Methodology (INT335)
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {[
              { phase: 'Empathize', text: 'Observed students & drivers struggling in large lots.' },
              { phase: 'Define', text: 'Indoor GPS loss + rushed parking causes memory gaps.' },
              { phase: 'Ideate', text: 'Hybrid GPS + Floor/Slot + Photo + QR zone tags.' },
              { phase: 'Prototype', text: 'Full-stack React, Express, Supabase & Google Maps.' },
              { phase: 'Test', text: 'Verified mobile reachability, contrast & fallback UX.' },
            ].map((step) => (
              <div
                key={step.phase}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-extrabold uppercase tracking-wide text-electric-600">
                  {step.phase}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{step.text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/signup">
          <Button size="lg">Get Started Now</Button>
        </Link>
        <Link to="/login">
          <Button size="lg" variant="secondary">
            Login to Dashboard
          </Button>
        </Link>
      </div>
    </main>

    <Footer />
  </div>
);
