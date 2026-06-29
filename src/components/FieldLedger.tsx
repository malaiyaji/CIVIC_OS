import React, { useState } from 'react';
import { CaseReport, FieldWorker, CaseStatus } from '../types';
import { Terminal, Search, Settings, LogOut, CheckCircle, Play, FileText, Camera, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { verifyRepairImage } from '../services/geminiService';

interface FieldLedgerProps {
  reports: CaseReport[];
  workers: FieldWorker[];
  onUpdateReportStatus: (reportId: string, status: CaseStatus, proofImage?: string, notes?: string) => void;
  activeWorkerId?: string;
}

export default function FieldLedger({ reports, workers, onUpdateReportStatus, activeWorkerId }: FieldLedgerProps) {
  // Simulate choosing which worker is currently viewing their physical binder
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(activeWorkerId || 'CIV-WRK-402');
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [proofText, setProofText] = useState<string>('');
  const [uploadedProofFile, setUploadedProofFile] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Sync selectedWorkerId with activeWorkerId
  React.useEffect(() => {
    if (activeWorkerId) {
      setSelectedWorkerId(activeWorkerId);
    }
  }, [activeWorkerId]);

  // Gemini specific states
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{ isCompleted: boolean; notes: string; isFallback?: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Active worker object
  const currentWorker = workers.find(w => w.id === selectedWorkerId) || workers[0];

  // Tasks assigned to this worker (filter Resolved separately or display them with statuses)
  const assignedReports = reports.filter(r => r.assignedWorkerId === selectedWorkerId);

  // Active selected report in the logbook
  const activeReport = reports.find(r => r.id === activeReportId) || assignedReports[0];

  const handleStartWork = (reportId: string) => {
    onUpdateReportStatus(reportId, 'Assigned');
    setNotification(`LOGBOOK TIMESTAMP UPDATED: WORK STARTED ON ${reportId}`);
    setTimeout(() => setNotification(null), 4000);
  };

  const verifyRepairPhoto = async (base64Image: string, mimeType: string, report: CaseReport) => {
    setIsVerifying(true);
    setVerificationResult(null);
    setError(null);

    try {
      const data = await verifyRepairImage(base64Image, mimeType, report.description);
      setVerificationResult(data);
      
      // Populate proof notes with Gemini's detailed feedback
      setProofText(data.notes);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An issue occurred while calling Gemini verification. You can write your manual log anyway.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && activeReport) {
      const file = e.target.files[0];
      setUploadedProofFile(file.name);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreviewUrl(base64);
        
        // Trigger automated Gemini verification
        verifyRepairPhoto(base64, file.type, activeReport);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMarkDone = (reportId: string) => {
    if (!proofText.trim()) {
      setError('Please provide proof comments or run the A.I. photo verification first.');
      return;
    }
    
    // Set status to 'Under Review' so that Admin and citizen can review it
    onUpdateReportStatus(reportId, 'Under Review', previewUrl || undefined, proofText.trim());
    
    // Reset local states
    setProofText('');
    setUploadedProofFile(null);
    setPreviewUrl(null);
    setVerificationResult(null);
    
    setNotification(`TASK RESOLVED: DISPATCH #${reportId} TRANSFERRED TO SYSTEM AUDIT.`);
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="w-full flex flex-col items-center animate-fade-in">
      {/* Top Ledger Header (Standardized) */}
      <header className="w-full max-w-[900px] flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-[#F5F2E9] rounded-sm border border-[#D1CDC0] mb-8 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#315271] text-white flex items-center justify-center rounded-sm">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <span className="font-serif text-lg font-bold text-[#315271] block leading-tight">FIELD LEDGER WORKSPACE</span>
            <span className="font-mono text-[10px] text-[#1b1b1c]/60">OFFICIAL DESK FOR MUNICIPAL INSPECTORS</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          {/* Switch Worker Profile */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-[#1b1b1c]/60">LOGGED IN:</span>
            {activeWorkerId ? (
              <span className="ink-stamp stamp-pending text-[10px] px-2 py-0.5 uppercase tracking-wider font-bold text-[#315271] border-[#315271]">
                SECURE BADGE: {selectedWorkerId}
              </span>
            ) : (
              <select
                value={selectedWorkerId}
                onChange={(e) => {
                  setSelectedWorkerId(e.target.value);
                  setActiveReportId(null);
                  setVerificationResult(null);
                  setPreviewUrl(null);
                  setUploadedProofFile(null);
                  setProofText('');
                }}
                className="bg-transparent border border-[#D1CDC0] px-2 py-1 font-mono text-xs font-bold cursor-pointer h-8 text-[#315271] focus:ring-0"
              >
                {workers.map(w => (
                  <option key={w.id} value={w.id}>{w.name} ({w.station})</option>
                ))}
              </select>
            )}
          </div>

          <div className="h-6 w-px bg-[#D1CDC0] hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <div className="text-right font-mono text-[10px]">
              <p className="font-bold text-[#1b1b1c] uppercase">{currentWorker.name}</p>
              <p className="text-[#2E5A27] font-bold text-[9px] uppercase tracking-wider">● ACTIVE ON SHIFT</p>
            </div>
          </div>
        </div>
      </header>

      {notification && (
        <div className="w-full max-w-[900px] mb-6 p-3 bg-[#FFFDF5] border-2 border-dashed border-[#B52424] text-[#B52424] font-mono text-xs font-bold text-center rotate-1 animate-pulse shadow-sm">
          [LEDGER RECORD] {notification}
        </div>
      )}

      {/* Main Grid: Assignment Binder & Memo log */}
      <div className="w-full max-w-[900px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Assignment sheets (Active binder tabs) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b-2 border-[#315271] pb-2">
            <FileText className="w-5 h-5 text-[#315271]" />
            <h2 className="font-serif text-lg font-bold text-[#315271] uppercase tracking-tight">Assignment Sheets</h2>
          </div>

          <div className="space-y-6">
            {assignedReports.map((report) => {
              const isActive = activeReport?.id === report.id;
              let priorityStampColor = 'text-[#2E5A27] border-[#2E5A27]'; // Low
              if (report.priority === 'High') priorityStampColor = 'text-red-800 border-red-800';
              if (report.priority === 'Medium') priorityStampColor = 'text-amber-800 border-amber-800';

              return (
                <div
                  key={report.id}
                  onClick={() => {
                    setActiveReportId(report.id);
                    setVerificationResult(null);
                    setPreviewUrl(null);
                    setUploadedProofFile(null);
                    setProofText('');
                  }}
                  className={`paper-sheet p-6 border transition-all cursor-pointer relative ${
                    isActive ? 'border-[#315271] ring-2 ring-[#315271]/20 -translate-y-1 shadow-md' : 'border-[#D1CDC0] hover:bg-white/40'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-mono text-[10px] bg-[#1b1b1c]/5 px-2 py-0.5 font-bold text-[#1b1b1c]/70">
                      REF: #{report.id}
                    </span>
                    <div className={`ink-stamp text-[9px] px-2 py-0.5 uppercase tracking-widest font-black ${priorityStampColor}`}>
                      {report.priority}
                    </div>
                  </div>

                  <h3 className="font-serif text-base font-bold text-[#1b1b1c] uppercase tracking-tight">
                    {report.type} Service Order
                  </h3>
                  <p className="font-mono text-xs text-[#1b1b1c]/70 italic mb-3">
                    {report.location}
                  </p>

                  <div className="border-t border-dotted border-[#D1CDC0] pt-3 space-y-1 text-[10px] font-mono text-[#1b1b1c]/60">
                    <p>Assigned: {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="flex items-center gap-1 font-bold">
                      Status: 
                      <span className={report.status === 'Resolved' ? 'text-[#2E5A27]' : report.status === 'Under Review' ? 'text-blue-700' : 'text-amber-800'}>
                        {report.status.toUpperCase()}
                      </span>
                    </p>
                  </div>

                  {/* Tiny Active Overlay Tab */}
                  {isActive && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-[#315271]"></div>
                  )}
                </div>
              );
            })}

            {assignedReports.length === 0 && (
              <div className="paper-sheet p-8 text-center border-2 border-dashed border-[#D1CDC0] font-mono text-xs text-[#1b1b1c]/50">
                NO CASE REPORTS CURRENTLY ASSIGNED TO {currentWorker.name.toUpperCase()}. 
                <p className="mt-2 text-[10px] italic">Administrators can dispatch tasks to your binder from the Admin Archives.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right: Task Logbook Binder Sheet */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b-2 border-[#315271] pb-2">
            <CheckCircle className="w-5 h-5 text-[#315271]" />
            <h2 className="font-serif text-lg font-bold text-[#315271] uppercase tracking-tight">Task Logbook Binder</h2>
          </div>

          {activeReport ? (
            <div className="relative">
              {/* Paper Folder Tab Accent */}
              <div className="w-40 h-8 bg-[#F5F2E9] rounded-t-sm border-t border-x border-[#D1CDC0] flex items-center px-4 relative z-10 shadow-sm">
                <span className="font-mono text-[10px] font-bold text-[#1b1b1c]/70 uppercase tracking-tighter">
                  ACTIVE_LOG // {activeReport.id}
                </span>
              </div>

              <div className="paper-sheet p-8 md:p-10 border border-[#D1CDC0] min-h-[600px] flex flex-col shadow-sm">
                
                {/* Official Internal Memo Title block */}
                <div className="mb-6 border-b-2 border-[#1b1b1c] pb-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-serif text-2xl font-bold uppercase text-[#1b1b1c] tracking-tight">INTERNAL MEMO</h3>
                    <div className="text-right font-mono text-[10px] text-[#1b1b1c]/60">
                      <p className="font-bold text-[#315271]">{new Date(activeReport.createdAt).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</p>
                      <p>SERIAL: {activeReport.id}-X</p>
                    </div>
                  </div>
                </div>

                {/* Memo Headers */}
                <div className="space-y-4 font-mono text-xs text-[#1b1b1c] mb-6">
                  <div className="grid grid-cols-4 gap-2 border-b border-[#D1CDC0] pb-2">
                    <span className="text-[#1b1b1c]/50 font-bold uppercase">TO:</span>
                    <span className="col-span-3 font-bold">{currentWorker.name} ({currentWorker.id})</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 border-b border-[#D1CDC0] pb-2">
                    <span className="text-[#1b1b1c]/50 font-bold uppercase">LOCATION:</span>
                    <span className="col-span-3 font-bold italic">{activeReport.location}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 border-b border-[#D1CDC0] pb-2">
                    <span className="text-[#1b1b1c]/50 font-bold uppercase">SUBJECT:</span>
                    <span className="col-span-3 font-bold text-[#315271] uppercase tracking-tight">
                      PRIORITY {activeReport.priority} ACTION - {activeReport.type.toUpperCase()} DISPATCH
                    </span>
                  </div>
                </div>

                {/* Description details */}
                <div className="mb-6">
                  <span className="block font-mono text-[10px] font-bold text-[#1b1b1c]/50 mb-1 uppercase">CASE WORK ORDER DETAILS:</span>
                  <div className="bg-[#FFFDF5] p-4 border border-dotted border-[#D1CDC0] italic font-mono text-xs text-[#1b1b1c]/80 leading-relaxed rounded-sm">
                    "{activeReport.description}"
                  </div>
                </div>

                {/* Task Steps */}
                <div className="space-y-4 mb-8 font-mono text-xs">
                  <div className="flex gap-3">
                    <span className="text-[#315271] font-bold">01.</span>
                    <p className="italic text-[#1b1b1c]/80">
                      Verify report location and assess safety constraints.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-[#315271] font-bold">02.</span>
                    <p className="italic text-[#1b1b1c]/80">
                      Deploy municipal equipment. Clean/repair structural anomalies to match civic ordinance standards.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-[#315271] font-bold">03.</span>
                    <p className="italic text-[#1b1b1c]/80">
                      Draft verification proof in the ledger report box below. Affix photographic record of task completion.
                    </p>
                  </div>
                </div>

                {/* Post Repair Verification box */}
                <div className="mb-6 p-5 bg-[#F5F2E9]/40 border-2 border-dashed border-[#D1CDC0] rounded-sm relative overflow-hidden">
                  <div className="absolute top-2 right-2 opacity-10">
                    <Camera className="w-12 h-12 text-[#1b1b1c]" />
                  </div>
                  <h4 className="font-mono text-xs font-bold text-[#1b1b1c] uppercase mb-3 tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-[#2E5A27]" />
                    04. POST-REPAIR VERIFICATION REPORT
                  </h4>

                  <div className="space-y-4">
                    {/* Visual Preview of Repair Proof image */}
                    {previewUrl && (
                      <div className="w-full max-w-[200px] h-28 border-4 border-white shadow-md overflow-hidden mx-auto mb-2 relative">
                        <img src={previewUrl} alt="Repair proof preview" className="w-full h-full object-cover grayscale brightness-95" />
                      </div>
                    )}

                    <textarea
                      value={proofText}
                      onChange={(e) => setProofText(e.target.value)}
                      rows={3}
                      disabled={activeReport.status === 'Resolved' || activeReport.status === 'Under Review'}
                      placeholder="Type details of execution / repairs here..."
                      className="w-full bg-[#FFFDF5] border border-[#D1CDC0] p-3 font-mono text-xs text-[#1b1b1c] focus:ring-0 focus:border-[#315271] rounded-sm placeholder:opacity-50"
                    />

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <input
                        type="file"
                        id="worker-proof-upload"
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                        disabled={activeReport.status === 'Resolved' || activeReport.status === 'Under Review'}
                      />
                      <label
                        htmlFor="worker-proof-upload"
                        className={`ink-bleed-stamp px-4 py-2 border border-[#1b1b1c] text-xs font-bold uppercase tracking-wider hover:bg-[#1b1b1c]/5 cursor-pointer select-none ${
                          activeReport.status === 'Resolved' || activeReport.status === 'Under Review' ? 'opacity-55 pointer-events-none' : ''
                        }`}
                      >
                        {uploadedProofFile || activeReport.status === 'Resolved' || activeReport.status === 'Under Review' ? '✓ Proof Attached' : 'Select Proof Photo'}
                      </label>
                      <p className="font-mono text-[9px] text-[#B52424] font-bold uppercase italic text-center sm:text-right leading-tight">
                        * Runs automatic AI completion verification
                      </p>
                    </div>
                  </div>
                </div>

                {/* Gemini Verification loading and results */}
                {isVerifying && (
                  <div className="mb-6 p-4 bg-[#E6E2D3] border-2 border-dashed border-[#315271] text-[#315271] font-mono text-xs flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>GEMINI VERIFYING REPAIR COMPLETION...</span>
                  </div>
                )}

                {error && (
                  <div className="mb-6 p-3 bg-[#FFFDF5] border border-red-800/30 text-red-800 font-mono text-[10px] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {verificationResult && (
                  <div className={`mb-6 p-5 border-2 font-mono text-xs relative overflow-hidden ${
                    verificationResult.isCompleted ? 'bg-[#e2f0d9] border-[#2E5A27] text-[#2E5A27]' : 'bg-[#fce4d6] border-red-800 text-red-800'
                  }`}>
                    <div className="absolute top-1 right-1 flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 text-white font-bold bg-[#1b1b1c] rotate-3">
                      <Sparkles className="w-3 h-3" /> VERIFIER
                    </div>
                    
                    <h5 className="font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      {verificationResult.isCompleted ? '✓ REPAIR VERIFIED SUCCESSFULLY' : '⚠ REPAIR ASSESSMENT INCOMPLETE'}
                    </h5>

                    {verificationResult.isFallback && (
                      <div className="mb-3 p-2 bg-amber-50 border border-amber-800/20 text-amber-900 font-mono text-[9px] rounded-sm uppercase tracking-wide leading-tight text-left">
                        ⚠️ NOTICE: Cloud API unconfigured or denied. CIVICOS activated Local Algorithmic fallback.
                      </div>
                    )}

                    <p className="leading-relaxed italic text-[#1b1b1c]/80">
                      "Gemini Assessment Notes: {verificationResult.notes}"
                    </p>
                  </div>
                )}

                {/* Stamping Controls */}
                <div className="mt-auto pt-6 border-t border-[#D1CDC0] grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleStartWork(activeReport.id)}
                    disabled={activeReport.status === 'Resolved' || activeReport.status === 'Under Review' || activeReport.status === 'Assigned'}
                    className="desk-button p-4 text-center cursor-pointer flex flex-col items-center justify-center disabled:opacity-50 text-[#315271]"
                  >
                    <Play className="w-5 h-5 mb-1 text-[#315271]" />
                    <span className="font-serif font-bold text-xs uppercase">START WORK</span>
                    <span className="font-mono text-[8px] opacity-60">AUTO-TIMESTAMP ACTIVE</span>
                  </button>

                  <button
                    onClick={() => handleMarkDone(activeReport.id)}
                    disabled={activeReport.status === 'Resolved' || activeReport.status === 'Under Review' || !proofText.trim()}
                    className="desk-button p-4 text-center cursor-pointer flex flex-col items-center justify-center disabled:opacity-50 text-red-800"
                  >
                    <CheckCircle className="w-5 h-5 mb-1 text-red-800" />
                    <span className="font-serif font-bold text-xs uppercase">MARK DONE</span>
                    <span className="font-mono text-[8px] opacity-60">OFFICIAL FILING SEAL</span>
                  </button>
                </div>

                {/* Wax double circular seal decorative overlay */}
                <div className="absolute bottom-16 right-6 opacity-25 pointer-events-none select-none">
                  <div className="w-20 h-20 border-4 border-double border-[#1b1b1c]/80 rounded-full flex flex-col items-center justify-center -rotate-12 p-1">
                    <span className="font-mono text-[8px] text-center font-bold leading-tight uppercase">
                      ARCHIVED<br />DIV_B-9<br />VERIFIED
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="paper-sheet p-12 text-center border-2 border-dashed border-[#D1CDC0] font-mono text-xs text-[#1b1b1c]/50">
              CHOOSE AN ASSIGNMENT SHEET ON THE LEFT TO LOG ACTIVITY DETAILS.
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
