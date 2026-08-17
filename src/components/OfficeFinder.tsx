import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Search, 
  MapPin, 
  Phone, 
  Clock, 
  ExternalLink, 
  CheckCircle2, 
  Compass, 
  ShieldCheck,
  Navigation
} from 'lucide-react';
import { GovernmentOffice, Language } from '../types';
import { OFFICES_DATABASE } from '../data/officesData';
import { TRANSLATIONS } from '../data/translations';

interface OfficeFinderProps {
  language: Language;
}

export const OfficeFinder: React.FC<OfficeFinderProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  const cities = ['All', 'Bengaluru', 'Mumbai', 'New Delhi', 'Chennai', 'Hyderabad'];
  const officeTypes = [
    'All',
    'Passport Seva Kendra',
    'Regional Transport Office',
    'Aadhaar Seva Kendra',
    'Taluk / Tehsildar Office',
    'Sub-Registrar Office',
    'District Collectorate',
    'Municipal Corporation',
  ];

  const filteredOffices = useMemo(() => {
    return OFFICES_DATABASE.filter((office) => {
      if (selectedCity !== 'All' && office.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (selectedType !== 'All' && office.type !== selectedType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          office.name.toLowerCase().includes(q) ||
          office.address.toLowerCase().includes(q) ||
          office.servicesOffered.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [selectedCity, selectedType, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Building2 className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.officeFinderTitle}
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Locate official citizen facilitation centers, Passport Seva Kendras, RTOs, and revenue offices.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Verified Physical Administrative Centers</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search office by name, locality, or service offered (e.g. Passport, Driving License, Land Registry)..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            {cities.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            {officeTypes.map((ot) => (
              <option key={ot} value={ot}>{ot === 'All' ? 'All Office Types' : ot}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Offices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredOffices.map((office) => (
          <div
            key={office.id}
            className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              {/* Header Badge */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {office.type}
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-semibold">
                  {office.city}, {office.state}
                </span>
              </div>

              {/* Office Name & Address */}
              <div>
                <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors leading-snug">
                  {office.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 flex items-start gap-1.5 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  <span>{office.address}</span>
                </p>
              </div>

              {/* Working Hours & Phone */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{office.workingHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-mono text-slate-200">{office.phone}</span>
                </div>
              </div>

              {/* Services Offered */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Citizen Services Available:
                </span>
                <div className="flex flex-wrap gap-1">
                  {office.servicesOffered.map((srv, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Direction Button */}
            <div className="pt-3 border-t border-slate-800/80">
              <a
                href={office.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions (Google Maps)</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
