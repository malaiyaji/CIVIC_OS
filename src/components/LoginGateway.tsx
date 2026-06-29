import React, { useState } from 'react';
import { UserRole, AuthenticatedUser, FieldWorker } from '../types';
import { ShieldAlert, Landmark, Terminal, FolderHeart, Sparkles, Check, HelpCircle, KeyRound, User, ChevronRight } from 'lucide-react';

interface LoginGatewayProps {
  workers: FieldWorker[];
  onLogin: (user: AuthenticatedUser) => void;
}

export default function LoginGateway({ workers, onLogin }: LoginGatewayProps) {
  const [activeRole, setActiveRole] = useState<UserRole>('citizen');
  
  // Form states
  const [citizenUsername, setCitizenUsername] = useState('');
  const [citizenName, setCitizenName] = useState('');
  
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [workerPasscode, setWorkerPasscode] = useState('');
  
  const [adminUsername, setAdminUsername] = useState('operator_71b');
  const [adminPasscode, setAdminPasscode] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
    }, 500);
  };

  // Set default worker if workers array changes or on mount
  React.useEffect(() => {
    if (workers && workers.length > 0 && !selectedWorkerId) {
      setSelectedWorkerId(workers[0].id);
    }
  }, [workers]);

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    
    if (!citizenUsername.trim() || !citizenName.trim()) {
      setErrorMessage('Invalid Credentials: ALL REGISTRATION FIELDS MUST BE FILLED.');
      triggerShake();
      return;
    }

    const usernameClean = citizenUsername.trim().toLowerCase().replace(/\s+/g, '_');
    const user: AuthenticatedUser = {
      username: usernameClean,
      role: 'citizen',
      name: citizenName.trim()
    };
    onLogin(user);
  };

  const handleWorkerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const worker = workers.find(w => w.id === selectedWorkerId);
    if (!worker) {
      setErrorMessage('Invalid Credentials: INVALID WORKER PROFILE SELECTED.');
      triggerShake();
      return;
    }

    if (!workerPasscode.trim()) {
      setErrorMessage('Invalid Credentials: WORKER BADGE CODE IS REQUIRED.');
      triggerShake();
      return;
    }

    // Accept worker badge number or 1234
    const badgeDigits = worker.id.split('-').pop() || '';
    if (workerPasscode.trim() !== badgeDigits && workerPasscode.trim() !== '1234') {
      setErrorMessage(`Invalid Credentials: PASSCODE MUST MATCH BADGE DIGITS (E.G. "${badgeDigits}" OR "1234").`);
      triggerShake();
      return;
    }

    const user: AuthenticatedUser = {
      username: worker.id.toLowerCase().replace(/-/g, '_'),
      role: 'worker',
      name: worker.name,
      workerId: worker.id
    };
    onLogin(user);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!adminPasscode.trim()) {
      setErrorMessage('Invalid Credentials: ADMIN ACCESS CODE REQUIRED.');
      triggerShake();
      return;
    }

    if (adminPasscode.trim() !== '71B' && adminPasscode.trim() !== '1234') {
      setErrorMessage('Invalid Credentials: INVALID ADMINISTRATIVE ACCESS DECREE. USE "71B" OR "1234".');
      triggerShake();
      return;
    }

    const user: AuthenticatedUser = {
      username: adminUsername.trim().toLowerCase(),
      role: 'admin',
      name: 'Rajesh Kumar (Operator 71-B)'
    };
    onLogin(user);
  };

  // 6 Pre-configured Indian demo accounts requested by user
  const demoAccounts = [
    {
      role: 'citizen' as UserRole,
      name: 'Aarav Mehta',
      username: 'aarav_mehta',
      badge: 'Citizen / Customer 1',
      pass: '1234'
    },
    {
      role: 'citizen' as UserRole,
      name: 'Ananya Iyer',
      username: 'ananya_iyer',
      badge: 'Citizen / Customer 2',
      pass: '1234'
    },
    {
      role: 'citizen' as UserRole,
      name: 'Deepak Singh',
      username: 'deepak_singh',
      badge: 'Citizen / Customer 3',
      pass: '1234'
    },
    {
      role: 'worker' as UserRole,
      name: 'Arjun Sharma',
      username: 'civ_wrk_402',
      workerId: 'CIV-WRK-402',
      badge: 'Field Worker (Insp. 402)',
      pass: '1234'
    },
    {
      role: 'worker' as UserRole,
      name: 'Priya Patel',
      username: 'civ_wrk_105',
      workerId: 'CIV-WRK-105',
      badge: 'Field Worker (Oper. 105)',
      pass: '1234'
    },
    {
      role: 'admin' as UserRole,
      name: 'Rajesh Kumar',
      username: 'operator_71b',
      badge: 'Municipal Admin (71-B)',
      pass: '1234'
    }
  ];

  const triggerDemoLogin = (account: typeof demoAccounts[0]) => {
    setErrorMessage(null);
    onLogin({
      username: account.username,
      role: account.role,
      name: account.role === 'admin' ? 'Rajesh Kumar (Operator 71-B)' : account.name,
      workerId: account.workerId
    });
  };

  return (
    <div className="min-h-screen text-[#1b1b1c] flex items-center justify-center p-4 relative bg-[#E6E2D3] selection:bg-[#315271]/20">
      
      <div className="w-full max-w-[550px] relative">
        {/* Decorative elements simulating paper clips or files */}
        <div className="paper-clip absolute -top-4 left-10 z-20"></div>
        <div className="absolute top-2 left-2 w-full h-full bg-[#1b1b1c]/10 rounded-sm transform translate-x-2 translate-y-2 pointer-events-none"></div>

        {/* Core Gateway Folder Sheet */}
        <div className={`paper-sheet p-8 md:p-10 border border-[#D1CDC0] bg-[#FFFDF5] relative z-10 shadow-lg ${isShaking ? 'animate-shake' : ''}`}>
          <div className="absolute top-0 left-0 w-full h-2 bg-red-800/80"></div>
          
          {/* Header */}
          <header className="mb-8 text-center border-b-2 border-[#1b1b1c]/20 pb-6">
            <div className="inline-flex items-center gap-2 mb-2 bg-[#315271] text-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest rounded-sm">
              <KeyRound className="w-3.5 h-3.5" /> SECURE GATEWAY
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#1b1b1c] tracking-tight">CIVICOS PORTAL</h1>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#1b1b1c]/60 mt-1">
              MUNICIPAL OPERATING SYSTEM • AUTHE-SYS-09
            </p>
          </header>

          {/* Role selector tabs */}
          <div className="grid grid-cols-3 gap-2 mb-8">
            <button
              onClick={() => {
                setActiveRole('citizen');
                setErrorMessage(null);
              }}
              className={`py-3 px-1.5 text-center font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeRole === 'citizen'
                  ? 'bg-[#315271] text-white border-[#315271] shadow-sm -rotate-1'
                  : 'bg-transparent border-[#D1CDC0] text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <Landmark className="w-4 h-4 mx-auto mb-1" />
              Citizen
            </button>
            <button
              onClick={() => {
                setActiveRole('worker');
                setErrorMessage(null);
              }}
              className={`py-3 px-1.5 text-center font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeRole === 'worker'
                  ? 'bg-[#315271] text-white border-[#315271] shadow-sm -rotate-1'
                  : 'bg-transparent border-[#D1CDC0] text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <Terminal className="w-4 h-4 mx-auto mb-1" />
              Field Worker
            </button>
            <button
              onClick={() => {
                setActiveRole('admin');
                setErrorMessage(null);
              }}
              className={`py-3 px-1.5 text-center font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeRole === 'admin'
                  ? 'bg-[#315271] text-white border-[#315271] shadow-sm -rotate-1'
                  : 'bg-transparent border-[#D1CDC0] text-[#1b1b1c]/70 hover:bg-[#1b1b1c]/5 hover:rotate-1'
              }`}
            >
              <FolderHeart className="w-4 h-4 mx-auto mb-1" />
              Admin
            </button>
          </div>

          {/* Error message placard */}
          {errorMessage && (
            <div className="mb-6 p-4 bg-[#FFFDF5] border border-red-800/40 text-red-800 font-mono text-xs flex items-start gap-2 animate-pulse">
              <ShieldAlert className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold block uppercase mb-1">MUNICIPAL EXCLUSION NOTIFICATION</span>
                <p className="italic">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Citizen Form */}
          {activeRole === 'citizen' && (
            <form onSubmit={handleCitizenSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    SIGNATURE FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Jane Doe"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1.5 h-10 text-[#1b1b1c]"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    CITIZEN USERNAME ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. jane_doe"
                    value={citizenUsername}
                    onChange={(e) => setCitizenUsername(e.target.value)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1.5 h-10 text-[#1b1b1c]"
                  />
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-4">
                <button
                  type="submit"
                  className="w-full ink-stamp stamp-resolved text-sm py-2.5 bg-[#F5F2E9] shadow-sm hover:scale-[1.01] transition-transform !rotate-0 font-bold hover:bg-white text-[#2E5A27] border-[#2E5A27] cursor-pointer text-center flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" /> COMPUTE MUNICIPAL CREDENTIAL
                </button>
              </div>
            </form>
          )}

          {/* Worker Form */}
          {activeRole === 'worker' && (
            <form onSubmit={handleWorkerSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    WORKER ASSIGNMENT BINDER
                  </label>
                  <select
                    value={selectedWorkerId}
                    onChange={(e) => {
                      setSelectedWorkerId(e.target.value);
                      setErrorMessage(null);
                    }}
                    className="bg-transparent border border-[#D1CDC0] p-2 font-mono text-xs font-bold cursor-pointer h-10 text-[#315271] focus:ring-0"
                  >
                    {workers.map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.id})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    WORKER PIN / BADGE DIGITS
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Badge ID digits (e.g. 402, 105 or 1234)"
                    value={workerPasscode}
                    onChange={(e) => setWorkerPasscode(e.target.value)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1.5 h-10 text-[#1b1b1c]"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full ink-stamp stamp-pending text-sm py-2.5 bg-[#F5F2E9] shadow-sm hover:scale-[1.01] transition-transform !rotate-0 font-bold hover:bg-white text-[#315271] border-[#315271] cursor-pointer text-center flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" /> LOCK WORKER LEDGER ON DUTY
                </button>
              </div>
            </form>
          )}

          {/* Admin Form */}
          {activeRole === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    OPERATOR ADMINISTRATIVE USERNAME
                  </label>
                  <input
                    type="text"
                    required
                    disabled
                    value={adminUsername}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0]/40 font-mono text-sm p-1.5 h-10 text-[#1b1b1c]/50 cursor-not-allowed"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] font-bold uppercase tracking-wider mb-1.5 text-[#1b1b1c]/70">
                    ADMIN COMPLIANCE ACCESS CODE
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter Administrative compliance code (e.g. 71B or 1234)"
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1.5 h-10 text-[#1b1b1c]"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full ink-stamp stamp-urgent text-sm py-2.5 bg-[#F5F2E9] shadow-sm hover:scale-[1.01] transition-transform !rotate-0 font-bold hover:bg-white text-red-800 border-red-800 cursor-pointer text-center flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" /> VERIFY LAWS & DISPATCH DIRECTIVE
                </button>
              </div>
            </form>
          )}

          {/* Quick Demo shortcuts box (Vintage stamped look with 6 designated Indian profiles) */}
          <div className="mt-8 border-t border-dashed border-[#D1CDC0] pt-6">
            <h4 className="font-serif text-xs font-bold text-[#1b1b1c]/70 uppercase tracking-wider text-center mb-1">
              INSTANT DEMO AUTHENTICATION SHORTCUTS
            </h4>
            <p className="font-mono text-[8px] text-[#1b1b1c]/50 uppercase tracking-widest text-center mb-4">
              Click any of the 6 roles to login instantly • Password/PIN: 1234
            </p>
            
            <div className="space-y-4">
              {/* Citizens section */}
              <div>
                <p className="font-mono text-[9px] font-bold text-[#2E5A27] uppercase tracking-wider mb-2 border-b border-[#2E5A27]/20 pb-0.5">
                  1. Citizen / Customer Portals (3 Accounts)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {demoAccounts.filter(a => a.role === 'citizen').map((account, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => triggerDemoLogin(account)}
                      className="text-left font-mono text-[9px] border border-[#2E5A27]/30 bg-[#2E5A27]/5 hover:bg-[#2E5A27]/10 text-[#2E5A27] p-2 rounded-sm cursor-pointer hover:-translate-y-0.5 transition-transform flex flex-col justify-between"
                    >
                      <span className="font-bold truncate">{account.name}</span>
                      <span className="text-[7px] text-[#1b1b1c]/40 uppercase mt-1">ID: {account.username}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Workers section */}
              <div>
                <p className="font-mono text-[9px] font-bold text-[#315271] uppercase tracking-wider mb-2 border-b border-[#315271]/20 pb-0.5">
                  2. Field Workers (2 Accounts)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {demoAccounts.filter(a => a.role === 'worker').map((account, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => triggerDemoLogin(account)}
                      className="text-left font-mono text-[9px] border border-[#315271]/30 bg-[#315271]/5 hover:bg-[#315271]/10 text-[#315271] p-2 rounded-sm cursor-pointer hover:-translate-y-0.5 transition-transform flex flex-col justify-between"
                    >
                      <span className="font-bold truncate">{account.name}</span>
                      <span className="text-[7px] text-[#1b1b1c]/40 uppercase mt-1">ID: {account.workerId}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Admin section */}
              <div>
                <p className="font-mono text-[9px] font-bold text-red-800 uppercase tracking-wider mb-2 border-b border-red-800/20 pb-0.5">
                  3. Administrative Authority (1 Account)
                </p>
                <div>
                  {demoAccounts.filter(a => a.role === 'admin').map((account, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => triggerDemoLogin(account)}
                      className="w-full text-left font-mono text-[9px] border border-red-800/30 bg-red-800/5 hover:bg-red-800/10 text-red-800 p-2 rounded-sm cursor-pointer hover:-translate-y-0.5 transition-transform flex justify-between items-center"
                    >
                      <div className="flex flex-col">
                        <span className="font-bold">{account.name}</span>
                        <span className="text-[7px] text-[#1b1b1c]/40 uppercase mt-0.5">ID: {account.username}</span>
                      </div>
                      <span className="text-[7px] font-bold uppercase border border-red-800/30 px-1 py-0.5 bg-white/50">
                        {account.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <footer className="mt-8 text-[8px] text-[#1b1b1c]/40 font-mono flex justify-between">
            <span>OFFICIAL MUNICIPAL ACCESS CONTROL</span>
            <span>SYSTEM AUDITED 2026</span>
          </footer>
        </div>

        {/* Circular stamp overlay */}
        <div className="absolute -bottom-8 -left-8 opacity-25 pointer-events-none select-none z-20">
          <div className="w-24 h-24 border-4 border-double border-[#315271] rounded-full flex flex-col items-center justify-center rotate-12 p-1">
            <span className="font-mono text-[9px] text-center font-bold leading-tight text-[#315271] uppercase">
              DEPT MUNICIPAL<br />REGISTRATION<br />UNIT 09
            </span>
          </div>
        </div>
      </div>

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
