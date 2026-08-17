import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ExternalLink, 
  RefreshCw, 
  FileCheck,
  Eye,
  Info
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface DocumentAssistantProps {
  language: Language;
}

export const DocumentAssistant: React.FC<DocumentAssistantProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [docText, setDocText] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const sampleTemplates = [
    {
      title: 'Income & Caste Certificate (Form F)',
      text: `GOVERNMENT OF KARNATAKA - REVENUE DEPARTMENT
CERTIFICATE NO: RD00382910293
ISSUED DATE: 12-07-2025
This is to certify that Sri/Kum RAJESH KUMAR S/o SURESH resides at Village Nelamangala, Bengaluru Rural.
Annual Family Income from all sources is determined to be Rs. 1,50,000/- (Rupees One Lakh Fifty Thousand Only).
Belongs to Category: Category-IIA (Backward Class).
Validity: This certificate is valid for a period of 5 years for educational fee concessions.
Digitally Signed by Tahsildar under Section 5 of Information Technology Act 2000. Subject to scrutiny during verification.`,
    },
    {
      title: 'Aadhaar Address Update Acknowledgement',
      text: `UNIQUE IDENTIFICATION AUTHORITY OF INDIA (UIDAI)
UPDATE REQUEST NUMBER (URN): 0000/12345/98765
DATE OF REQUEST: 04-08-2026
Requested Service: Online Address Update via Valid Supporting Document (Electricity Bill).
Fee Paid: Rs. 50 (Transaction ID: SBI981726354).
Current Status: Under Verification at UIDAI Backend Processing Center.
Note: Physical updated Aadhaar letter will be dispatched upon successful biometric and pin verification. You can download e-Aadhaar from myaadhaar.uidai.gov.in.`,
    },
    {
      title: 'Land RTC / Record of Rights (Pahani)',
      text: `DEPARTMENT OF REVENUE - BHOOMI MONITORING CELL
RECORD OF RIGHTS, TENANCY AND CROPS (RTC / FORM 16)
Survey No: 42/1B | Hissa: 2 | Total Extent: 2 Acres 14 Guntas
Owner / Kabjedar: RAMESH RAO
Soil Type: Dry Agricultural (Kushki)
Liabilities / Encumbrance: Nil (Clean Title)
Crop Sown (Kharif 2025): Ragi & Maize
Digital Authentication: Validated by Government of Karnataka Bhoomi Engine. No wet-ink signature required.`,
    },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setBase64Image(base64);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setDocText(reader.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const textToProcess = overrideText || docText;
    if (!textToProcess.trim() && !base64Image) {
      alert('Please enter text, upload a document, or choose a sample template below.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/gemini/document-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textContent: textToProcess,
          base64Image: base64Image,
          documentName: docFile?.name || 'Citizen Government Document',
        }),
      });

      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();
      setAnalysisResult(data);
    } catch (e: any) {
      alert('Analysis error: ' + e.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Document Assistant
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Understand complex government forms, legal clauses, validity conditions, and questions to ask authorities.
          </p>
        </div>

        {/* Safety Warning */}
        <div className="text-xs text-amber-300 bg-amber-950/40 px-3.5 py-2 rounded-xl border border-amber-500/30 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Independent explanatory assistant. Does not legally validate documents.</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Input & Sample Area (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                1. Upload or Paste Document
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Text / Images / Receipts</span>
            </div>

            {/* File Upload Box */}
            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-xl cursor-pointer bg-slate-950/60 transition-colors">
              <Upload className="w-6 h-6 text-slate-400 mb-1" />
              <span className="text-xs font-semibold text-slate-300">
                {docFile ? docFile.name : 'Click to select document image or text'}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5">JPG, PNG, PDF or TXT up to 10MB</span>
              <input
                type="file"
                accept="image/*,.txt,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Paste Text Area */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Or paste document text contents:</label>
              <textarea
                rows={5}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                placeholder="Paste certificate wording, acknowledgement receipt number, or application text..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Analyze Action Button */}
            <button
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing clauses & government rules...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Explain Document with GovAI</span>
                </>
              )}
            </button>
          </div>

          {/* Preset Sample Templates */}
          <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-2.5">
            <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
              Try with Official Sample Templates:
            </span>
            <div className="space-y-1.5">
              {sampleTemplates.map((template, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDocText(template.text);
                    setDocFile(null);
                    setBase64Image(null);
                    handleAnalyze(template.text);
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 hover:text-cyan-300 flex items-center justify-between transition-all"
                >
                  <span className="font-medium">{template.title}</span>
                  <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Output & Breakdown (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {analysisResult ? (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              {/* Header result */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                      Identified Record
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {analysisResult.issuingAuthority}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {analysisResult.identifiedDocumentType}
                  </h3>
                </div>
              </div>

              {/* Extracted Fields Summary */}
              {analysisResult.visibleExtractedFields && Object.keys(analysisResult.visibleExtractedFields).length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Key Extracted Fields
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {Object.entries(analysisResult.visibleExtractedFields).map(([k, v]: any) => (
                      <div key={k} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <span className="text-slate-500 block text-[10px]">{k}</span>
                        <span className="font-semibold text-slate-200">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clauses Simplified */}
              {analysisResult.keyClausesExplained?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    Bureaucratic Clauses Explained in Simple Language
                  </span>
                  <div className="space-y-2">
                    {analysisResult.keyClausesExplained.map((item: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-cyan-500/20 text-xs space-y-1">
                        <div className="font-mono text-cyan-300 text-[11px] font-bold">"{item.clause}"</div>
                        <p className="text-slate-300 leading-relaxed">{item.simpleExplanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Potential Issues / Warnings */}
              {analysisResult.potentialIssuesOrMissingFields?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Caveats & Verification Checklist
                  </span>
                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 space-y-1.5">
                    {analysisResult.potentialIssuesOrMissingFields.map((issue: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Smart Questions to Ask Officer */}
              {analysisResult.recommendedQuestionsToAskAuthority?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Smart Questions to Ask the Authority / Revenue Officer
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {analysisResult.recommendedQuestionsToAskAuthority.map((q: string, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2">
                        <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Portal Verification Link & Disclaimer */}
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <a
                  href={analysisResult.officialVerificationPortal || 'https://serviceonline.gov.in'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-cyan-500/20 transition-colors"
                >
                  <span>Verify on Official State/National Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="text-[10px] text-slate-500 italic text-center sm:text-right">
                  {analysisResult.disclaimer || 'Independent informational tool.'}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-4">
              <FileCheck className="w-12 h-12 text-slate-600 mx-auto" />
              <h4 className="text-base font-bold text-white">No Document Analyzed Yet</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Paste certificate text, upload an image/receipt, or click one of the sample official templates on the left to inspect an instant AI analysis breakdown.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
