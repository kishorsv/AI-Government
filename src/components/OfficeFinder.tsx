import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  ShieldCheck,
  Navigation,
  Map as MapIcon,
  List,
  Sparkles,
} from 'lucide-react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { GovernmentOffice, Language } from '../types';
import { OFFICES_DATABASE } from '../data/officesData';
import { getT } from '../data/translations';
import { useMapsConfig } from '../context/MapsConfigContext';

interface OfficeFinderProps {
  language: Language;
  onConsultAI?: (prompt: string) => void;
}

export const OfficeFinder: React.FC<OfficeFinderProps> = ({ language, onConsultAI }) => {
  const t = getT(language);
  const { mapsApiKey } = useMapsConfig();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [selectedOffice, setSelectedOffice] = useState<GovernmentOffice | null>(null);

  const cities = ['All', 'Bengaluru', 'Mumbai', 'New Delhi', 'Hyderabad'];
  const officeTypes = [
    'All',
    'Passport Seva Kendra',
    'RTO',
    'Aadhaar Seva Kendra',
    'Tehsildar / Taluk Office',
    'Sub-Registrar',
    'District Collectorate',
    'Post Office Seva',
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
          office.district.toLowerCase().includes(q) ||
          office.servicesOffered.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [selectedCity, selectedType, searchQuery]);

  const mapCenter = useMemo(() => {
    if (selectedOffice) return { lat: selectedOffice.lat, lng: selectedOffice.lng };
    if (filteredOffices.length > 0) return { lat: filteredOffices[0].lat, lng: filteredOffices[0].lng };
    return { lat: 20.5937, lng: 78.9629 };
  }, [filteredOffices, selectedOffice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl p-1 bg-slate-900/80 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'map' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Interactive Map</span>
            </button>
          </div>

          <div className="text-xs text-slate-300 bg-slate-900/80 px-3 py-2 rounded-xl border border-white/10 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Verified Administrative Centers</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl frosted-glass space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search office by name, locality, district, or service offered..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-950/75 border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-2.5 bg-slate-950/75 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cities' : c}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2.5 bg-slate-950/75 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {officeTypes.map((ot) => (
              <option key={ot} value={ot}>
                {ot === 'All' ? 'All Office Types' : ot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Map View */}
      {viewMode === 'map' && (
        <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl frosted-glass">
          {mapsApiKey ? (
            <div className="h-[460px] w-full">
              <APIProvider apiKey={mapsApiKey} language={language} region="IN">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={mapCenter}
                  center={mapCenter}
                  defaultZoom={filteredOffices.length === 1 ? 13 : 5}
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="w-full h-full"
                >
                  {filteredOffices.map((office) => (
                    <AdvancedMarker
                      key={office.id}
                      position={{ lat: office.lat, lng: office.lng }}
                      onClick={() => setSelectedOffice(office)}
                      title={office.name}
                    >
                      <Pin background="#06b6d4" borderColor="#0f172a" glyphColor="#0f172a" />
                    </AdvancedMarker>
                  ))}
                  {selectedOffice && (
                    <InfoWindow
                      position={{ lat: selectedOffice.lat, lng: selectedOffice.lng }}
                      onCloseClick={() => setSelectedOffice(null)}
                    >
                      <div className="p-1 max-w-xs text-slate-900 space-y-1.5">
                        <div className="font-bold text-sm">{selectedOffice.name}</div>
                        <div className="text-xs text-slate-600">{selectedOffice.address}</div>
                        <div className="text-xs font-medium text-cyan-700">{selectedOffice.contactNumber}</div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${selectedOffice.lat},${selectedOffice.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                        >
                          Open Directions <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              </APIProvider>
            </div>
          ) : (
            <div className="p-8 text-center space-y-2 text-sm text-slate-300">
              <p className="font-semibold text-white">Google Maps interactive preview requires a Maps API key.</p>
              <p className="text-xs text-slate-400">
                Use the office cards below for verified addresses and direct Google Maps links.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Offices Grid */}
      {filteredOffices.length === 0 ? (
        <div className="p-10 rounded-3xl frosted-glass text-center text-sm text-slate-400">
          No government offices match your selected city or type filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffices.map((office) => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${office.name}, ${office.address}`
            )}`;
            return (
              <div
                key={office.id}
                className="frosted-card rounded-2xl p-5 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {office.type}
                    </span>
                    <span className="text-[11px] font-mono-data text-slate-400 font-semibold">
                      {office.city}, {office.state}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors leading-snug">
                      {office.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 flex items-start gap-1.5 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{office.address}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/65 border border-white/10 space-y-1.5 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{office.workingHours}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="font-mono-data text-slate-200">{office.contactNumber}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Citizen Services Available
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {office.servicesOffered.map((srv, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-0.5 rounded bg-slate-900/80 text-slate-300 border border-white/10"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                  <a
                    href={office.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <span>Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {onConsultAI && (
                    <button
                      onClick={() => onConsultAI(`What documents and appointment steps are required before visiting ${office.name}?`)}
                      className="p-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 cursor-pointer"
                      title="Ask GOVAI Assistant"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
