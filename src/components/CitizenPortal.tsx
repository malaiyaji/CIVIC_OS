import React, { useState, useEffect } from 'react';
import { IssueType, CaseReport, PriorityLevel } from '../types';
import { MapPin, Image as ImageIcon, Check, Landmark, HelpCircle, FileText, Sparkles, AlertCircle, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { analyzeIssueImage } from '../services/geminiService';
import { addCorrection } from '../services/firebase';

interface CitizenPortalProps {
  reports: CaseReport[];
  onSubmitReport: (
    report: Omit<CaseReport, 'id' | 'createdAt' | 'status' | 'lastUpdate'>,
    learningData?: {
      originalAnalysis: any;
      correctedAnalysis: any;
      feedbackGiven: 'yes' | 'no';
      image: string;
    }
  ) => void;
  onSelectReport?: (report: CaseReport) => void;
}

export default function CitizenPortal({ reports, onSubmitReport }: CitizenPortalProps) {
  const [issueType, setIssueType] = useState<IssueType>('Infra');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [filedBy, setFiledBy] = useState<string>('');
  
  // Interactive Blueprint coordinates
  const [coords, setCoords] = useState({ lat: 42.3601, lon: -71.0589 });
  const [isHoveredMap, setIsHoveredMap] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Gemini specific states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geminiResult, setGeminiResult] = useState<any | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<'yes' | 'no' | null>(null);
  const [imageHasIssue, setImageHasIssue] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill signature name with logged-in citizen/user's name
  useEffect(() => {
    const savedUser = localStorage.getItem('civicos_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.name) {
          setFiledBy(parsed.name);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Handle blueprint click to update coordinates
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Convert to mock Boston area coordinates
    const computedLat = (42.3550 + (1 - y / rect.height) * 0.01).toFixed(4);
    const computedLon = (-71.0650 + (x / rect.width) * 0.01).toFixed(4);
    
    setCoords({
      lat: parseFloat(computedLat),
      lon: parseFloat(computedLon)
    });

    if (!location) {
      setLocation(`Sector ${Math.floor(x / 40) + 1}-G, Coordinate [X: ${Math.floor(x)}, Y: ${Math.floor(y)}]`);
    }
  };

  const autoDetectCoords = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = parseFloat(position.coords.latitude.toFixed(4));
          const lon = parseFloat(position.coords.longitude.toFixed(4));
          setCoords({ lat, lon });
          setLocation(`Lat: ${lat}, Lon: ${lon} (Verified via Device Geolocation)`);
          
          setNotification("LIVE GEOLOCATION COMPLETED. PLOTTED AT COORDS.");
          setTimeout(() => setNotification(null), 3000);
        },
        (err) => {
          console.warn("Geolocation failed, falling back...", err);
          // Fallback
          const randomLat = (42.3580 + Math.random() * 0.005).toFixed(4);
          const randomLon = (-71.0610 + Math.random() * 0.005).toFixed(4);
          setCoords({
            lat: parseFloat(randomLat),
            lon: parseFloat(randomLon)
          });
          setLocation(`District 09, Sector ${String.fromCharCode(65 + Math.floor(Math.random() * 8))} (Fallback Coords)`);
          
          setNotification("GEOLOCATION DENIED. PLOTTED AT GENERAL SECTOR.");
          setTimeout(() => setNotification(null), 3000);
        }
      );
    } else {
      const randomLat = (42.3580 + Math.random() * 0.005).toFixed(4);
      const randomLon = (-71.0610 + Math.random() * 0.005).toFixed(4);
      setCoords({
        lat: parseFloat(randomLat),
        lon: parseFloat(randomLon)
      });
      setLocation(`District 09, Sector ${String.fromCharCode(65 + Math.floor(Math.random() * 8))} (Fallback Coords)`);
    }
  };

  const analyzeImage = async (base64Image: string, mimeType: string) => {
    setIsAnalyzing(true);
    setGeminiResult(null);
    setFeedbackGiven(null);
    setImageHasIssue(null);
    setError(null);

    try {
      const data = await analyzeIssueImage(base64Image, mimeType);
      setGeminiResult(data);
      setImageHasIssue(data.isValidIssue !== false);
      
      // Auto-fill standard form fields with Gemini suggestions initially
      setIssueType(data.type);
      setDescription(data.description);
      setPriority(data.priority);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An issue occurred while calling Gemini analysis. Feel free to fill in the details manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setUploadedFileName(file.name);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreviewUrl(base64);
        
        // Send file to Express server-side proxy
        analyzeImage(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (geminiResult && geminiResult.isValidIssue === false && feedbackGiven !== 'no') {
      setError(geminiResult.rejectionReason || 'The uploaded photo does not contain a valid public infrastructure defect or municipal hazard. (You can dispute this by choosing "No, This is a Valid Issue" above)');
      return;
    }

    if (!description.trim()) {
      setError('Please fill out the detailed description before submitting.');
      return;
    }

    const reportData = {
      type: issueType,
      description,
      location: location || 'District Office Filing Area',
      latitude: coords.lat,
      longitude: coords.lon,
      priority,
      filedBy: filedBy.trim() || 'ANONYMOUS CITIZEN',
      assignedWorkerId: null,
      images: previewUrl ? [previewUrl] : [],
      surveyorNotes: `SURVEYOR'S NOTES:\nLAT: ${coords.lat}° N\nLON: ${coords.lon}° W\nDATUM: WGS-84\nUNIT_MUNICIPAL: AUTH_SEC_09\nAI_GROUNDED: ${geminiResult ? 'YES' : 'NO'}\nAI_ACCEPTED: ${feedbackGiven === 'yes' ? 'YES' : 'NO'}`
    };

    const learningData = (geminiResult && feedbackGiven) ? {
      originalAnalysis: geminiResult,
      correctedAnalysis: {
        isValidIssue: geminiResult.isValidIssue !== false || feedbackGiven === 'no',
        rejectionReason: feedbackGiven === 'yes' ? (geminiResult.rejectionReason || '') : '',
        type: issueType,
        description,
        priority
      },
      feedbackGiven,
      image: previewUrl || ''
    } : undefined;

    onSubmitReport(reportData, learningData);

    // Reset Form
    setDescription('');
    setLocation('');
    setFiledBy('');
    setUploadedFileName(null);
    setPreviewUrl(null);
    setGeminiResult(null);
    setFeedbackGiven(null);

    setNotification('CIV-REP RECORDED. FILE DISPATCHED TO ADMIN ARCHIVES.');
    setTimeout(() => setNotification(null), 5000);
  };

  // Get status stamp class
  const getStampClass = (status: string) => {
    switch (status) {
      case 'Pending': return 'stamp-pending';
      case 'Under Review': return 'stamp-under-review';
      case 'Assigned': return 'stamp-approved';
      case 'Resolved': return 'stamp-resolved';
      default: return 'stamp-pending';
    }
  };

  // Human-readable status string
  const getStatusLabel = (status: string) => {
    if (status === 'Assigned') return 'ASSIGNED TO WORKER';
    return status.toUpperCase();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full animate-fade-in">
      {/* Left: Citizen Complaint Form */}
      <section className="lg:col-span-7 paper-sheet p-8 md:p-10 border border-[#D1CDC0] relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-red-800 opacity-20"></div>
        
        {notification && (
          <div className="mb-6 p-4 bg-[#FFFDF5] border-2 border-dashed border-[#2E5A27] text-[#2E5A27] font-bold text-center rotate-1 animate-pulse">
            [STAMPED APPROVED] {notification}
          </div>
        )}

        <header className="mb-8 text-center border-b-2 border-[#1b1b1c]/20 pb-6">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-2 text-[#1b1b1c] tracking-tight">OFFICIAL COMPLAINT FORM</h2>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#1b1b1c]/60">Form Ref: CIV-2026-ALPHA</p>
        </header>

        {/* Evidence Upload Section First - Drives Gemini Flow */}
        <div className="mb-8">
          <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80 block">
            01. PHOTOGRAPHIC EVIDENCE (DRIVES GEMINI ANALYSIS)
          </label>
          <div className="border-2 border-dashed border-[#D1CDC0] p-6 flex flex-col items-center justify-center bg-[#F5F2E9]/40 relative rounded-sm">
            {previewUrl ? (
              <div className="relative w-full max-w-[240px] h-32 mb-3 border-4 border-white shadow-md overflow-hidden">
                <img src={previewUrl} alt="Evidence preview" className="w-full h-full object-cover grayscale brightness-95" />
              </div>
            ) : (
              <ImageIcon className="w-10 h-10 text-[#1b1b1c]/30 mb-2" />
            )}
            
            <p className="font-mono text-xs font-bold text-[#1b1b1c]/80">AFFIX COMPLAINT IMAGE</p>
            <p className="font-mono text-[9px] text-[#1b1b1c]/50 mt-1 uppercase">GEOTAGGED ATTACHMENT</p>
            
            <input
              type="file"
              id="citizen-file-upload"
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            
            <label
              htmlFor="citizen-file-upload"
              className="mt-4 border border-[#1b1b1c] px-4 py-2 cursor-pointer hover:bg-[#1b1b1c]/5 transition-colors font-mono text-xs font-bold uppercase bg-[#F5F2E9] shadow-sm flex items-center gap-2"
            >
              <ImageIcon className="w-4 h-4" />
              {uploadedFileName ? 'REPLACE ATTACHMENT' : 'SELECT PHOTO'}
            </label>

            {uploadedFileName && (
              <div className="mt-3 bg-[#FFFDF5] border border-[#2E5A27]/30 px-3 py-1 font-mono text-xs text-[#2E5A27] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> ATTACHED: {uploadedFileName}
              </div>
            )}
          </div>
        </div>

        {/* Gemini Machine Analysis Bureau Card */}
        {isAnalyzing && (
          <div className="mb-8 p-6 bg-[#E6E2D3] border-2 border-dashed border-[#315271] text-[#315271] font-mono text-xs relative overflow-hidden animate-pulse">
            <div className="absolute top-0 right-0 p-2 font-black tracking-widest text-[8px] bg-[#315271] text-white rotate-6 translate-x-2 -translate-y-2">
              TELETYPE SYSTEM
            </div>
            <div className="flex items-center gap-2.5 mb-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="font-bold uppercase tracking-wider">AI SPECTRAL ANALYZER IN OPERATION...</span>
            </div>
            <p className="text-[#1b1b1c]/70 leading-relaxed italic">
              "Analyzing visual pixels for municipal sector classification (Electricity / Sewage / Infra / Water). Cross-referencing hazard profiles. Please wait for mechanical registration stamp."
            </p>
          </div>
        )}

        {error && (
          <div className="mb-8 p-4 bg-[#FFFDF5] border border-red-800/40 text-red-800 font-mono text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold block uppercase mb-1">ANALYZER WARNING</span>
              <p className="italic">{error}</p>
            </div>
          </div>
        )}

        {geminiResult && (
          <div className="mb-8 p-6 bg-[#F5F2E9] border-2 border-[#1b1b1c] relative">
            <div className="absolute top-2 right-2 flex items-center gap-1 font-mono text-[9px] bg-red-800 text-white px-2 py-0.5 font-bold uppercase tracking-widest">
              <Sparkles className="w-3 h-3" /> {geminiResult.isFallback ? 'LOCAL SIMULATOR' : 'GEMINI DISCOVERY'}
            </div>
            
            <h4 className="font-serif text-lg font-bold border-b border-[#1b1b1c]/20 pb-2 mb-2 text-[#1b1b1c] uppercase tracking-tight">
              {geminiResult.isFallback ? 'CIVICOS AUTOMATIC ASSESSMENT' : 'A.I. MUNICIPAL ASSESSMENT'}
            </h4>

            {/* Dynamic Learning active status */}
            <div className="mb-4 bg-blue-900/5 border border-[#315271]/20 px-3 py-1.5 text-[#315271] font-mono text-[9px] flex items-center gap-2 rounded-sm uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-[#315271] animate-pulse" />
              <span>COGNITIVE LEARNING SYSTEM ACTIVE • AI DYNAMICALLY LEVERAGES YOUR VERIFICATIONS AT ZERO COST</span>
            </div>

            {geminiResult.isFallback && (
              <div className="mb-4 p-2.5 bg-amber-50 border border-amber-800/20 text-amber-900 font-mono text-[9.5px] rounded-sm uppercase tracking-wide leading-tight text-left">
                ⚠️ NOTICE: Gemini Cloud API access is unconfigured/denied on this sandbox. CIVICOS has activated its Local Algorithmic fallback. System remains fully functional!
              </div>
            )}

            {geminiResult.isValidIssue === false ? (
              <div className="p-4 bg-amber-50 border-2 border-amber-800/40 text-amber-950 font-mono text-xs rounded-sm space-y-3 mb-4">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 uppercase tracking-wider text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  NO MUNICIPAL ISSUE DETECTED
                </div>
                <p className="leading-relaxed font-bold bg-[#FFFDF5] p-3 border border-amber-800/20 shadow-sm rounded-sm text-amber-900 italic">
                  "{geminiResult.rejectionReason || 'The uploaded photo does not contain a valid public infrastructure defect or municipal hazard.'}"
                </p>
                <p className="text-[10px] text-amber-800 uppercase tracking-wide leading-normal">
                  ⚠️ THE MUNICIPAL CLASSIFIER SUGGESTS THIS IS A RANDOM OR UNRELATED IMAGE. PLEASE CONFIRM IF THIS ANALYSIS IS CORRECT BELOW.
                </p>
              </div>
            ) : (
              <div className="space-y-3 font-mono text-xs mb-6">
                <div className="grid grid-cols-4 gap-2">
                  <span className="text-[#1b1b1c]/50 font-bold uppercase">CATEGORY:</span>
                  <span className="col-span-3 font-bold text-[#315271] uppercase">{geminiResult.type}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="text-[#1b1b1c]/50 font-bold uppercase">DESCRIPTION:</span>
                  <span className="col-span-3 italic text-[#1b1b1c]/80">"{geminiResult.description}"</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <span className="text-[#1b1b1c]/50 font-bold uppercase">URGENCY:</span>
                  <span className={`col-span-3 font-bold uppercase ${
                    geminiResult.priority === 'High' ? 'text-red-800' : geminiResult.priority === 'Medium' ? 'text-amber-800' : 'text-[#2E5A27]'
                  }`}>{geminiResult.priority} LEVEL</span>
                </div>
              </div>
            )}

            {/* Verification Step: Do you agree or need details updated? */}
            <div className="bg-[#FFFDF5] border border-[#D1CDC0] p-4 text-center mt-4">
              <p className="font-mono text-xs font-bold text-[#1b1b1c]/80 uppercase mb-3">
                {geminiResult.isValidIssue === false 
                  ? "Do you verify that Gemini's detection is correct? (Is this indeed a random/non-issue photo?)" 
                  : "Do you verify that Gemini identified the issue correctly?"}
              </p>
              
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackGiven('yes');
                    if (geminiResult.isValidIssue !== false) {
                      setIssueType(geminiResult.type);
                      setDescription(geminiResult.description);
                      setPriority(geminiResult.priority);
                    } else {
                      // Save immediately as a learning correction for confirmed invalid/random image
                      const correctionId = `CIV-CORR-${Date.now()}`;
                      addCorrection({
                        id: correctionId,
                        image: previewUrl || '',
                        mimeType: previewUrl?.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/jpeg',
                        originalAnalysis: {
                          isValidIssue: false,
                          rejectionReason: geminiResult.rejectionReason || 'Random/non-issue photo',
                          type: 'Other',
                          description: 'REJECTED: Unrelated photo.',
                          priority: 'Low'
                        },
                        correctedAnalysis: {
                          isValidIssue: false,
                          rejectionReason: geminiResult.rejectionReason || 'Random/non-issue photo',
                          type: 'Other',
                          description: 'REJECTED: Unrelated photo.',
                          priority: 'Low'
                        },
                        feedbackGiven: 'yes',
                        timestamp: new Date().toISOString()
                      }).catch(err => console.warn("Failed to save correction immediately:", err));
                    }
                  }}
                  className={`px-4 py-2 border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-2 transition-all ${
                    feedbackGiven === 'yes'
                      ? 'bg-[#2E5A27] text-white border-[#2E5A27]'
                      : 'border-[#1b1b1c] hover:bg-[#1b1b1c]/5'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {geminiResult.isValidIssue === false ? "Yes, No Issue Here" : "Yes, Looks Correct"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackGiven('no');
                    if (geminiResult.isValidIssue === false) {
                      setIssueType('Other');
                      setDescription('');
                      setPriority('Medium');
                    }
                  }}
                  className={`px-4 py-2 border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-2 transition-all ${
                    feedbackGiven === 'no'
                      ? 'bg-red-800 text-white border-red-800'
                      : 'border-[#1b1b1c] hover:bg-[#1b1b1c]/5'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  {geminiResult.isValidIssue === false ? "No, This is a Valid Issue" : "No, I will adjust details"}
                </button>
              </div>

              {feedbackGiven === 'yes' && geminiResult.isValidIssue === false && (
                <p className="mt-3 text-[11px] font-mono text-[#2E5A27] font-bold uppercase tracking-wider">
                  ✓ AGREED. FORM FILING WILL REMAIN INACTIVE AS NO HAZARD EXISTS. THANKS FOR CONFIRMING!
                </p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Input Form Details: Shows conditionally or always, but users can edit fields anytime */}
          {(!geminiResult || feedbackGiven === 'no') && (
            <div className="border-t border-[#D1CDC0] pt-6 space-y-6">
              <h4 className="font-serif text-sm font-bold uppercase text-[#1b1b1c] tracking-tight">
                {geminiResult ? 'ADJUST REPORT COMPILATION DETAILS' : '02. MANUAL CLASSIFICATION SHEET'}
              </h4>

              {/* Issue Type & Priority */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                    REPORT CLASSIFICATION
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value as IssueType)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-base focus:ring-0 focus:border-[#315271] p-1 h-10 cursor-pointer text-[#1b1b1c]"
                  >
                    <option value="Electricity">ELECTRICITY GRID</option>
                    <option value="Sewage">SEWAGE / SANITATION</option>
                    <option value="Infra">INFRASTRUCTURE & ROADS</option>
                    <option value="Water">WATER SUPPLY</option>
                    <option value="Other">OTHER CATEGORY</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                    SEVERITY / URGENCY ESTIMATION
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                    className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-base focus:ring-0 focus:border-[#315271] p-1 h-10 cursor-pointer text-[#1b1b1c]"
                  >
                    <option value="High">HIGH (DANGEROUS / BLOCKED)</option>
                    <option value="Medium">MEDIUM (DAMAGED / MALFUNCTION)</option>
                    <option value="Low">LOW (ATTENTION NEEDED / MINOR)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Location & Name Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#D1CDC0] pt-6">
            <div className="flex flex-col">
              <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                03. GEOGRAPHIC LOCATION
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="STREET ADDRESS OR SECTOR COORDINATES"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-base focus:ring-0 focus:border-[#315271] p-1 h-10 placeholder:opacity-30"
                />
                <MapPin className="absolute right-2 top-2 w-5 h-5 opacity-40 text-[#1b1b1c]" />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                03A. CITIZEN SIGNATURE / NAME
              </label>
              <input
                type="text"
                placeholder="YOUR NAME (OR LEAVE BLANK FOR ANON)"
                value={filedBy}
                onChange={(e) => setFiledBy(e.target.value)}
                className="w-full bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-base focus:ring-0 focus:border-[#315271] p-1 h-10"
              />
            </div>
          </div>

          {/* Surveyor's Live Plot Map */}
          <div className="flex flex-col">
            <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
              03B. SURVEYOR'S LIVE PLOT (CLICK BLUEPRINT OR GRAB GEOLOCATION)
            </label>
            <div className="relative paper-sheet bg-[#dbeafe] border-2 border-[#315271] p-4 min-h-[220px] overflow-hidden shadow-inner rounded-sm">
              {/* Blueprint Grid Overlay */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-20" 
                style={{ 
                  backgroundImage: 'radial-gradient(#315271 1.5px, transparent 1.5px)', 
                  backgroundSize: '20px 20px' 
                }}
              ></div>
              
              {/* Interactive map box */}
              <div 
                onClick={handleMapClick}
                onMouseEnter={() => setIsHoveredMap(true)}
                onMouseLeave={() => setIsHoveredMap(false)}
                className="relative w-full h-40 border border-[#315271]/30 bg-white/40 flex items-center justify-center overflow-hidden cursor-crosshair"
              >
                <div 
                  className="absolute inset-0 opacity-20 grayscale contrast-125" 
                  style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/paper-fibers.png')" }}
                ></div>

                {/* Hand-drawn style map blueprint lines */}
                <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 500 200">
                  <path d="M0 60 Q 150 40 300 70 T 500 60" fill="none" stroke="#315271" strokeWidth="2.5"></path>
                  <path d="M0 130 Q 200 110 320 140 T 500 120" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                  <path d="M80 0 Q 70 100 90 200" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                  <path d="M220 0 Q 250 80 230 200" fill="none" stroke="#315271" strokeWidth="1.5"></path>
                  <path d="M380 0 Q 360 120 390 200" fill="none" stroke="#315271" strokeWidth="1"></path>
                  <circle cx="230" cy="100" fill="none" r="40" stroke="#315271" strokeDasharray="6 3"></circle>
                </svg>

                {/* Draggable/clickable Pin Location */}
                <div 
                  className="absolute z-10 flex flex-col items-center transition-all duration-300 pointer-events-none"
                  style={{ 
                    left: `${((coords.lon + 71.0650) / 0.01) * 100}%`, 
                    top: `${(1 - (coords.lat - 42.3550) / 0.01) * 100}%`,
                    transform: 'translate(-50%, -100%)'
                  }}
                >
                  <MapPin className="text-red-700 w-10 h-10 drop-shadow-lg fill-red-200 animate-bounce" />
                  <div className="bg-[#F5F2E9] border border-[#D1CDC0] px-2 py-0.5 text-[8px] font-bold whitespace-nowrap shadow-sm text-[#1b1b1c] font-mono">
                    CASE PLOTTED
                  </div>
                </div>

                {isHoveredMap && (
                  <div className="absolute top-2 right-2 bg-blue-950/85 text-white text-[10px] px-2 py-1 font-mono uppercase tracking-wider rounded-sm shadow-md pointer-events-none">
                    [ CLICK BLUEPRINT TO PLOT ]
                  </div>
                )}
              </div>

              {/* Surveyor's Notes & Auto-detect */}
              <div className="mt-3 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
                <div className="font-mono text-[10px] text-[#315271] leading-tight bg-white/50 p-2 rounded-sm border border-[#315271]/20">
                  <p className="font-bold border-b border-[#315271]/20 pb-0.5 mb-1">SURVEYOR'S NOTES:</p>
                  <p className="uppercase">LAT: {coords.lat.toFixed(4)}° N</p>
                  <p className="uppercase">LON: {coords.lon.toFixed(4)}° W</p>
                  <p className="uppercase">DATUM: WGS-84 / SPATIAL_GRID_9</p>
                </div>
                <button
                  type="button"
                  onClick={autoDetectCoords}
                  className="ink-stamp stamp-resolved text-[9px] py-1.5 px-3 bg-[#F5F2E9] shadow-sm hover:scale-105 transition-transform !rotate-0 !opacity-100 font-bold hover:bg-white self-end text-[#315271] border-[#315271] cursor-pointer"
                >
                  GET CURRENT GEOLOCATION
                </button>
              </div>

              {/* Center Fold Crease Effect */}
              <div className="absolute top-0 left-1/2 w-px h-full bg-black/5 shadow-lg pointer-events-none"></div>
            </div>
          </div>

          {/* Detailed Description (Paper Lined Style) */}
          <div className="flex flex-col">
            <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
              04. COMPLAINT SUMMARY / FIELD DETAILS
            </label>
            <div className="paper-sheet bg-[#FFFDF5] p-5 border border-[#D1CDC0] min-h-[160px] relative rounded-sm">
              {/* Notebook Paper Lines */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-15" 
                style={{ 
                  backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, #000 24px)' 
                }}
              ></div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                className="handwritten w-full h-full bg-transparent border-none focus:ring-0 text-xl leading-[24px] resize-none relative z-10 text-[#1b1b1c]"
                placeholder="Provide details about the issue. E.g. raw water line break, fallen electrical wires, pothole damage..."
              ></textarea>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={geminiResult && geminiResult.isValidIssue === false && feedbackGiven !== 'no'}
              className={`group relative ${geminiResult && geminiResult.isValidIssue === false && feedbackGiven !== 'no' ? 'cursor-not-allowed opacity-60' : ''}`}
            >
              {geminiResult && geminiResult.isValidIssue === false && feedbackGiven !== 'no' ? (
                <div className="ink-stamp text-lg sm:text-xl font-black bg-[#f4f4f5] border-2 border-gray-400 shadow-none !opacity-100 !rotate-0 uppercase px-6 py-3 text-gray-400 tracking-widest flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-gray-400" />
                  SUBMISSION BLOCKED (INVALID EVIDENCE)
                </div>
              ) : (
                <div className="ink-stamp stamp-urgent text-lg sm:text-xl font-black group-active:translate-y-1 transition-all group-hover:scale-[1.03] bg-white border-2 border-red-800 shadow-md cursor-pointer !opacity-100 !rotate-0 uppercase px-6 py-3 text-red-800 tracking-widest flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-red-800" />
                  SUBMIT TO MUNICIPAL OFFICE
                </div>
              )}
            </button>
          </div>
        </form>

        <footer className="mt-10 text-[9px] text-[#1b1b1c]/50 flex flex-col sm:flex-row justify-between border-t border-[#D1CDC0] pt-4 font-mono gap-2">
          <span>* DUPLICATE TO BE FILED AT DISTRICT ARCHIVE</span>
          <span>CIVICOS SYSTEM OPERATIONAL REVIEWS © 2026</span>
        </footer>
      </section>

      {/* Right: Status Board */}
      <section className="lg:col-span-5 flex flex-col gap-6">
        <div className="mb-2 flex items-center justify-between border-b-2 border-[#315271] pb-2">
          <h3 className="font-serif text-xl font-bold uppercase text-[#315271] tracking-tight">STATUS BOARD</h3>
          <div className="font-mono text-xs font-bold text-[#1b1b1c]/60 uppercase">
            ACTIVE RECORDS: {reports.length.toString().padStart(2, '0')}
          </div>
        </div>

        <div className="space-y-6 relative py-2">
          {/* Loop over active reports - limit to most recent 3 for view layout matching the visual spec */}
          {reports.slice().reverse().map((report, idx) => {
            const rotClass = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
            return (
              <article
                key={report.id}
                className={`paper-sheet p-6 transform ${rotClass} hover:rotate-0 transition-transform cursor-default border border-[#D1CDC0] relative`}
              >
                {/* Paperclip asset on first item for vintage touch */}
                {idx === 0 && <div className="paper-clip"></div>}
                
                {/* Vintage stamp strip tape on second item */}
                {idx === 1 && (
                  <div className="absolute -top-3 left-10 w-12 h-6 bg-yellow-200/40 border border-yellow-300 shadow-sm transform -rotate-2"></div>
                )}

                <div className="flex justify-between items-start mb-3 gap-2">
                  <div>
                    <span className="font-mono text-[10px] bg-[#1b1b1c]/5 px-2 py-0.5 border border-[#1b1b1c]/10 text-[#1b1b1c]/70 font-bold uppercase tracking-wider">
                      REF: #{report.id}
                    </span>
                    <h4 className="font-serif text-base font-bold mt-1 text-[#1b1b1c] uppercase tracking-tight">
                      {report.type} Issue
                    </h4>
                  </div>
                  <div className={`ink-stamp ${getStampClass(report.status)} text-[10px] px-2 py-0.5 leading-none font-bold`}>
                    {getStatusLabel(report.status)}
                  </div>
                </div>

                <p className="text-xs font-mono text-[#1b1b1c]/80 line-clamp-3 mb-4 leading-relaxed italic bg-white/20 p-2 border border-dotted border-[#D1CDC0] rounded-sm">
                  "{report.description}"
                </p>

                {report.images && report.images.length > 0 && (
                  <div className="w-full h-24 mb-3 border border-[#D1CDC0] rounded-sm overflow-hidden bg-white/20">
                    <img src={report.images[0]} alt="Case attachment" className="w-full h-full object-cover grayscale brightness-95" />
                  </div>
                )}

                <div className="flex justify-between items-center text-[10px] border-t border-[#D1CDC0] pt-3 font-mono text-[#1b1b1c]/60">
                  <span className="truncate max-w-[150px]">FILED BY: {report.filedBy}</span>
                  <span className="font-bold">STATUS: {report.status.toUpperCase()}</span>
                </div>
              </article>
            );
          })}

          {reports.length === 0 && (
            <div className="paper-sheet p-8 text-center border-2 border-dashed border-[#D1CDC0] font-mono text-xs text-[#1b1b1c]/50">
              NO COMPLAINTS RECORDED IN DESK. USE FORM TO FILE A CIVIC REPORT.
            </div>
          )}

          {/* Atmospheric Yellow Sticky Note Memo */}
          <div className="paper-sheet bg-[#FFFACD] p-5 w-52 shadow-md border border-yellow-200/50 transform rotate-3 relative z-10 self-end ml-auto mt-4">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-5 bg-black/5 rounded-sm"></div>
            <p className="handwritten text-xs text-[#4A4A2F] leading-relaxed">
              Note to citizens: Active logs are monitored by Operator 71-B. Report infrastructure issues with exact locations for fastest dispatch!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
