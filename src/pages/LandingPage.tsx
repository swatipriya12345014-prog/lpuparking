import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  History,
  Layers,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import { HeroCampusIllustration } from '@/components/illustrations/HeroCampusIllustration';
import { GoogleMapView } from '@/components/maps/GoogleMapView';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';

const FEATURES = [
  {
    icon: Zap,
    title: 'One-Tap Parking Save',
    desc: 'Capture your spot in seconds right after turning off the engine—GPS, slot, and timestamp recorded together.',
  },
  {
    icon: MapPin,
    title: 'Smart Location Tracking',
    desc: 'Pin outdoor coordinates via Google Maps and Geolocation, or tap anywhere on the map when signals drift.',
  },
  {
    icon: Layers,
    title: 'Floor and Slot Memory',
    desc: 'Store basement floor, zone, row, slot number, and nearby pillars or elevators when indoor GPS is unavailable.',
  },
  {
    icon: Camera,
    title: 'Parking Photo Reminder',
    desc: 'Snap a quick reference photo of pillar markers, level signs, or surrounding landmarks for instant visual recall.',
  },
  {
    icon: Navigation,
    title: 'Easy Vehicle Retrieval',
    desc: 'Get walking directions on Google Maps outdoors and step-by-step floor/row guidance inside multi-level decks.',
  },
  {
    icon: History,
    title: 'Secure Parking History',
    desc: 'Every session is safely archived with duration, vehicle details, and search filters once you mark your car found.',
  },
];

const STEPS = [
  {
    step: 'Step 1',
    title: 'Park your vehicle.',
    desc: 'Pull into a campus lot, basement deck, or mall parking bay as usual.',
  },
  {
    step: 'Step 2',
    title: 'Save your location.',
    desc: 'Record GPS coordinates or indoor floor, zone, row, slot, and an optional photo.',
  },
  {
    step: 'Step 3',
    title: 'Return whenever you want.',
    desc: 'Focus on classes, meetings, or errands without worrying about forgetting your bay.',
  },
  {
    step: 'Step 4',
    title: 'Find your vehicle instantly.',
    desc: 'Open Find My Vehicle for map directions, indoor clues, and mark it found in one tap.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Riya Verma',
    role: 'B.Tech Student • Demo User',
    quote:
      'Saving my Block 34 basement pillar photo and row number saves me 10 minutes after evening labs every week.',
  },
  {
    name: 'Dr. Karan Mehta',
    role: 'University Faculty • Demo User',
    quote:
      'Because indoor GPS is unreliable underground, having floor, zone, and landmark fields alongside Google Maps is brilliant.',
  },
  {
    name: 'Sneha Nair',
    role: 'Campus Visitor • Demo User',
    quote:
      'I visited campus for a symposium and found my car at the visitor bay in under two minutes with the walking route.',
  },
];

