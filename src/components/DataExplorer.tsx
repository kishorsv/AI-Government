import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Sparkles, 
  ExternalLink, 
  RefreshCw, 
  ShieldCheck, 
  Calendar, 
  FileSpreadsheet,
  CheckCircle2,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Language, PublicDataset } from '../types';
import { DATASETS_DATABASE } from '../data/datasetsData';
import { TRANSLATIONS } from '../data/translations';

interface DataExplorerProps {
  language: Language;
  onConsultAI?: (datasetTitle: string) => void;
}

export const DataExplorer: React.FC<DataExplorerProps> = ({ language, onConsultAI }) => {
  const t = TRANSLATIONS[language];
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(DATASETS_DATABASE[0].id);
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [aiAnalysis, setAiAnalysis] = useState<{ summary?: string; keyTrends?: string[]; civicImpact?: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const currentDataset = DATASETS_DATABASE.find((d) => d.id === selectedDatasetId) || DATASETS_DATABASE[0];

  const handleRunAiExplainer = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/gemini/data-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ datasetId: currentDataset.id }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Dataset analysis request failed.');
      }
      setAiAnalysis({
        summary: data.summary,
        keyTrends: data.keyTrends,
        civicImpact: data.civicImpact,
      });
    } catch (err) {
      setAiAnalysis({
        summary:
          err instanceof Error
            ? `Analysis unavailable: ${err.message}`
            : 'Unable to complete AI dataset analysis right now.',
        keyTrends: currentDataset.summaryInsights,
        civicImpact: 'Viewing verified dataset milestones directly from repository records.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-white/5 border border-white/10 text-cyan-400">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.dataExplorerTitle}
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Open government data visualizer with official statistics, monthly milestones, and AI trend interpretation.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Source: data.gov.in & Official Ministry Repositories</span>
        </div>
      </div>

      {/* Dataset Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {DATASETS_DATABASE.map((ds) => {
          const isSelected = selectedDatasetId === ds.id;
          return (
            <button
              key={ds.id}
              onClick={() => {
                setSelectedDatasetId(ds.id);
                setAiAnalysis(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                isSelected
                  ? 'bg-gradient-to-r from-blue-600/40 to-cyan-600/30 border-cyan-400/50 text-cyan-200 shadow-md backdrop-blur-xl'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10 backdrop-blur-md'
              }`}
            >
              {ds.title}
            </button>
          );
        })}
      </div>

      {/* Main Chart & Insight Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Recharts Data Canvas (8 cols) */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">{currentDataset.title}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">
                  {currentDataset.dataPoints[0]?.metricLabel || currentDataset.category}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {currentDataset.ministry} · {currentDataset.department}
              </p>
            </div>

            {/* Chart Type Toggle */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 self-start">
              <button
                onClick={() => setChartType('line')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  chartType === 'line' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                Line Trend
              </button>
              <button
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  chartType === 'bar' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                Bar Volume
              </button>
            </div>
          </div>

          {/* Recharts Container */}
          <div className="h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={currentDataset.dataPoints} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F1C35',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={currentDataset.dataPoints[0]?.metricLabel || 'Value'}
                    stroke="#38BDF8"
                    strokeWidth={3}
                    dot={{ fill: '#38BDF8', r: 4 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={currentDataset.dataPoints} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F1C35',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="value" name={currentDataset.dataPoints[0]?.metricLabel || 'Value'} fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Source Verification Link */}
          <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-white/10">
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Official Publisher: {currentDataset.department}</span>
            </div>
            <a
              href={currentDataset.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <span>Download Open Data</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Right: AI Insights & Civic Interpretation (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-4 shadow-xl">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                <Sparkles className="w-4 h-4" />
                <span>AI Civic Intelligence</span>
              </div>
              <button
                onClick={handleRunAiExplainer}
                disabled={isAnalyzing}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-cyan-500/20 transition-colors disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    <span>Explain Trends</span>
                  </>
                )}
              </button>
            </div>

            {/* AI Generated Trend Summary */}
            {aiAnalysis ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-cyan-500/20 text-slate-200">
                  <span className="font-bold text-cyan-300 block mb-1">Summary Overview:</span>
                  <p className="leading-relaxed">{aiAnalysis.summary}</p>
                </div>

                <div className="space-y-1.5">
                  <span className="font-bold text-slate-300 text-[11px] uppercase tracking-wide">
                    Key Mathematical Trajectories
                  </span>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside">
                    {aiAnalysis.keyTrends?.map((trend, idx) => (
                      <li key={idx} className="leading-snug">{trend}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                  <span className="font-bold block mb-0.5">Civic Impact:</span>
                  <p>{aiAnalysis.civicImpact}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  {currentDataset.description}
                </p>
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-400 text-[11px] uppercase tracking-wide">
                    Official Key Takeaways:
                  </span>
                  <ul className="space-y-1.5 text-slate-300">
                    {currentDataset.summaryInsights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Notice */}
            <div className="text-[10px] text-slate-500 italic pt-2 border-t border-white/10">
              Government metrics indexed from Gazette notifications, NITI Aayog Aspirational Dashboards, and Reserve Bank of India data releases.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
