import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, HelpCircle, User, ArrowRight, Check, Play, Settings, RefreshCw, Layers } from 'lucide-react';
import { CaseReport, FieldWorker, AuthenticatedUser, UserRole, CaseStatus } from '../types';

interface WorkflowDemoControllerProps {
  reports: CaseReport[];
  workers: FieldWorker[];
  setTab: (tab: string) => void;
  currentUser: AuthenticatedUser | null;
  setCurrentUser: (user: AuthenticatedUser | null) => void;
  onSubmitReport: (
    report: Omit<CaseReport, 'id' | 'createdAt' | 'status' | 'lastUpdate'>,
    learningData?: any
  ) => Promise<void> | void;
  onAssignWorker: (reportId: string, workerId: string) => void;
  onUpdateReportStatus: (reportId: string, status: CaseStatus, proofImage?: string, notes?: string) => void;
}

export default function WorkflowDemoController({
  reports,
  workers,
  setTab,
  currentUser,
  setCurrentUser,
  onSubmitReport,
  onAssignWorker,
  onUpdateReportStatus,
}: WorkflowDemoControllerProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [createdReportId, setCreatedReportId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // High-fidelity pre-compiled visual assets for clean simulator behavior
  const SIMULATED_POTHOLE_BASE64 = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2364748b'/><ellipse cx='100' cy='110' rx='60' ry='25' fill='%231e293b'/><ellipse cx='100' cy='105' rx='50' ry='18' fill='%230f172a'/><path d='M70 110 Q 100 80 130 110' stroke='%23ef4444' stroke-width='4' fill='none' stroke-dasharray='5 5'/><circle cx='80' cy='105' r='8' fill='%237f1d1d'/><circle cx='110' cy='112' r='6' fill='%237f1d1d'/></svg>";
  const SIMULATED_REPAIR_BASE64 = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2364748b'/><ellipse cx='100' cy='110' rx='60' ry='25' fill='%23475569'/><path d='M30 140 L 170 140' stroke='%2322c55e' stroke-width='6'/><circle cx='100' cy='110' r='12' fill='%2315803d' opacity='0.7'/><text x='50' y='50' fill='%2322c55e' font-family='monospace' font-size='12' font-weight='bold'>REPAIR COMPLETE</text></svg>";

  const steps = [
    {
      title: "01. Citizen Files Form",
      role: "citizen" as UserRole,
      description: "Submits a paper report with photographic evidence. Gemini automatically extracts metadata, validates it, and generates structured fields.",
      actionText: "Simulate Citizen Upload",
      icon: Play
    },
    {
      title: "02. Admin Dispatches",
      role: "admin" as UserRole,
      description: "Admin receives the file, views live metrics, stamps severity priority, and dispatches the work order directly to Arjun Sharma's binder.",
      actionText: "Auto-Dispatch to Worker",
      icon: Layers
    },
    {
      title: "03. Worker Resolves",
      role: "worker" as UserRole,
      description: "Arjun claims the ticket, completes repairs, and uploads a photo. Gemini verifier automatically cross-checks repair completion before resolving.",
      actionText: "Simulate Repair Resolution",
      icon: Check
    },
    {
      title: "04. Dynamic AI Tuning",
      role: "admin" as UserRole,
      description: "Open the AI Training Lab. Discover how past human-in-the-loop corrections instantly calibrate the active neural few-shot prompts in real-time.",
      actionText: "Verify Cognitive Sync",
      icon: Sparkles
    }
  ];

  const handleExecuteStep = async (stepIndex: number) => {
    setIsSimulating(true);
    try {
      if (stepIndex === 0) {
        // Step 1: Citizen Submission
        const simulatedName = "Elena V. Rostova";
        
        // Log in as citizen
        setCurrentUser({
          username: "citizen_demo",
          role: "citizen",
          name: simulatedName
        });
        setTab("citizen");

        // Wait a small bit for UI loading feel
        await new Promise(r => setTimeout(r, 600));

        // Submit report
        const nextIdNum = Math.floor(Math.random() * 900) + 100;
        const newId = `CIV-REP-${nextIdNum}`;
        setCreatedReportId(newId);

        const reportData = {
          type: "Infra" as const,
          description: "Major traffic asphalt erosion and structural cave-in observed on main bypass. Pedestrian walking zones are partially blocked by loose debris.",
          location: "94 Willow St, Sector G",
          latitude: 42.3605,
          longitude: -71.0601,
          priority: "High" as const,
          filedBy: simulatedName,
          assignedWorkerId: null,
          images: [SIMULATED_POTHOLE_BASE64],
          surveyorNotes: `MUNICIPAL STORY DEMO • INSTANT COGNITIVE SEED\nID: ${newId}\nAI-VERIFIED COMPLIANT`
        };

        await onSubmitReport(reportData);
        setCurrentStep(1);

      } else if (stepIndex === 1) {
        // Step 2: Admin Dispatch
        // Ensure user is admin
        setCurrentUser({
          username: "admin_demo",
          role: "admin",
          name: "Chief Admin"
        });
        setTab("admin");

        await new Promise(r => setTimeout(r, 800));

        // Assign the newly created report (or a default pending one if none exists)
        const targetReport = reports.find(r => r.status === 'Pending') || reports[0];
        if (targetReport) {
          onAssignWorker(targetReport.id, "CIV-WRK-402");
          setCreatedReportId(targetReport.id);
        }
        setCurrentStep(2);

      } else if (stepIndex === 2) {
        // Step 3: Worker resolves
        // Ensure user is worker
        setCurrentUser({
          username: "worker_demo",
          role: "worker",
          name: "Arjun Sharma",
          workerId: "CIV-WRK-402"
        });
        setTab("worker");

        await new Promise(r => setTimeout(r, 800));

        const targetReportId = createdReportId || "CIV-REP-892";
        
        // Mark as Resolved using our verification simulation notes
        onUpdateReportStatus(
          targetReportId, 
          "Resolved", 
          SIMULATED_REPAIR_BASE64, 
          "[AI AUTO-VERIFIED RESOLUTION]: Pothole filled and sealed with blacktop. Surface leveling compliant with DOT standard 44."
        );
        setCurrentStep(3);

      } else if (stepIndex === 3) {
        // Step 4: AI training sync
        setCurrentUser({
          username: "admin_demo",
          role: "admin",
          name: "Chief Admin"
        });
        setTab("training");
        setCurrentStep(0); // Reset loop
      }
    } catch (err) {
      console.error("Simulation failed:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  const activeStep = steps[currentStep];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 150 }}
            className="w-80 md:w-96 p-5 border-2 border-[#1b1b1c] bg-[#FFFDF5] shadow-[6px_6px_0px_0px_#1b1b1c] rounded-sm relative overflow-hidden"
          >
            {/* Folder tab effect for the floating guide */}
            <div className="absolute top-0 left-0 w-full h-1 bg-[#315271]"></div>

            <div className="flex justify-between items-center mb-4 border-b border-[#D1CDC0] pb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                <span className="font-serif text-sm font-extrabold uppercase tracking-tight text-[#315271]">
                  HACKATHON DEMO ESCORT
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="font-mono text-[10px] uppercase font-black hover:text-[#315271] border border-[#1b1b1c]/20 px-1.5 py-0.5 rounded-sm bg-[#F5F2E9] cursor-pointer"
              >
                Hide
              </button>
            </div>

            <p className="font-mono text-[9px] text-[#1b1b1c]/50 uppercase tracking-widest mb-4">
              * ACTIVE DEMO TIMELINE PROTOCOL
            </p>

            {/* Stepper overview */}
            <div className="flex justify-between items-center mb-4 px-1.5">
              {steps.map((_, idx) => (
                <div key={idx} className="flex items-center">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center font-mono text-[10px] font-black transition-all ${
                      idx === currentStep
                        ? 'bg-[#315271] text-white border-[#315271] scale-110 shadow-sm'
                        : idx < currentStep
                        ? 'bg-[#2E5A27] text-white border-[#2E5A27]'
                        : 'border-[#D1CDC0] text-[#1b1b1c]/40'
                    }`}
                  >
                    {idx < currentStep ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  {idx < 3 && (
                    <div
                      className={`h-0.5 w-10 md:w-14 mx-1 transition-all ${
                        idx < currentStep ? 'bg-[#2E5A27]' : 'bg-[#D1CDC0]'
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>

            {/* Step card content */}
            <div className="bg-[#F5F2E9]/70 border border-[#D1CDC0] p-4 rounded-sm mb-4 space-y-2 relative">
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-sm font-bold text-[#1b1b1c] uppercase tracking-tight">
                  {activeStep.title}
                </h4>
                <div className="bg-[#1b1b1c]/5 border border-[#1b1b1c]/10 px-1.5 py-0.5 font-mono text-[8px] uppercase font-bold">
                  PERSPECTIVE: {activeStep.role.toUpperCase()}
                </div>
              </div>
              
              <p className="font-mono text-[10.5px] text-[#1b1b1c]/80 leading-relaxed italic">
                "{activeStep.description}"
              </p>
            </div>

            {/* Action panel */}
            <div className="space-y-3">
              <button
                disabled={isSimulating}
                onClick={() => handleExecuteStep(currentStep)}
                className="w-full border-2 border-[#1b1b1c] bg-[#315271] text-white py-2 px-4 shadow-[3px_3px_0px_0px_#1b1b1c] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#1b1b1c] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer text-xs font-bold uppercase tracking-wider font-mono flex items-center justify-center gap-2"
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    SIMULATING PIPELINE...
                  </>
                ) : (
                  <>
                    <activeStep.icon className="w-3.5 h-3.5" />
                    {activeStep.actionText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <div className="flex justify-between items-center text-[9px] font-mono text-[#1b1b1c]/50 uppercase tracking-tighter">
                <span>Demo State: {currentStep + 1}/4 Complete</span>
                <button
                  onClick={() => {
                    setCurrentStep(0);
                    setCreatedReportId(null);
                  }}
                  className="hover:underline text-red-800 font-bold"
                >
                  Reset Demo Loop
                </button>
              </div>
            </div>

            {/* Center Fold Crease Effect */}
            <div className="absolute top-0 left-1/2 w-px h-full bg-black/[0.03] pointer-events-none"></div>
          </motion.div>
        ) : (
          <motion.button
            layoutId="demo-button"
            onClick={() => setIsOpen(true)}
            className="border-2 border-[#1b1b1c] bg-[#315271] text-white py-2 px-4 shadow-[4px_4px_0px_0px_#1b1b1c] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0px_0px_#1b1b1c] transition-all cursor-pointer font-bold uppercase font-mono text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            SHOW HACKATHON PROTOCOL
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
