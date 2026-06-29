import React, { useState, useEffect } from 'react';
import { CaseReport, FieldWorker, ActivityLog, CaseStatus, IssueType, PriorityLevel, AuthenticatedUser, Correction } from './types';
import { INITIAL_REPORTS, INITIAL_WORKERS, INITIAL_LOGS, INITIAL_NOTES } from './data';
import CitizenPortal from './components/CitizenPortal';
import FieldLedger from './components/FieldLedger';
import AdminArchives from './components/AdminArchives';
import Dashboard from './components/Dashboard';
import LoginGateway from './components/LoginGateway';
import AITrainingLab from './components/AITrainingLab';
import WorkflowDemoController from './components/WorkflowDemoController';
import { Landmark, Terminal, FolderHeart, LayoutDashboard, Search, Bell, User, Settings, Info, RefreshCw, LogOut, Brain } from 'lucide-react';
import { verifyRepairImage } from './services/geminiService';
import { 
  getReports, 
  addReport, 
  updateReport, 
  getWorkers, 
  getLogs, 
  addLog, 
  addCorrection,
  resetDatabaseToDefaults 
} from './services/firebase';

export default function App() {
  const [tab, setTab] = useState<string>('dashboard');
  const [reports, setReports] = useState<CaseReport[]>([]);
  const [workers, setWorkers] = useState<FieldWorker[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [resetError, setResetError] = useState<string | null>(null);

  // Load from remote Firestore or set initial mock data
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [fetchedReports, fetchedWorkers, fetchedLogs] = await Promise.all([
          getReports(),
          getWorkers(),
          getLogs()
        ]);
        setReports(fetchedReports);
        setWorkers(fetchedWorkers);
        setLogs(fetchedLogs);
      } catch (err) {
        console.error("Failed to load records from Firestore, using local defaults:", err);
        // Fallback to local storage or defaults if offline or permission issue
        const savedReports = localStorage.getItem('civicos_reports');
        const savedLogs = localStorage.getItem('civicos_logs');
        setReports(savedReports ? JSON.parse(savedReports) : INITIAL_REPORTS);
        setLogs(savedLogs ? JSON.parse(savedLogs) : INITIAL_LOGS);
        setWorkers(INITIAL_WORKERS);
      } finally {
        setIsLoading(false);
      }
    }

    const savedUser = localStorage.getItem('civicos_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    loadData();
  }, []);

  const handleLogin = (user: AuthenticatedUser) => {
    setCurrentUser(user);
    localStorage.setItem('civicos_user', JSON.stringify(user));
    // Set default tab based on logged-in role
    if (user.role === 'citizen') {
      setTab('citizen');
    } else if (user.role === 'worker') {
      setTab('worker');
    } else {
      setTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('civicos_user');
    setTab('dashboard');
  };

  // Helper to get time in HH:MM format
  const getFormattedTime = () => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // 1. Citizen report submission handler
  const handleSubmitReport = async (
    newReportData: Omit<CaseReport, 'id' | 'createdAt' | 'status' | 'lastUpdate'>,
    learningData?: {
      originalAnalysis: any;
      correctedAnalysis: any;
      feedbackGiven: 'yes' | 'no';
      image: string;
    }
  ) => {
    const nextIdNum = Math.floor(Math.random() * 900) + 100;
    const newId = `CIV-REP-${nextIdNum}`;
    
    const newReport: CaseReport = {
      ...newReportData,
      id: newId,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      lastUpdate: 'Just now'
    };

    const newLog: ActivityLog = {
      id: `CIV-LOG-${Date.now()}`,
      timestamp: getFormattedTime(),
      operator: 'Citizen Desk',
      action: 'FILED COMPLAINT',
      details: `New ${newReportData.type} report logged under #${newId} at ${newReportData.location}`,
      referenceId: newId
    };

    // Optimistically update local state first
    const updatedReports = [newReport, ...reports];
    const updatedLogs = [newLog, ...logs];
    setReports(updatedReports);
    setLogs(updatedLogs);
    localStorage.setItem('civicos_reports', JSON.stringify(updatedReports));
    localStorage.setItem('civicos_logs', JSON.stringify(updatedLogs));

    try {
      // Write to Firestore database
      const promises: Promise<any>[] = [
        addReport(newReport),
        addLog(newLog)
      ];

      // If user provided AI corrections, save them to help the AI learn
      if (learningData && learningData.image) {
        const correctionId = `CIV-CORR-${Date.now()}`;
        const mimeTypeMatch = learningData.image.match(/^data:(image\/\w+);base64,/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';
        
        const correction: Correction = {
          id: correctionId,
          image: learningData.image,
          mimeType,
          originalAnalysis: learningData.originalAnalysis,
          correctedAnalysis: learningData.correctedAnalysis,
          feedbackGiven: learningData.feedbackGiven,
          timestamp: new Date().toISOString()
        };
        promises.push(addCorrection(correction));
        console.log("AI Learning Correction recorded successfully:", correctionId);
      }

      await Promise.all(promises);
    } catch (err) {
      console.error("Failed to save report to Firestore:", err);
    }
  };

  // 2. Admin worker assignment handler
  const handleAssignWorker = async (reportId: string, workerId: string) => {
    const worker = workers.find(w => w.id === workerId);
    if (!worker) return;

    let updatedReport: CaseReport | null = null;
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        updatedReport = {
          ...r,
          assignedWorkerId: workerId,
          status: 'Assigned' as CaseStatus,
          lastUpdate: 'Just now'
        };
        return updatedReport;
      }
      return r;
    });

    const newLog: ActivityLog = {
      id: `CIV-LOG-${Date.now()}`,
      timestamp: getFormattedTime(),
      operator: 'Admin Archives',
      action: 'ASSIGNED WORKER',
      details: `Complaint #${reportId} dispatched to ${worker.name}`,
      referenceId: reportId
    };

    const updatedLogs = [newLog, ...logs];
    
    // Optimistically update local state
    setReports(updatedReports);
    setLogs(updatedLogs);
    localStorage.setItem('civicos_reports', JSON.stringify(updatedReports));
    localStorage.setItem('civicos_logs', JSON.stringify(updatedLogs));

    try {
      if (updatedReport) {
        await Promise.all([
          updateReport(reportId, { assignedWorkerId: workerId, status: 'Assigned', lastUpdate: 'Just now' }),
          addLog(newLog)
        ]);
      }
    } catch (err) {
      console.error("Failed to update worker assignment in Firestore:", err);
    }
  };

  // 3. Worker task status update handler (Progress / complete)
  const handleUpdateReportStatus = async (reportId: string, status: CaseStatus, proofImage?: string, notes?: string) => {
    let finalStatus: CaseStatus = status;
    let finalNotes = notes || '';

    const targetReport = reports.find(r => r.id === reportId);

    if (proofImage && targetReport) {
      try {
        const mimeTypeMatch = proofImage.match(/^data:(image\/\w+);base64,/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';
        
        // Automated Gemini Verification matching the user instruction
        const result = await verifyRepairImage(proofImage, mimeType, targetReport.description);
        
        if (result.isCompleted) {
          finalStatus = 'Resolved'; // Auto-resolve if AI confirms resolution matches initial report
          finalNotes = `[AI AUTO-VERIFIED RESOLUTION]: ${result.notes}`;
        } else {
          finalStatus = 'Under Review'; // Flag for Admin review if AI detects the issue remains or needs human inspection
          finalNotes = `[AI FLAG FOR REVIEW - ISSUE PERSISTS/INCOMPLETE]: ${result.notes}`;
        }
      } catch (err: any) {
        console.error("Automated Gemini verification failed, falling back to original submission:", err);
        // Fallback to the passed parameters if Gemini is unavailable or errors
        finalStatus = status;
        finalNotes = notes || '';
      }
    }

    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          status: finalStatus,
          verificationProof: proofImage || r.verificationProof,
          verificationNotes: finalNotes || r.verificationNotes,
          lastUpdate: 'Just now'
        };
      }
      return r;
    });

    let actionLabel = 'STATUS UPDATE';
    let detailsLabel = `Complaint #${reportId} marked as ${finalStatus}`;
    
    if (finalStatus === 'Resolved') {
      actionLabel = 'RECORD RESOLVED';
      detailsLabel = `Worker verified and closed complaint #${reportId}. AI confirmed successful resolution.`;
    } else if (finalStatus === 'Under Review') {
      actionLabel = 'SUBMITTED REVIEW';
      detailsLabel = `Worker submitted repair proof for #${reportId}. AI flagged for Admin review due to incomplete resolution.`;
    }

    const newLog: ActivityLog = {
      id: `CIV-LOG-${Date.now()}`,
      timestamp: getFormattedTime(),
      operator: 'Field Ledger',
      action: actionLabel,
      details: detailsLabel,
      referenceId: reportId
    };

    const updatedLogs = [newLog, ...logs];
    
    // Optimistically update local state
    setReports(updatedReports);
    setLogs(updatedLogs);
    localStorage.setItem('civicos_reports', JSON.stringify(updatedReports));
    localStorage.setItem('civicos_logs', JSON.stringify(updatedLogs));

    try {
      await Promise.all([
        updateReport(reportId, {
          status: finalStatus,
          verificationProof: proofImage || undefined,
          verificationNotes: finalNotes || undefined,
          lastUpdate: 'Just now'
        }),
        addLog(newLog)
      ]);
    } catch (err) {
      console.error("Failed to update report status in Firestore:", err);
    }
  };

  // 4. Admin status and priority stamp updates
  const handleUpdateStatusAndPriority = async (reportId: string, status: CaseStatus, priority?: CaseReport['priority']) => {
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          status,
          priority: priority || r.priority,
          lastUpdate: 'Just now'
        };
      }
      return r;
    });

    const newLog: ActivityLog = {
      id: `CIV-LOG-${Date.now()}`,
      timestamp: getFormattedTime(),
      operator: 'Admin Archives',
      action: 'STAMP ADMIN ACTION',
      details: `Case File #${reportId} stamped ${status.toUpperCase()}`,
      referenceId: reportId
    };

    const updatedLogs = [newLog, ...logs];
    
    // Optimistically update local state
    setReports(updatedReports);
    setLogs(updatedLogs);
    localStorage.setItem('civicos_reports', JSON.stringify(updatedReports));
    localStorage.setItem('civicos_logs', JSON.stringify(updatedLogs));

    try {
      await Promise.all([
        updateReport(reportId, {
          status,
          priority: priority || undefined,
          lastUpdate: 'Just now'
        }),
        addLog(newLog)
      ]);
    } catch (err) {
      console.error("Failed to update status and priority in Firestore:", err);
    }
  };

  // Reset the database state to original mock data
  const handleResetDatabase = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 5000); // Auto-expire confirm state in 5 seconds
      return;
    }

    setConfirmReset(false);
    setIsLoading(true);
    setResetError(null);
    try {
      const resetData = await resetDatabaseToDefaults();
      setReports(resetData.reports);
      setLogs(resetData.logs);
      setWorkers(resetData.workers);
      localStorage.removeItem('civicos_reports');
      localStorage.removeItem('civicos_logs');
      setTab('dashboard');
    } catch (err) {
      console.error("Failed to reset Firestore database:", err);
      setResetError("Could not reset remote database. Please verify connection.");
      setTimeout(() => setResetError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#E6E2D3] text-[#1b1b1c] flex flex-col items-center justify-center p-4">
        <div className="paper-sheet p-8 border border-[#D1CDC0] bg-[#FFFDF5] text-center max-w-sm shadow-md relative">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#315271]"></div>
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#315271] border-t-transparent mx-auto mb-4"></div>
          <h3 className="font-serif text-lg font-bold uppercase tracking-tight mb-1">MUNICIPAL PIPELINE ACTIVE</h3>
          <p className="font-mono text-[9px] uppercase tracking-wider text-[#1b1b1c]/60">
            CONNECTING TO CLOUD ARCHIVES • SECURING TRANSMISSION...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginGateway workers={workers} onLogin={handleLogin} />;
  }

  // Define allowed tabs based on role
  const isCitizen = currentUser.role === 'citizen';
  const isWorker = currentUser.role === 'worker';
  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen text-[#1b1b1c] font-sans antialiased bg-[#E6E2D3] relative selection:bg-[#315271]/20">
      
      {/* Left Sidebar Navigation */}
      <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-[#F5F2E9] border-r border-[#D1CDC0] shadow-[2px_0_0_0_rgba(21,27,31,0.05)] w-64">
        <div className="mb-8 p-3 border-b border-[#D1CDC0]">
          <h1 className="font-serif text-xl font-bold text-[#1b1b1c] uppercase tracking-tight">CIVICOS</h1>
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#1b1b1c]/60 mt-1">MUNICIPAL OPERATING SYSTEM</p>
        </div>

        <nav className="space-y-4 flex-grow">
          {/* Dashboard Tab */}
          <button
            onClick={() => setTab('dashboard')}
            className={`w-full flex items-center gap-3 p-3 transition-all cursor-pointer font-bold font-mono text-xs uppercase ${
              tab === 'dashboard'
                ? 'bg-[#315271] text-white -rotate-1 shadow-sm'
                : 'text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>District Dashboard</span>
          </button>

          {/* Citizen Portal Tab - Only for Citizens and Admin */}
          {(isCitizen || isAdmin) && (
            <button
              onClick={() => setTab('citizen')}
              className={`w-full flex items-center gap-3 p-3 transition-all cursor-pointer font-bold font-mono text-xs uppercase ${
                tab === 'citizen'
                  ? 'bg-[#315271] text-white -rotate-1 shadow-sm'
                  : 'text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <Landmark className="w-4 h-4" />
              <span>Citizen Portal</span>
            </button>
          )}

          {/* Worker Field Ledger Tab - Only for Workers and Admin */}
          {(isWorker || isAdmin) && (
            <button
              onClick={() => setTab('worker')}
              className={`w-full flex items-center gap-3 p-3 transition-all cursor-pointer font-bold font-mono text-xs uppercase ${
                tab === 'worker'
                  ? 'bg-[#315271] text-white -rotate-1 shadow-sm'
                  : 'text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Field Ledger</span>
            </button>
          )}

          {/* Admin Archives Tab - Only for Admins */}
          {isAdmin && (
            <button
              onClick={() => setTab('admin')}
              className={`w-full flex items-center gap-3 p-3 transition-all cursor-pointer font-bold font-mono text-xs uppercase ${
                tab === 'admin'
                  ? 'bg-[#315271] text-white -rotate-1 shadow-sm'
                  : 'text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <FolderHeart className="w-4 h-4" />
              <span>Admin Archives</span>
            </button>
          )}

          {/* AI Training Lab Tab - Accessible to all to teach/tune AI logic */}
          <button
            onClick={() => setTab('training')}
            className={`w-full flex items-center gap-3 p-3 transition-all cursor-pointer font-bold font-mono text-xs uppercase ${
              tab === 'training'
                ? 'bg-[#315271] text-white -rotate-1 shadow-sm'
                : 'text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
            }`}
          >
            <Brain className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>AI Training Lab</span>
          </button>
        </nav>

        {/* Reset Database & System Seal Bottom section */}
        <div className="mt-auto pt-6 border-t border-[#D1CDC0] space-y-4">
          {isAdmin && (
            <div className="space-y-1">
              <button
                onClick={handleResetDatabase}
                className={`w-full flex items-center justify-center gap-2 border py-2 px-3 text-[10px] font-bold font-mono uppercase transition-colors cursor-pointer ${
                  confirmReset 
                    ? 'bg-red-800 text-white border-red-800 hover:bg-red-900' 
                    : 'bg-[#F5F2E9] border-[#D1CDC0] hover:bg-[#1b1b1c]/5 hover:text-red-800'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${confirmReset ? 'animate-spin' : ''}`} />
                {confirmReset ? 'Confirm Reset?' : 'Reset Mock Records'}
              </button>
              {resetError && (
                <p className="font-mono text-[8px] text-red-800 text-center uppercase tracking-tighter italic">
                  {resetError}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 bg-white/30 p-2 border border-[#D1CDC0]/60 rounded-sm">
            <div className="w-10 h-10 border-2 border-[#315271] overflow-hidden flex items-center justify-center bg-white shadow-inner">
              <Landmark className="w-6 h-6 text-[#315271]" />
            </div>
            <div className="text-[10px] font-mono">
              <p className="font-bold">UNIT #402</p>
              <p className="opacity-60">STATION: 09</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Top Header Navbar */}
      <header className="fixed top-0 right-0 left-64 bg-[#F5F2E9] flex justify-between items-center px-8 py-3.5 border-b-2 border-[#D1CDC0] z-30 shadow-sm">
        <div className="font-serif text-2xl font-black text-[#315271] tracking-tight">
          CIVICOS <span className="font-mono text-xs font-bold text-[#1b1b1c]/40 ml-1">MUNICIPAL WORKFLOW ARCHIVES</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex gap-4 text-[#1b1b1c]/70">
            <button className="p-1 hover:bg-[#1b1b1c]/5 rounded-sm transition-colors cursor-pointer" title="Search">
              <Search className="w-5 h-5" />
            </button>
            <button className="p-1 hover:bg-[#1b1b1c]/5 rounded-sm transition-colors cursor-pointer relative" title="Notifications">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-700 rounded-full"></span>
            </button>
            <button className="p-1 hover:bg-[#1b1b1c]/5 rounded-sm transition-colors cursor-pointer" title="Settings">
              <Settings className="w-5 h-5" />
            </button>
          </div>

          <div className="h-6 w-px bg-[#D1CDC0]"></div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#315271] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {currentUser.username[0].toUpperCase()}
              </div>
              <div className="text-left font-mono text-[10px] leading-tight">
                <p className="font-bold text-[#1b1b1c]">{currentUser.name.toUpperCase()}</p>
                <p className="opacity-60 uppercase text-[8px] tracking-wider text-[#315271] font-bold">
                  {currentUser.role}
                </p>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-1 bg-red-800/10 hover:bg-red-800/20 text-red-800 font-mono text-[9px] font-bold uppercase py-1 px-2 border border-red-800/30 rounded-sm cursor-pointer transition-colors"
              title="Log Out of Session"
            >
              <LogOut className="w-3 h-3" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
        <div className="max-w-[1200px] mx-auto">
          {tab === 'dashboard' && (
            <Dashboard 
              reports={reports} 
              workers={workers} 
              onSetTab={setTab} 
            />
          )}

          {tab === 'citizen' && (isCitizen || isAdmin) && (
            <CitizenPortal 
              reports={reports} 
              onSubmitReport={handleSubmitReport} 
            />
          )}

          {tab === 'worker' && (isWorker || isAdmin) && (
            <FieldLedger 
              reports={reports} 
              workers={workers} 
              onUpdateReportStatus={handleUpdateReportStatus} 
              activeWorkerId={currentUser.workerId}
            />
          )}

          {tab === 'admin' && isAdmin && (
            <AdminArchives 
              reports={reports} 
              workers={workers} 
              logs={logs} 
              onAssignWorker={handleAssignWorker} 
              onUpdateStatusAndPriority={handleUpdateStatusAndPriority} 
            />
          )}

          {tab === 'training' && (
            <AITrainingLab />
          )}
        </div>
      </main>
      
      {/* Interactive Hackathon Guided Controller */}
      <WorkflowDemoController
        reports={reports}
        workers={workers}
        setTab={setTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        onSubmitReport={handleSubmitReport}
        onAssignWorker={handleAssignWorker}
        onUpdateReportStatus={handleUpdateReportStatus}
      />

      {/* Atmospheric paper grain texture overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.035] mix-blend-overlay z-[100]">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

    </div>
  );
}
