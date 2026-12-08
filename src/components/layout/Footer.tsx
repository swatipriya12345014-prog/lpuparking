import React from 'react';
import { Link } from 'react-router-dom';
import { CarFront, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-600 text-white">
              <CarFront className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              Where Did I Park?
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Park Smart. Remember Easy. Find Faster. Built for university students, staff, campus
            visitors, and everyday commuters navigating multi-level parking facilities.
          </p>
          <p className="mt-3 text-xs font-semibold text-electric-600 dark:text-blue-400">
            Design Thinking Project (P07 – Where Did I Park?) • Course INT335
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>
              <Link to="/" className="hover:text-electric-600">
                Home
              </Link>
            </li>
            <li>
              <a href="/#features" className="hover:text-electric-600">
                Features
              </a>
            </li>
            <li>
              <a href="/#how-it-works" className="hover:text-electric-600">
                How It Works
              </a>
            </li>
            <li>
              <Link to="/about" className="hover:text-electric-600">
                About P07 Project
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Contact &amp; Support</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-electric-600" aria-hidden="true" />
              <span>support@wheredidipark.app</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-electric-600" aria-hidden="true" />
              <span>Campus Innovation Lab • INT335</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
        <p>© {new Date().getFullYear()} Where Did I Park? (P07 – INT335). All rights reserved.</p>
        <div className="flex gap-4">
          <Link to="/login" className="hover:text-electric-600">
            Login
          </Link>
          <Link to="/signup" className="hover:text-electric-600">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  </footer>
);
