import React, { useState } from 'react';
import { CaseReport, FieldWorker, IssueType, CaseStatus } from '../types';
import { Search, Filter, Landmark, FileCheck, Users, HelpCircle, HardDriveDownload, Sparkles, SlidersHorizontal } from 'lucide-react';

interface DashboardProps {
  reports: CaseReport[];
  workers: FieldWorker[];
  onSelectReport?: (report: CaseReport) => void;
  onSetTab?: (tab: string) => void;
}

export default function Dashboard({ reports, workers, onSelectReport, onSetTab }: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<IssueType | 'All'>('All');
  const [user, setUser] = useState<{ name: string; role: string; username: string } | null>(null);

  React.useEffect(() => {
    const saved = localStorage.getItem('civicos_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Simple counts for municipal records
  const totalReports = reports.length;
  const pendingCases = reports.filter(r => r.status === 'Pending').length;
  const underReviewCases = reports.filter(r => r.status === 'Under Review').length;
  const assignedCases = reports.filter(r => r.status === 'Assigned').length;
  const resolvedCases = reports.filter(r => r.status === 'Resolved').length;
  const activeWorkersCount = workers.filter(w => w.status === 'Active Duty').length;

  // Filtered reports
  const filteredReports = reports.filter(report => {
    const matchesSearch = report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          report.filedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          report.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter;
    const matchesType = typeFilter === 'All' || report.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Official Greeting Memo */}
      {user && (
        <div className="paper-sheet p-6 border-2 border-double border-[#315271]/60 bg-[#FFFDF5] rounded-sm relative overflow-hidden -rotate-1 shadow-sm">
          <div className="absolute top-0 right-0 p-3 bg-[#315271]/10 border-l border-b border-[#315271]/30 font-mono text-[9px] font-bold text-[#315271] uppercase">
            ACTIVE SESSION: {user.role.toUpperCase()}
          </div>
          <h2 className="font-serif text-xl font-bold text-[#1b1b1c] tracking-tight mb-2">
            MUNICIPAL BULLETIN & DIRECTIVE
          </h2>
          <p className="font-mono text-xs text-[#1b1b1c]/80 leading-relaxed">
            {user.role === 'citizen' && (
              <>
                Greetings, <span className="font-bold text-[#315271]">{user.name}</span>. Your registered citizen terminal is active. Use the <span className="font-bold uppercase text-[#315271] hover:underline cursor-pointer" onClick={() => onSetTab && onSetTab('citizen')}>Citizen Portal</span> to file service requests or track municipal repairs in real-time.
              </>
            )}
            {user.role === 'worker' && (
              <>
                Officer <span className="font-bold text-[#315271]">{user.name}</span>, checked in for active duty. Your designated badge ID is synchronized. Please inspect your <span className="font-bold uppercase text-[#315271] hover:underline cursor-pointer" onClick={() => onSetTab && onSetTab('worker')}>Field Ledger</span> to begin resolving assigned service orders.
              </>
            )}
            {user.role === 'admin' && (
              <>
                Welcome back, Administrator <span className="font-bold text-[#315271]">{user.name}</span>. Station 09 operating systems are fully online. You have comprehensive superuser rights to review archives, stamp resolutions, and dispatch field workers.
              </>
            )}
          </p>
        </div>
      )}

      {/* 4 Index Cards representing Municipal Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric Card 1 */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] transform rotate-1 hover:rotate-0 transition-transform shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[9px] uppercase font-bold text-[#1b1b1c]/50">INDEX // CIV-REP</span>
            <Landmark className="w-4 h-4 text-[#315271]" />
          </div>
          <div>
            <h4 className="font-serif text-lg font-bold text-[#1b1b1c] leading-tight uppercase">Total Reports</h4>
            <span className="font-mono text-3xl font-bold text-[#315271] tracking-tight">
              {totalReports.toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Metric Card 2 */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] transform -rotate-1 hover:rotate-0 transition-transform shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[9px] uppercase font-bold text-[#1b1b1c]/50">LOG // PENDING</span>
            <SlidersHorizontal className="w-4 h-4 text-[#B52424]" />
          </div>
          <div>
            <h4 className="font-serif text-lg font-bold text-[#1b1b1c] leading-tight uppercase">Pending Review</h4>
            <span className="font-mono text-3xl font-bold text-[#B52424] tracking-tight">
              {(pendingCases + underReviewCases).toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Metric Card 3 */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] transform rotate-1 hover:rotate-0 transition-transform shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[9px] uppercase font-bold text-[#1b1b1c]/50">STAFF // FIELD</span>
            <Users className="w-4 h-4 text-[#2E5A27]" />
          </div>
          <div>
            <h4 className="font-serif text-lg font-bold text-[#1b1b1c] leading-tight uppercase">Active Workers</h4>
            <span className="font-mono text-3xl font-bold text-[#2E5A27] tracking-tight">
              {activeWorkersCount.toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Metric Card 4 */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] transform -rotate-2 hover:rotate-0 transition-transform shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[9px] uppercase font-bold text-[#1b1b1c]/50">ARCHIVE // DONE</span>
            <FileCheck className="w-4 h-4 text-[#315271]" />
          </div>
          <div>
            <h4 className="font-serif text-lg font-bold text-[#1b1b1c] leading-tight uppercase">Resolved Cases</h4>
            <span className="font-mono text-3xl font-bold text-[#315271] tracking-tight">
              {resolvedCases.toString().padStart(2, '0')}
            </span>
          </div>
        </div>

      </section>

      {/* Main Core section: Ledger registry with search */}
      <section className="paper-sheet p-8 border border-[#D1CDC0] shadow-sm">
        <header className="mb-6 border-b border-[#D1CDC0] pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1b1b1c] tracking-tight uppercase">District Registry Ledger</h3>
            <p className="font-mono text-[10px] text-[#1b1b1c]/60 mt-1 uppercase">ARCHIVAL REGISTRATION OF ALL FILED CIVIL INFRASTRUCTURE DISPATCHES</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 border border-[#1b1b1c] font-mono text-xs font-bold uppercase hover:bg-[#1b1b1c]/5 flex items-center gap-1.5 shadow-sm bg-[#F5F2E9]"
            >
              <HardDriveDownload className="w-3.5 h-3.5" /> PRINT RECORDS
            </button>
          </div>
        </header>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6 font-mono text-xs">
          {/* Search bar */}
          <div className="flex-grow relative">
            <input
              type="text"
              placeholder="SEARCH BY REF, DETAILS, CITIZEN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FFFDF5] border border-[#D1CDC0] pl-8 pr-3 py-2 font-mono uppercase focus:ring-0 focus:border-[#315271] rounded-sm text-xs"
            />
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-[#1b1b1c]/40" />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <span className="text-[#1b1b1c]/50 font-bold uppercase">STATUS:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'All')}
              className="bg-transparent border border-[#D1CDC0] p-1.5 font-bold cursor-pointer h-9 text-[#1b1b1c] focus:ring-0"
            >
              <option value="All">ALL STATUSES</option>
              <option value="Pending">PENDING</option>
              <option value="Under Review">UNDER REVIEW</option>
              <option value="Assigned">ASSIGNED</option>
              <option value="Resolved">RESOLVED</option>
            </select>
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-2">
            <span className="text-[#1b1b1c]/50 font-bold uppercase">CATEGORY:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as IssueType | 'All')}
              className="bg-transparent border border-[#D1CDC0] p-1.5 font-bold cursor-pointer h-9 text-[#1b1b1c] focus:ring-0"
            >
              <option value="All">ALL CATEGORIES</option>
              <option value="Infra">INFRASTRUCTURE</option>
              <option value="Water">WATER SUPPLY</option>
              <option value="Electricity">ELECTRICITY GRID</option>
              <option value="Sewage">SEWAGE / SANITATION</option>
              <option value="Other">OTHER</option>
            </select>
          </div>
        </div>

        {/* Ledger Registry Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1b1b1c] bg-[#1b1b1c]/5 text-[#1b1b1c]">
                <th className="p-3 font-bold uppercase tracking-wider">CASE REF</th>
                <th className="p-3 font-bold uppercase tracking-wider">CLASSIFICATION</th>
                <th className="p-3 font-bold uppercase tracking-wider">GEOGRAPHIC LOCATION</th>
                <th className="p-3 font-bold uppercase tracking-wider">FILED BY</th>
                <th className="p-3 font-bold uppercase tracking-wider">STATUS</th>
                <th className="p-3 font-bold uppercase tracking-wider text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D1CDC0]">
              {filteredReports.map((report) => {
                let statusColorClass = 'text-amber-800 font-bold';
                if (report.status === 'Resolved') statusColorClass = 'text-[#2E5A27] font-bold';
                if (report.status === 'Pending') statusColorClass = 'text-red-800 font-bold';

                return (
                  <tr key={report.id} className="hover:bg-[#315271]/5 transition-colors">
                    <td className="p-3 font-bold">#{report.id}</td>
                    <td className="p-3 uppercase">{report.type}</td>
                    <td className="p-3 truncate max-w-xs">{report.location}</td>
                    <td className="p-3 uppercase truncate max-w-[120px]">{report.filedBy}</td>
                    <td className="p-3">
                      <span className={statusColorClass}>{report.status.toUpperCase()}</span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (onSetTab) {
                            onSetTab('admin');
                          }
                        }}
                        className="border border-[#1b1b1c] px-2.5 py-1 text-[10px] font-bold uppercase hover:bg-[#315271] hover:text-white transition-colors bg-[#F5F2E9] shadow-sm"
                      >
                        AUDIT FILE
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#1b1b1c]/40 font-bold uppercase">
                    No registry rows matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Grid: Active team overview */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Workers grid list */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] shadow-sm">
          <h4 className="font-serif text-base font-bold border-b border-[#D1CDC0] pb-2 mb-4 uppercase text-[#1b1b1c]">
            Field Inspector Dispatch List
          </h4>

          <div className="space-y-4 font-mono text-xs">
            {workers.map((worker) => {
              const activeCount = reports.filter(r => r.assignedWorkerId === worker.id && r.status !== 'Resolved').length;
              return (
                <div key={worker.id} className="flex justify-between items-center p-3 bg-white/40 border border-[#D1CDC0] rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full border border-[#D1CDC0] flex items-center justify-center font-bold bg-[#315271] text-white">
                      {worker.id.split('-').pop()}
                    </div>
                    <div>
                      <p className="font-bold text-[#1b1b1c]">{worker.name}</p>
                      <p className="text-[10px] text-[#1b1b1c]/50">STATION: {worker.station}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-[#2E5A27] font-bold">● ACTIVE DUTY</p>
                    <p className="text-[9px] text-[#1b1b1c]/60">{activeCount} dispatches pending</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operating System Policy Guide Sticky Note */}
        <div className="paper-sheet p-6 border border-[#D1CDC0] shadow-sm bg-[#FFFDF5] relative">
          {/* Pinned tape strip style top */}
          <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-20 h-5 bg-white/40 backdrop-blur-sm border border-[#D1CDC0]/50 shadow-sm"></div>

          <h4 className="font-serif text-base font-bold border-b border-[#D1CDC0] pb-2 mb-3 uppercase text-red-800 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-red-800" />
            REGULATORY POLICIES
          </h4>

          <div className="space-y-3 font-mono text-xs leading-relaxed text-[#1b1b1c]/80 italic">
            <p>"01. Every physical file complaint recorded must be assigned to an active field inspector for surveyor verification within 24 hours of submission."</p>
            <p>"02. Completion proof must be validated by Admin Stamps (Approved / Rejected) before marking cases as resolved."</p>
          </div>

          <div className="mt-6 flex justify-end">
            <div className="w-16 h-16 border-2 border-dashed border-[#B52424] flex items-center justify-center rotate-12 opacity-30">
              <span className="font-mono text-[8px] font-bold text-center uppercase leading-none">APPROVED<br />CIVICOS</span>
            </div>
          </div>
        </div>

      </section>
    </div>
  );
}