const FAQS = [
  {
    q: 'Does Where Did I Park? work inside underground or multi-level basements?',
    a: 'Yes! GPS is completely optional. Even when indoor GPS is weak or unavailable, you can save your exact floor, parking zone, row, slot number, landmark, and a pillar photo.',
  },
  {
    q: 'How is Google Maps used?',
    a: 'When configured with a Google Maps Platform API key, you get interactive Google Maps, facility search via Places, walking routes in Find My Vehicle, and direct turn-by-turn Google Maps links.',
  },
  {
    q: 'Can I track more than one vehicle?',
    a: 'Yes. You can save multiple two-wheelers or four-wheelers in your Profile and select a default vehicle for faster parking saves.',
  },
  {
    q: 'Is my parking data private?',
    a: 'Yes. With Supabase Row Level Security (RLS), only your authenticated account can read or modify your parking sessions. Temporary share links can be revoked anytime.',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <Badge variant="blue" className="mb-4">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Design Thinking Project P07 • INT335
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Never Forget Where You Parked Again.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Your parking memory assistant. Save your parking location, remember your slot and find
              your vehicle without the hassle.
            </p>
            <p className="mt-2 text-sm font-semibold text-electric-600 dark:text-blue-400">
              Park Smart. Remember Easy. Find Faster.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to={user ? '/save-parking' : '/signup'}>
                <Button size="lg" className="rounded-2xl px-7">
                  Get Started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to={user ? '/save-parking' : '/login'}>
                <Button size="lg" variant="secondary" className="rounded-2xl">
                  Save My Parking
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="ghost" className="rounded-2xl">
                  Explore Features
                </Button>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-parkgreen-600" />
                Works Indoors &amp; Outdoors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-parkgreen-600" />
                Google Maps Powered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-parkgreen-600" />
                Photo &amp; QR Zone Support
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroCampusIllustration />
          </div>
        </div>
      </section>

      {/* Google Maps Preview Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Card className="overflow-hidden">
          <CardContent className="grid items-center gap-8 p-6 lg:grid-cols-12 lg:p-8">
            <div className="lg:col-span-5">
              <Badge variant="green">Live Google Maps Preview</Badge>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                Pinpoint Every Campus Lot &amp; Parking Deck
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Drop a marker automatically via GPS or tap Google Maps to save your exact outdoor
                parking coordinates, paired with structured indoor floor, zone, row, and slot clues.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={user ? '/find-vehicle' : '/login'}>
                  <Button variant="secondary" size="sm">
                    Try Interactive Dashboard
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7">
              <GoogleMapView
                marker={{ lat: 31.2554, lng: 75.7049 }}
                markerTitle="Sample Campus Central Block 34 Parking"
                heightClassName="h-64"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="blue">Core Capabilities</Badge>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Designed Around Real Parking Frustrations
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Every feature focuses on speed under stress—so you can save your spot in 5 seconds and
            walk straight back to your vehicle.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} className="hover:shadow-card">
                <CardContent className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600 dark:bg-electric-600/20 dark:text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {feat.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="green">Simple 4-Step Flow</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
              How It Works
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="inline-block rounded-lg bg-electric-600 px-2.5 py-1 text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge variant="blue">Why It Matters</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
              Built for Campuses, Staff, Visitors &amp; Daily Commuters
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Large university campuses and multi-level shopping complexes look identical across
              floors. Where Did I Park? eliminates wasted wandering time and late-evening stress.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              {[
                'Students rushing between lectures and evening labs save spot details in seconds.',
                'University staff & faculty manage multiple saved two-wheelers or cars effortlessly.',
                'Campus visitors get clear outdoor Google Maps walking routes back to visitor lots.',
                'Privacy-first design lets you share a temporary link and revoke it anytime.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-parkgreen-600" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: 'Zero Indoor Blindspots', desc: 'Floor, zone, row, slot & landmark support when GPS cannot penetrate concrete.' },
              { title: 'Visual Memory', desc: 'Attach a snapshot of nearby signs or pillars for unmistakable confirmation.' },
              { title: 'Multi-Vehicle Ready', desc: 'Switch between your bike, scooter, or car in one tap.' },
              { title: 'Full Session History', desc: 'Audit past parking spots, timestamps, and total duration.' },
            ].map((b) => (
              <Card key={b.title}>
                <CardContent>
                  <h3 className="font-bold text-slate-900 dark:text-white">{b.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {b.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Testimonials */}
      <section className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <Badge variant="amber">
              <Users className="h-3.5 w-3.5" />
              Demo Testimonials (Sample User Feedback)
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
              What Drivers Say
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((t) => (
              <Card key={t.name}>
                <CardContent className="flex h-full flex-col justify-between space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    “{t.quote}”
                  </p>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="blue">FAQ</Badge>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <summary className="cursor-pointer list-none font-bold text-slate-900 dark:text-white">
                <div className="flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-electric-600 transition group-open:rotate-45">+</span>
                </div>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};
