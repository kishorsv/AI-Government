import React, { useState, useEffect } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileWarning,
  History,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ComplaintHistoryEntry, ComplaintRecord, Language } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import {
  compressImageToDataUrl,
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface ResolutionProofProps {
  language: Language;
  onLaunchActionAgent?: () => void;
}

export const ResolutionProof: React.FC<ResolutionProofProps> = ({ onLaunchActionAgent }) => {
  const { user, isAdmin, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintRecord | null>(null);
  const [historyItems, setHistoryItems] = useState<ComplaintHistoryEntry[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Drainage & Sanitation');
  const [newDesc, setNewDesc] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newAuthority, setNewAuthority] = useState('Municipal Corporation Public Grievance Cell');
  const [newBeforePhoto, setNewBeforePhoto] = useState('');

  // Reassessment & Feedback state
  const [reassessNote, setReassessNote] = useState('');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [rating, setRating] = useState(4);

  useEffect(() => {
    if (!user) {
      setComplaints([]);
      return;
    }
    const path = 'complaints';
    const q = isAdmin
      ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(40))
      : query(collection(db, path), where('uid', '==', user.uid), orderBy('updatedAt', 'desc'), limit(40));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ComplaintRecord[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            id: d.id,
            uid: data.uid,
            trackingId: data.trackingId,
            title: data.title,
            category: data.category,
            description: data.description,
            locationText: data.locationText,
            district: data.district,
            state: data.state,
            jurisdictionAuthority: data.jurisdictionAuthority,
            officialPortalUrl: data.officialPortalUrl,
            submissionMode: data.submissionMode,
            status: data.status,
            beforePhoto: data.beforePhoto,
            afterPhoto: data.afterPhoto,
            citizenRating: data.citizenRating,
            citizenFeedback: data.citizenFeedback,
            reassessmentNote: data.reassessmentNote,
            relatedReportId: data.relatedReportId,
            repeatCount: Number(data.repeatCount) || 1,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          });
        });
        setComplaints(list);
        if (list.length > 0 && !selectedComplaint) {
          setSelectedComplaint(list[0]);
        }
      },
      (err) => {
        console.warn('Complaints snapshot warning:', err);
      }
    );
    return () => unsub();
  }, [user, isAdmin]);

  useEffect(() => {
    if (!selectedComplaint || !user) {
      setHistoryItems([]);
      return;
    }
    const path = `complaints/${selectedComplaint.id}/history`;
    const q = isAdmin
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(25))
      : query(
          collection(db, path),
          where('uid', '==', selectedComplaint.uid),
          orderBy('createdAt', 'desc'),
          limit(25)
        );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const events: ComplaintHistoryEntry[] = [];
        snap.forEach((d) => {
          const data = d.data();
          events.push({
            id: d.id,
            complaintId: data.complaintId,
            uid: data.uid,
            eventTitle: data.eventTitle,
            details: data.details,
            createdAt: data.createdAt,
          });
        });
        setHistoryItems(events);
      },
      (err) => {
        console.warn('Complaint history warning:', err);
      }
    );
    return () => unsub();
  }, [selectedComplaint?.id, user, isAdmin]);

  const appendHistory = async (complaint: ComplaintRecord, eventTitle: string, details: string) => {
    if (!user) return;
    const eventId = generateSafeId('HIS');
    const path = `complaints/${complaint.id}/history/${eventId}`;
    try {
      await setDoc(doc(db, 'complaints', complaint.id, 'history', eventId), {
        complaintId: complaint.id,
        uid: complaint.uid,
        eventTitle: eventTitle.slice(0, 140),
        details: details.slice(0, 800),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }
    const compId = generateSafeId('CMP');
    const trackingId = `GNX-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const path = `complaints/${compId}`;
    try {
      const payload: Record<string, any> = {
        uid: user.uid,
        trackingId,
        title: newTitle.trim().slice(0, 160),
        category: newCategory.slice(0, 80),
        description: newDesc.trim().slice(0, 2000),
        locationText: newLocation.trim().slice(0, 250),
        jurisdictionAuthority: newAuthority.trim().slice(0, 200),
        officialPortalUrl: 'https://pgportal.gov.in/',
        submissionMode: 'citizen_draft',
        status: 'ready_for_portal',
        repeatCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (newBeforePhoto) payload.beforePhoto = newBeforePhoto.slice(0, 179000);

      await setDoc(doc(db, 'complaints', compId), payload);
      await setDoc(doc(db, 'complaints', compId, 'history', generateSafeId('HIS')), {
        complaintId: compId,
        uid: user.uid,
        eventTitle: 'ResolutionProof Tracking Created',
        details: `Tracking ID ${trackingId} created in citizen vault (Status: Ready for external CPGRAMS/local portal submission).`,
        createdAt: serverTimestamp(),
      });

      showToast('Tracking Record Created', `ID: ${trackingId}`, 'success');
      setShowCreateForm(false);
      setNewTitle('');
      setNewDesc('');
      setNewBeforePhoto('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handlePhotoEvidenceUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slot: 'beforePhoto' | 'afterPhoto'
  ) => {
    if (!selectedComplaint || !user) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      const path = `complaints/${selectedComplaint.id}`;
      await updateDoc(doc(db, 'complaints', selectedComplaint.id), {
        [slot]: compressed.slice(0, 179000),
        status: 'evidence_uploaded',
        updatedAt: serverTimestamp(),
      });
      await appendHistory(
        selectedComplaint,
        slot === 'beforePhoto' ? 'Before Photo Uploaded' : 'After Photo Uploaded',
        `Citizen uploaded timestamped ${slot === 'beforePhoto' ? 'before-issue' : 'post-work'} photographic evidence.`
      );
      showToast('Evidence Uploaded', 'Timestamped photo saved to ResolutionProof.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${selectedComplaint.id}`);
    }
  };

  const handleMarkPortalRedirected = async (comp: ComplaintRecord) => {
    const path = `complaints/${comp.id}`;
    try {
      await updateDoc(doc(db, 'complaints', comp.id), {
        submissionMode: 'external_portal_redirected',
        status: 'redirected_to_portal',
        updatedAt: serverTimestamp(),
      });
      await appendHistory(
        comp,
        'Opened Official Portal (External)',
        `Citizen opened ${comp.officialPortalUrl} to complete official portal submission.`
      );
      showToast('Portal Handoff Logged', 'Official submission happens directly on pgportal.gov.in.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleRequestReassessment = async () => {
    if (!selectedComplaint || !reassessNote.trim()) {
      showToast('Enter reason', 'Explain why the issue remains unresolved.', 'warning');
      return;
    }
    const path = `complaints/${selectedComplaint.id}`;
    const nextRepeat = (selectedComplaint.repeatCount || 1) + 1;
    try {
      await updateDoc(doc(db, 'complaints', selectedComplaint.id), {
        status: 'reassessment_requested',
        reassessmentNote: reassessNote.trim().slice(0, 800),
        repeatCount: nextRepeat,
        updatedAt: serverTimestamp(),
      });
      await appendHistory(
        selectedComplaint,
        `Reassessment Requested (Repeat #${nextRepeat})`,
        reassessNote.trim()
      );
      setReassessNote('');
      showToast('Reassessment Logged', `Flagged as repeat/unresolved (#${nextRepeat}).`, 'warning');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleConfirmResolution = async () => {
    if (!selectedComplaint) return;
    const path = `complaints/${selectedComplaint.id}`;
    try {
      await updateDoc(doc(db, 'complaints', selectedComplaint.id), {
        status: 'resolved_confirmed',
        citizenRating: rating,
        citizenFeedback: (feedbackNote.trim() || 'Citizen confirmed physical resolution.').slice(0, 800),
        updatedAt: serverTimestamp(),
      });
      await appendHistory(
        selectedComplaint,
        'Citizen Confirmed Resolution',
        `Closed with ${rating}/5 rating: ${feedbackNote.trim() || 'Resolved satisfactorily.'}`
      );
      setFeedbackNote('');
      showToast('Resolution Confirmed', 'Thank you for closing this ResolutionProof audit.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <div className="p-8 rounded-3xl frosted-glass-elevated text-center space-y-4">
          <ShieldCheck className="w-12 h-12 text-cyan-400 mx-auto" />
          <h2 className="text-2xl font-extrabold text-white">ResolutionProof — Evidence-Based Grievance Tracker</h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Sign in with your citizen Google account to create unique tracking IDs, upload compressed before-and-after photo evidence, maintain timestamped logs, and request reassessments for unresolved issues.
          </p>
          <button
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Sign In to Open ResolutionProof
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-white/10 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ResolutionProof — Real Problem Resolution Verification
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Transparent before/after evidence vault, unique tracking IDs, reassessment escalation, and honest portal status tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onLaunchActionAgent && (
            <button
              onClick={onLaunchActionAgent}
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white preserve-white text-xs font-bold cursor-pointer"
            >
              Launch Action Agent
            </button>
          )}
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Tracking Record</span>
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateRecord} className="p-6 rounded-3xl frosted-glass-elevated space-y-4">
          <h3 className="text-base font-bold text-white">Create ResolutionProof Tracking Record</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Complaint Title (e.g., Broken water main on 4th Cross)"
              required
              className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Department / Category"
              required
              className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Location / Ward / Pincode"
              required
              className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={newAuthority}
              onChange={(e) => setNewAuthority(e.target.value)}
              placeholder="Jurisdiction Authority"
              required
              className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
            />
          </div>
          <textarea
            rows={3}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Describe the issue and details you intend to submit on the official portal..."
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 cursor-pointer flex items-center gap-2">
              <Camera className="w-4 h-4 text-cyan-400" />
              <span>{newBeforePhoto ? 'Before-photo attached' : 'Attach Before Photo (Optional)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={async (ev) => {
                  const f = ev.target.files?.[0];
                  if (f) setNewBeforePhoto(await compressImageToDataUrl(f));
                }}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Generate Tracking ID &amp; Save
            </button>
          </div>
        </form>
      )}

      {complaints.length === 0 ? (
        <div className="p-10 rounded-3xl frosted-glass text-center space-y-3">
          <Clock className="w-10 h-10 text-cyan-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Tracked Complaints Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Create a tracking record above or use the One-Problem-to-Action AI Agent to draft a complaint and save it here with a unique GNX tracking ID.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            {complaints.map((comp) => {
              const active = selectedComplaint?.id === comp.id;
              return (
                <button
                  key={comp.id}
                  onClick={() => setSelectedComplaint(comp)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'bg-cyan-500/10 border-cyan-400/50 shadow-lg'
                      : 'frosted-glass hover:border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data text-xs font-bold text-cyan-300">{comp.trackingId}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        comp.status === 'resolved_confirmed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : comp.status === 'reassessment_requested'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {comp.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-white line-clamp-1">{comp.title}</div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>{comp.category}</span>
                    {comp.repeatCount > 1 && (
                      <span className="text-rose-300 font-semibold">Repeated ×{comp.repeatCount}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Detail (7 cols) */}
          {selectedComplaint && (
            <div className="lg:col-span-7 p-6 rounded-3xl frosted-glass-elevated space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="text-xs font-mono-data text-cyan-300 font-bold">
                    {selectedComplaint.trackingId}
                  </div>
                  <h3 className="text-xl font-extrabold text-white mt-0.5">{selectedComplaint.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Authority: {selectedComplaint.jurisdictionAuthority}
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-[11px] font-semibold px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200">
                    {selectedComplaint.submissionMode === 'external_portal_redirected'
                      ? 'Official Portal Link Opened'
                      : 'Local Draft (Not Auto-Submitted)'}
                  </div>
                  <a
                    href={selectedComplaint.officialPortalUrl || 'https://pgportal.gov.in/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void handleMarkPortalRedirected(selectedComplaint)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:underline"
                  >
                    <span>Open Official Submission Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{selectedComplaint.description}</p>

              {/* Before / After Photos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <span>Before Evidence Photo</span>
                    {selectedComplaint.status !== 'resolved_confirmed' && (
                      <label className="text-cyan-400 hover:underline cursor-pointer">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handlePhotoEvidenceUpload(e, 'beforePhoto')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  {selectedComplaint.beforePhoto ? (
                    <img
                      src={selectedComplaint.beforePhoto}
                      alt="Before evidence"
                      className="w-full h-36 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="h-28 rounded-xl border border-dashed border-white/15 flex items-center justify-center text-xs text-slate-500">
                      No before-photo uploaded yet
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <span>After Resolution Photo</span>
                    {selectedComplaint.status !== 'resolved_confirmed' && (
                      <label className="text-emerald-400 hover:underline cursor-pointer">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handlePhotoEvidenceUpload(e, 'afterPhoto')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  {selectedComplaint.afterPhoto ? (
                    <img
                      src={selectedComplaint.afterPhoto}
                      alt="After evidence"
                      className="w-full h-36 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="h-28 rounded-xl border border-dashed border-white/15 flex items-center justify-center text-xs text-slate-500">
                      Upload photo after field work
                    </div>
                  )}
                </div>
              </div>

              {/* Citizen Verification / Reassessment Actions */}
              {selectedComplaint.status !== 'resolved_confirmed' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                  <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/25 space-y-2.5">
                    <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <FileWarning className="w-4 h-4" />
                      <span>Problem Unresolved? Request Reassessment</span>
                    </div>
                    <input
                      type="text"
                      value={reassessNote}
                      onChange={(e) => setReassessNote(e.target.value)}
                      placeholder="Explain why issue persists or re-occurred..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
                    />
                    <button
                      onClick={() => void handleRequestReassessment()}
                      className="w-full py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Log Reassessment (+Repeat Count)</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/25 space-y-2.5">
                    <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify &amp; Confirm Resolution</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      placeholder="Final resolution feedback..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
                    />
                    <button
                      onClick={() => void handleConfirmResolution()}
                      className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Confirm Problem Resolved
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    Citizen confirmed resolution ({selectedComplaint.citizenRating || 5}/5 stars):{' '}
                    {selectedComplaint.citizenFeedback}
                  </span>
                </div>
              )}

              {/* Timestamped Activity History */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                  <History className="w-4 h-4 text-cyan-400" />
                  <span>Timestamped Resolution History</span>
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {historyItems.map((evt) => (
                    <div key={evt.id} className="p-3 rounded-xl bg-slate-950/60 border border-white/10 text-xs">
                      <div className="font-bold text-cyan-300">{evt.eventTitle}</div>
                      <p className="text-slate-300 mt-0.5">{evt.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
