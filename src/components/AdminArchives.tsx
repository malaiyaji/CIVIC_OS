import React, { useState } from 'react';
import { CaseReport, FieldWorker, ActivityLog } from '../types';
import { FolderHeart, CheckSquare, XSquare, Hourglass, UserPlus, Info, Plus, ChevronRight, MapPin } from 'lucide-react';

interface AdminArchivesProps {
  reports: CaseReport[];
  workers: FieldWorker[];
  logs: ActivityLog[];
  onAssignWorker: (reportId: string, workerId: string) => void;
  onUpdateStatusAndPriority: (reportId: string, status: CaseReport['status'], priority?: CaseReport['priority']) => void;
}

export default function AdminArchives({
  reports,
  workers,
  logs,
  onAssignWorker,
  onUpdateStatusAndPriority
}: AdminArchivesProps) {
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('');
  const [stampFeedback, setStampFeedback] = useState<{ id: string; state: string } | null>(null);
  
  // Choose the first report to display by default if none is chosen
  const activeReport = reports.find(r => r.id === activeReportId) || reports[0];

  const handleStampAction = (status: CaseReport['status']) => {
    if (!activeReport) return;
    onUpdateStatusAndPriority(activeReport.id, status);
    
    // Animate a short stamp sound / vibration state in UI
    setStampFeedback({ id: activeReport.id, state: status });
    setTimeout(() => setStampFeedback(null), 2000);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReport || !selectedWorkerId) return;
    onAssignWorker(activeReport.id, selectedWorkerId);
    setSelectedWorkerId('');
  };

  // Checkboxes for zoning checklist simulation
  const [checklist, setChecklist] = useState({
    structural: true,
    fireMarshal: false,
    feePaid: true
  });

  const getRecentApprovedAndRejected = () => {
    // Collect recently updated reports to show in the recent decisions panel
    return reports.filter(r => r.status === 'Resolved' || r.status === 'Under Review').slice(-2);
  };

  return (
    <div className="w-full grid grid-cols-12 gap-8 items-start">
      
      {/* Left: Activity Ledger Column (3/12 width) */}
      <section className="col-span-12 md:col-span-3">
        <div className="paper-sheet paper-stack p-6 border border-[#D1CDC0] min-h-[600px] flex flex-col">
          <div className="border-b-2 border-[#1b1b1c] mb-4 pb-2">
            <h3 className="font-serif text-lg font-bold uppercase tracking-tight text-[#1b1b1c]">Activity Ledger</h3>
            <p className="font-mono text-[10px] text-[#1b1b1c]/60 uppercase">Vol. 2026 / Sec. B</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#D1CDC0]/30 text-[#1b1b1c]/60">
                  <th className="py-2 font-bold uppercase">Time</th>
                  <th className="py-2 font-bold uppercase">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC0]/20">
                {logs.slice().reverse().map((log) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setActiveReportId(log.referenceId)}
                    className="hover:bg-[#315271]/5 cursor-pointer transition-colors"
                  >
                    <td className="py-3 font-bold text-[#315271]">{log.timestamp}</td>
                    <td className="py-3 flex items-center justify-between font-mono">
                      <span>#{log.referenceId}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-auto pt-4 border-t-2 border-dotted border-[#D1CDC0] italic font-mono text-[10px] text-[#1b1b1c]/60 leading-relaxed">
            <p>* SYSTEM NOTE: Click any ledger reference row to pull that physical paper case file on the notice desk center board.</p>
          </div>
          
          <div className="mt-4 flex justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#D1CDC0] flex items-center justify-center opacity-30">
              <FolderHeart className="w-5 h-5 text-[#1b1b1c]" />
            </div>
          </div>
        </div>
      </section>

      {/* Center: Case File Workspace Notice Board (6/12 width) */}
      <section className="col-span-12 md:col-span-6">
        <div className="bg-[#8B735B] p-6 sm:p-8 border-4 border-[#5D4037] shadow-xl min-h-[700px] relative rounded-sm">
          {/* Subtle wooden texture grid dots */}
          <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '8px 8px' }}></div>
          
          {activeReport ? (
            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Main Document Sheet */}
              <div className="sm:col-span-2 paper-sheet p-8 border border-[#D1CDC0] -rotate-1 shadow-md rounded-sm">
                {/* Paper clip style top block */}
                <div className="w-20 h-3 bg-[#73777e] absolute top-[-6px] left-1/2 -translate-x-1/2 rounded-sm shadow-sm pointer-events-none"></div>

                {stampFeedback && (
                  <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                    <div className="ink-stamp stamp-urgent text-2xl font-black bg-[#FFFDF5] border-4 border-dashed animate-bounce p-3">
                      STAMPED: {stampFeedback.state.toUpperCase()}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#315271] mb-1 font-mono">
                      CASE FILE: #{activeReport.id}
                    </p>
                    <h1 className="font-serif text-2xl font-bold leading-tight text-[#1b1b1c] uppercase tracking-tight">
                      {activeReport.type} CASE AUDIT
                    </h1>
                  </div>
                  
                  {/* Stamp status symbol indicators */}
                  <div className="w-24 h-24 bg-[#FFFDF5] border border-[#D1CDC0] flex flex-col items-center justify-center relative overflow-hidden group shadow-inner">
                    <span className="font-mono text-[9px] text-[#1b1b1c]/40 font-bold mb-1">MUNI SEAL</span>
                    <FolderHeart className="w-8 h-8 text-[#315271] opacity-25" />
                    <div className="absolute bottom-1 right-1 text-[8px] font-mono text-[#1b1b1c]/40">CIV-V4</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 font-mono text-xs mb-6">
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-widest text-[#1b1b1c]/50 mb-1">Filed By</label>
                    <div className="typewriter-input py-1 uppercase font-bold text-[#1b1b1c] truncate">{activeReport.filedBy}</div>
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-widest text-[#1b1b1c]/50 mb-1">Assigned Worker</label>
                    <div className="typewriter-input py-1 uppercase font-bold text-[#315271] truncate">
                      {activeReport.assignedWorkerId 
                        ? (workers.find(w => w.id === activeReport.assignedWorkerId)?.name || 'DISPATCHED') 
                        : 'UNASSIGNED'}
                    </div>
                  </div>
                </div>

                {/* Main instruction details */}
                <div className="space-y-4 text-xs font-mono border-l-4 border-[#315271]/30 pl-4 py-2 italic bg-[#315271]/5 mb-6 text-[#1b1b1c]/80 leading-relaxed">
                  <p>"{activeReport.description}"</p>
                  
                  {activeReport.verificationNotes && (
                    <div className="mt-3 pt-3 border-t border-[#D1CDC0]/40 not-italic text-amber-800">
                      <span className="font-bold uppercase text-[9px] block">A.I. VERIFIER NOTES:</span>
                      <span className="font-mono text-xs italic block">"{activeReport.verificationNotes}"</span>
                    </div>
                  )}

                  {activeReport.verificationProof && (
                    <div className="mt-3 pt-3 border-t border-[#D1CDC0]/40 not-italic text-[#2E5A27]">
                      <span className="font-bold uppercase text-[9px] block mb-2">WORKER REPAIR PROOF PHOTO:</span>
                      <div className="w-full max-w-[200px] h-28 border-4 border-white shadow-md overflow-hidden rounded-sm">
                        <img src={activeReport.verificationProof} alt="Completion proof" className="w-full h-full object-cover grayscale brightness-95" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Audit Checklist Form details */}
                <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 border-t border-[#D1CDC0]/40 pt-6">
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        id="audit-1" 
                        checked={checklist.structural}
                        onChange={(e) => setChecklist({...checklist, structural: e.target.checked})}
                        className="w-4 h-4 text-[#315271] border-[#D1CDC0] rounded-sm focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="audit-1" className="font-bold uppercase cursor-pointer text-[#1b1b1c]/80">01. GEOGRAPHIC ALIGNMENT</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        id="audit-2" 
                        checked={checklist.fireMarshal}
                        onChange={(e) => setChecklist({...checklist, fireMarshal: e.target.checked})}
                        className="w-4 h-4 text-[#315271] border-[#D1CDC0] rounded-sm focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="audit-2" className="font-bold uppercase cursor-pointer text-[#1b1b1c]/80">02. REGULATORY SIGN-OFF</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        id="audit-3" 
                        checked={checklist.feePaid}
                        onChange={(e) => setChecklist({...checklist, feePaid: e.target.checked})}
                        className="w-4 h-4 text-[#315271] border-[#D1CDC0] rounded-sm focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="audit-3" className="font-bold uppercase cursor-pointer text-[#1b1b1c]/80">03. BUDGET CODE VERIFIED</label>
                    </div>
                  </div>

                  <div className="text-right font-mono text-[9px] text-[#1b1b1c]/50">
                    <p className="font-bold uppercase tracking-widest mb-1">DATED FOR REVIEW:</p>
                    <p className="text-sm font-bold text-[#1b1b1c]">{new Date(activeReport.createdAt).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    <div className="w-32 h-10 border-2 border-dashed border-[#D1CDC0] mt-2 flex items-center justify-center">
                      <span className="text-[8px] font-bold uppercase tracking-widest">CIVIC STAMP AREA</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Red Tack pinned Urgent Memo */}
              <div className="paper-sheet p-5 border border-[#D1CDC0] rotate-2 shadow-sm text-xs h-fit relative">
                {/* Red pin tack icon head */}
                <div className="w-3.5 h-3.5 bg-red-700 rounded-full absolute -top-1.5 left-1/2 -translate-x-1/2 shadow-md border border-red-900 pointer-events-none z-10"></div>
                <p className="font-mono font-bold border-b border-[#D1CDC0] mb-2 uppercase tracking-tighter text-red-800">
                  CRITICAL REMINDER
                </p>
                <p className="leading-relaxed text-[#1b1b1c]/80 font-mono italic">
                  Ensure to cross-reference coordinates with District Grid maps prior to deploying field teams. Secure all citizen signatures.
                </p>
              </div>

              {/* Photo Evidence card layout */}
              <div className="paper-sheet p-2 border-4 border-white -rotate-2 shadow-lg h-44 group cursor-zoom-in overflow-hidden relative">
                <div 
                  className="w-full h-full grayscale brightness-90 contrast-125 transition-transform duration-500 group-hover:scale-110" 
                  style={{ 
                    backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC7vBAb4LwDtZxQfCPCIq7PlzznNyQkWZlxVlOaGL_RTqCvjIHqqguaIUXqbo--umYto6hY2bFB63oKTqhWVKiTxT2WQ78IawsrM6iuIhDl-4gG3PnEDZ9oUXFhjPmeVrjXrGIkkU5x4lyrY2Ffu3J4pujwbO2PX5J2i9iFV_SIYpOYPiMWXvFDZdeqhl35E506vLUy0Dd0UJ4ZPS1Qy37spsGQ_Jz7UKpytzjLVzDQ8K2O2PaSKOGSSt06FQ2GmAP2zL-4DEuTC2k')", 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center' 
                  }}
                ></div>
                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
              </div>

              {/* GEOGRAPHIC DISPATCH PLOT MAP */}
              <div className="sm:col-span-2 paper-sheet bg-[#dbeafe] border-2 border-[#315271] p-5 shadow-inner rounded-sm relative overflow-hidden -rotate-1">
                {/* Blueprint Grid Overlay */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-20" 
                  style={{ 
                    backgroundImage: 'radial-gradient(#315271 1.5px, transparent 1.5px)', 
                    backgroundSize: '20px 20px' 
                  }}
                ></div>

                <div className="relative z-10 flex justify-between items-center border-b border-[#315271]/30 pb-2 mb-3">
                  <span className="font-serif text-xs font-bold text-[#315271] uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> GEOGRAPHIC DISPATCH PLOT
                  </span>
                  <span className="font-mono text-[9px] text-[#315271] font-bold">
                    GPS PLOT: {activeReport.latitude.toFixed(4)}° N, {activeReport.longitude.toFixed(4)}° W
                  </span>
                </div>

                {/* Interactive/Interactive Styled Map Box */}
                <div className="relative w-full h-36 border border-[#315271]/30 bg-white/40 overflow-hidden rounded-sm">
                  <div 
                    className="absolute inset-0 opacity-20 grayscale contrast-125" 
                    style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/paper-fibers.png')" }}
                  ></div>

                  {/* Blueprint Lines */}
                  <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 500 200">
                    <path d="M0 60 Q 150 40 300 70 T 500 60" fill="none" stroke="#315271" strokeWidth="2.5"></path>
                    <path d="M0 130 Q 200 110 320 140 T 500 120" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                    <path d="M80 0 Q 70 100 90 200" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                    <path d="M220 0 Q 250 80 230 200" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                    <path d="M380 0 Q 360 120 390 200" fill="none" stroke="#315271" strokeWidth="1"></path>
                    <circle cx="230" cy="100" fill="none" r="40" stroke="#315271" strokeDasharray="6 3"></circle>
                  </svg>

                  {/* Plotted GPS Pin Location */}
                  <div 
                    className="absolute z-10 flex flex-col items-center pointer-events-none"
                    style={{ 
                      left: `${((activeReport.longitude + 71.0650) / 0.01) * 100}%`, 
                      top: `${(1 - (activeReport.latitude - 42.3550) / 0.01) * 100}%`,
                      transform: 'translate(-50%, -100%)'
                    }}
                  >
                    <MapPin className="text-red-700 w-9 h-9 drop-shadow-lg fill-red-200 animate-bounce" />
                    <div className="bg-[#F5F2E9] border border-[#D1CDC0] px-1.5 py-0.5 text-[8px] font-bold whitespace-nowrap shadow-sm text-[#1b1b1c] font-mono">
                      REF: #{activeReport.id}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex justify-between text-[9px] font-mono text-[#315271] leading-none">
                  <span>GRID SYSTEM: BOSTON METRO</span>
                  <span className="font-bold">DATUM: WGS-84 PLOTTED BY SYSTEM</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="paper-sheet p-12 text-center border-2 border-dashed border-[#D1CDC0] font-mono text-xs text-[#1b1b1c]/50">
              SELECT A RECORD IN THE SYSTEM TO LAUNCH AUDIT FILES.
            </div>
          )}
        </div>
      </section>

      {/* Right: Stamp & Assignment Panel (3/12 width) */}
      <section className="col-span-12 md:col-span-3 space-y-6">
        
        {/* Stamp Controls block */}
        <div className="paper-sheet p-6 border-2 border-[#D1CDC0] shadow-md">
          <h3 className="font-serif text-base font-bold text-center border-b-2 border-[#D1CDC0] pb-3 mb-6 uppercase tracking-tight text-[#1b1b1c]">
            Approval Panel
          </h3>

          <div className="flex flex-col gap-4 font-mono text-xs">
            {/* Stamp Approved Action */}
            <button 
              onClick={() => handleStampAction('Resolved')}
              className="group relative flex flex-col items-center gap-1 w-full p-3 border-2 border-[#1b1b1c] bg-white hover:bg-[#2E5A27] hover:text-white transition-all active:translate-y-0.5"
            >
              <CheckSquare className="w-5 h-5 text-current" />
              <span className="font-bold tracking-widest uppercase">STAMP APPROVED</span>
            </button>

            {/* Stamp Pending Review */}
            <button 
              onClick={() => handleStampAction('Under Review')}
              className="group relative flex flex-col items-center gap-1 w-full p-3 border-2 border-[#1b1b1c] bg-white hover:bg-amber-800 hover:text-white transition-all active:translate-y-0.5"
            >
              <Hourglass className="w-5 h-5 text-current" />
              <span className="font-bold tracking-widest uppercase">STAMP PENDING</span>
            </button>

            {/* Stamp Rejected Action */}
            <button 
              onClick={() => handleStampAction('Pending')}
              className="group relative flex flex-col items-center gap-1 w-full p-3 border-2 border-[#1b1b1c] bg-white hover:bg-[#B52424] hover:text-white transition-all active:translate-y-0.5"
            >
              <XSquare className="w-5 h-5 text-current" />
              <span className="font-bold tracking-widest uppercase">STAMP REJECTED</span>
            </button>
          </div>

          <div className="mt-8 p-3 border border-dashed border-[#D1CDC0] text-center opacity-60 font-mono text-[9px] text-[#1b1b1c]">
            <p className="font-bold uppercase tracking-wider mb-1">MUNICIPAL INSTRUCTION</p>
            <p className="italic">Stamping writes logs to the ledger automatically.</p>
          </div>
        </div>

        {/* Worker Dispatch assignment sheet */}
        {activeReport && activeReport.status !== 'Resolved' && (
          <div className="paper-sheet p-6 border border-[#D1CDC0] shadow-md">
            <h4 className="font-serif text-sm font-bold border-b border-[#D1CDC0] pb-2 mb-4 uppercase text-[#1b1b1c]">
              Assign Field worker
            </h4>

            <form onSubmit={handleAssignSubmit} className="space-y-4 font-mono text-xs">
              <div className="flex flex-col">
                <label className="text-[10px] text-[#1b1b1c]/50 uppercase mb-1 font-bold">SELECT WORKER</label>
                <select
                  required
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  className="bg-transparent border border-[#D1CDC0] px-2 py-1.5 font-bold cursor-pointer h-9 text-[#1b1b1c] w-full"
                >
                  <option value="">-- SELECT FIELD INVENTOR --</option>
                  {workers.map(w => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.station})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!selectedWorkerId}
                className="w-full text-center bg-[#315271] text-white p-2.5 font-bold uppercase tracking-wider hover:bg-[#315271]/90 disabled:opacity-50"
              >
                DISPATCH TO WORKER
              </button>
            </form>
          </div>
        )}

        {/* Recent Decisions Panel */}
        <div className="paper-sheet paper-stack p-6 border border-[#D1CDC0]">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider border-b border-[#D1CDC0] mb-4 pb-2 text-[#1b1b1c]">
            Recent Decisions
          </p>
          <div className="space-y-6 text-center py-1">
            {getRecentApprovedAndRejected().map((report, idx) => {
              const inkColor = report.status === 'Resolved' ? 'stamp-resolved' : 'stamp-under-review';
              return (
                <div key={report.id} className="relative block w-full">
                  <p className="text-[8px] font-mono text-[#1b1b1c]/60 mb-1">REF #{report.id}</p>
                  <div className={`ink-stamp ${inkColor} text-[10px] uppercase font-bold tracking-widest`}>
                    {report.status === 'Resolved' ? 'Resolved' : 'Reviewing'}
                  </div>
                </div>
              );
            })}

            {getRecentApprovedAndRejected().length === 0 && (
              <div className="font-mono text-[9px] text-[#1b1b1c]/40 italic">
                No recent stamp decisions recorded in this terminal.
              </div>
            )}
          </div>
        </div>

      </section>

    </div>
  );
}
