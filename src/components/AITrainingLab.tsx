import React, { useState, useEffect } from 'react';
import { Correction, IssueType, PriorityLevel } from '../types';
import { getCorrections, addCorrection, deleteCorrection } from '../services/firebase';
import { 
  Brain, 
  Trash2, 
  Upload, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Info, 
  AlertTriangle,
  HelpCircle,
  Undo
} from 'lucide-react';

// Predefined high-quality base64 mock images for instant training presets
const TRAINING_PRESETS = [
  {
    name: "Electricity Hazard",
    label: "Sparking Exposed Wiring (Valid)",
    isValidIssue: true,
    type: "Electricity" as IssueType,
    priority: "High" as PriorityLevel,
    description: "Visual evidence confirms high-voltage exposed electrical wiring from public junction enclosure. Active dangerous electrical arcing and sparking detected, posing imminent electrocution hazard.",
    rejectionReason: "",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%231e293b'/><rect x='60' y='50' width='80' height='100' fill='%23475569' stroke='%2394a3b8' stroke-width='4'/><path d='M80 80 L120 80 M80 100 L120 100 M80 120 L120 120' stroke='%23334155' stroke-width='4'/><path d='M70 140 C 70 180, 130 180, 130 140' stroke='%23ef4444' stroke-width='4' fill='none'/><path d='M95 100 L105 115 L90 120 L110 140' stroke='%23eab308' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/><path d='M100 60 L100 90' stroke='%23eab308' stroke-width='3'/><circle cx='100' cy='60' r='5' fill='%23ef4444'/></svg>"
  },
  {
    name: "Sewage Overflow",
    label: "Wastewater Sewer Breach (Valid)",
    isValidIssue: true,
    type: "Sewage" as IssueType,
    priority: "High" as PriorityLevel,
    description: "Sub-grade sanitary sewage line blockage causing pressurized discharge of blackwater through public manhole cover. High biohazard liquid pooling across pedestrian sidewalk.",
    rejectionReason: "",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23475569'/><ellipse cx='100' cy='130' rx='80' ry='30' fill='%231e293b'/><ellipse cx='100' cy='125' rx='75' ry='25' fill='%23064e3b' opacity='0.8'/><ellipse cx='100' cy='110' rx='50' ry='15' fill='%231e293b' stroke='%230f172a' stroke-width='4'/><path d='M80 110 Q 100 70 120 110' stroke='%2310b981' stroke-width='6' fill='none' opacity='0.7'/><path d='M90 110 Q 100 60 110 110' stroke='%23059669' stroke-width='4' fill='none'/><circle cx='85' cy='125' r='8' fill='%23047857'/><circle cx='115' cy='130' r='6' fill='%23047857'/></svg>"
  },
  {
    name: "Water Pipe Leakage",
    label: "Pressurized Water Main Burst (Valid)",
    isValidIssue: true,
    type: "Water" as IssueType,
    priority: "Medium" as PriorityLevel,
    description: "Municipal pressurized main water pipeline rupture. Continuous high-volume fresh water escape causing surface flooding, localized asphalt erosion, and severe drop in regional utility pressure.",
    rejectionReason: "",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23cbd5e1'/><rect x='0' y='85' width='200' height='30' fill='%2364748b'/><path d='M90 85 Q 100 40 110 85' stroke='%2338bdf8' stroke-width='8' fill='none'/><path d='M80 90 Q 100 20 120 90' stroke='%230ea5e9' stroke-width='5' fill='none'/><ellipse cx='100' cy='130' rx='60' ry='20' fill='%230284c7' opacity='0.6'/><ellipse cx='100' cy='125' rx='40' ry='12' fill='%230ea5e9' opacity='0.8'/></svg>"
  },
  {
    name: "Garbage Pileup",
    label: "Overflowing Public Refuse (Valid)",
    isValidIssue: true,
    type: "Other" as IssueType,
    priority: "Medium" as PriorityLevel,
    description: "Severe accumulation of uncollected domestic solid waste, commercial garbage bags, and discarded loose items on public pedestrian margin. Poses sanitation and pest attractant hazards.",
    rejectionReason: "",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23f1f5f9'/><rect x='40' y='80' width='50' height='80' rx='5' fill='%231e293b'/><rect x='35' y='70' width='60' height='15' rx='3' fill='%230f172a'/><circle cx='65' cy='120' r='12' fill='%23475569'/><path d='M90 120 C 110 110, 130 110, 150 120 C 160 130, 160 150, 150 160 C 120 170, 80 170, 90 120 Z' fill='%23451a03'/><path d='M100 130 C 110 125, 120 125, 130 130 C 135 135, 135 145, 130 150 Z' fill='%231e293b'/></svg>"
  },
  {
    name: "Active Fire Hazard",
    label: "Active Public Combustion (Valid)",
    isValidIssue: true,
    type: "Other" as IssueType,
    priority: "High" as PriorityLevel,
    description: "Active localized fire with visible thermal combustion, open flames, and thick black smoke on public property. Immediate safety danger and high risk of spreading to neighboring structures.",
    rejectionReason: "",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%230f172a'/><path d='M50 160 L150 160 L120 140 L80 140 Z' fill='%2378350f'/><path d='M70 150 C 70 100, 100 50, 100 50 C 100 50, 130 100, 130 150 Z' fill='%23ea580c'/><path d='M85 150 C 85 110, 100 80, 100 80 C 100 80, 115 110, 115 150 Z' fill='%23f59e0b'/><path d='M95 150 C 95 130, 100 110, 100 110 C 100 110, 105 130, 105 150 Z' fill='%23facc15'/></svg>"
  },
  {
    name: "No Problem Present",
    label: "Fully Compliant Public Space (Invalid)",
    isValidIssue: false,
    type: "Other" as IssueType,
    priority: "Low" as PriorityLevel,
    description: "REJECTED: No hazard found.",
    rejectionReason: "Uploaded photo displays a perfectly clean, safe, and unobstructed public recreation area with standard park fixtures in excellent condition. No municipal defects or public safety hazards are present.",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23bae6fd'/><rect x='0' y='140' width='200' height='60' fill='%2322c55e'/><rect x='40' y='100' width='120' height='10' rx='2' fill='%23b45309'/><rect x='60' y='110' width='10' height='30' fill='%2378350f'/><rect x='130' y='110' width='10' height='30' fill='%2378350f'/><circle cx='30' cy='40' r='15' fill='%23facc15'/></svg>"
  }
];

export default function AITrainingLab() {
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Form Training States
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [isValidIssue, setIsValidIssue] = useState<boolean>(true);
  const [issueType, setIssueType] = useState<IssueType>("Infra");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [description, setDescription] = useState<string>("");
  const [rejectionReason, setRejectionReason] = useState<string>("");

  useEffect(() => {
    loadCorrections();
  }, []);

  const loadCorrections = async () => {
    setIsLoading(true);
    try {
      const data = await getCorrections();
      setCorrections(data);
    } catch (err) {
      console.error("Failed to load corrections:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyPreset = (preset: typeof TRAINING_PRESETS[0]) => {
    setCustomImage(preset.image);
    setCustomFileName(preset.name);
    setIsValidIssue(preset.isValidIssue);
    setIssueType(preset.type);
    setPriority(preset.priority);
    setDescription(preset.description);
    setRejectionReason(preset.rejectionReason);
    
    setNotification(`PRESET "${preset.label.toUpperCase()}" STAMPED ON TRAINING SHEET`);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleInjectExemplar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImage) {
      alert("Please upload an image or select an active training preset first.");
      return;
    }

    if (isValidIssue && !description.trim()) {
      alert("Please fill in a typewriter description for valid issues.");
      return;
    }

    if (!isValidIssue && !rejectionReason.trim()) {
      alert("Please fill in a professional rejection reason for invalid issues.");
      return;
    }

    const correctionId = `CIV-CORR-${Date.now()}`;
    const mimeTypeMatch = customImage.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';

    const correction: Correction = {
      id: correctionId,
      image: customImage,
      mimeType,
      originalAnalysis: {
        isValidIssue: !isValidIssue, // Act as if the AI originally guessed opposite to train it properly
        rejectionReason: isValidIssue ? "AI failed to identify hazard" : "AI misclassified as hazard",
        type: isValidIssue ? "Other" : issueType,
        description: isValidIssue ? "REJECTED: No hazard found." : description,
        priority: isValidIssue ? "Low" : priority
      },
      correctedAnalysis: {
        isValidIssue,
        rejectionReason: isValidIssue ? "" : rejectionReason,
        type: isValidIssue ? issueType : "Other",
        description: isValidIssue ? description : "REJECTED: Unrelated photo.",
        priority: isValidIssue ? priority : "Low"
      },
      feedbackGiven: 'no', // Treated as corrected feedback
      timestamp: new Date().toISOString()
    };

    try {
      await addCorrection(correction);
      setNotification("EXEMPLAR INTEGRATED INTO ACTIVE FEW-SHOT COGNITIVE GRAPH!");
      setTimeout(() => setNotification(null), 5000);

      // Reset form
      setCustomImage(null);
      setCustomFileName(null);
      setDescription("");
      setRejectionReason("");
      
      // Reload
      await loadCorrections();
    } catch (err) {
      console.error("Failed to inject exemplar:", err);
      alert("Failed to inject exemplar to Firestore.");
    }
  };

  const handleDeleteExemplar = async (id: string) => {
    if (confirm("Are you sure you want to remove this exemplar from the training set?")) {
      try {
        await deleteCorrection(id);
        setNotification("EXEMPLAR DETACHED FROM COGNITIVE GRAPH");
        setTimeout(() => setNotification(null), 3000);
        await loadCorrections();
      } catch (err) {
        console.error("Failed to delete correction:", err);
      }
    }
  };

  const handlePreloadDefaults = async () => {
    try {
      setIsLoading(true);
      const promises = TRAINING_PRESETS.map((preset, idx) => {
        const correctionId = `CIV-CORR-PRESEED-${idx}-${Date.now()}`;
        return addCorrection({
          id: correctionId,
          image: preset.image,
          mimeType: 'image/svg+xml',
          originalAnalysis: {
            isValidIssue: !preset.isValidIssue,
            rejectionReason: preset.isValidIssue ? "AI originally missed" : "AI originally misclassified",
            type: preset.isValidIssue ? "Other" : preset.type,
            description: preset.isValidIssue ? "REJECTED: Unknown" : preset.description,
            priority: preset.isValidIssue ? "Low" : preset.priority
          },
          correctedAnalysis: {
            isValidIssue: preset.isValidIssue,
            rejectionReason: preset.isValidIssue ? "" : preset.rejectionReason,
            type: preset.isValidIssue ? preset.type : "Other",
            description: preset.isValidIssue ? preset.description : "REJECTED: Unrelated photo.",
            priority: preset.isValidIssue ? preset.priority : "Low"
          },
          feedbackGiven: 'no',
          timestamp: new Date(Date.now() - (3 - idx) * 60 * 1000).toISOString() // Stagger timestamps
        });
      });

      await Promise.all(promises);
      setNotification("COMPLIANCE EXAMPLES SEEDED INTO MUNICIPAL GRAPH!");
      setTimeout(() => setNotification(null), 4000);
      await loadCorrections();
    } catch (err) {
      console.error("Failed to seed default exemplars:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full animate-fade-in">
      {/* Left: AI Trainer Panel */}
      <section className="lg:col-span-7 paper-sheet p-8 md:p-10 border border-[#D1CDC0] relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#315271]"></div>

        {notification && (
          <div className="mb-6 p-4 bg-[#FFFDF5] border-2 border-dashed border-[#315271] text-[#315271] font-bold text-center rotate-1 animate-pulse font-mono text-xs">
            [SYSTEM LEDGER ACTION] {notification}
          </div>
        )}

        <header className="mb-6 text-center border-b-2 border-[#1b1b1c]/20 pb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Brain className="w-8 h-8 text-[#315271] animate-pulse" />
            <h2 className="font-serif text-3xl font-bold text-[#1b1b1c] tracking-tight">AI TRAINING LAB</h2>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1b1b1c]/60">
            Cognitive Few-Shot Tuning Console • Station 09
          </p>
        </header>

        {/* Informative Explanation of Few-Shot Tuning */}
        <div className="bg-[#ebf8ff] border border-blue-200 p-4 mb-6 rounded-sm">
          <div className="flex gap-2">
            <Info className="w-4 h-4 text-blue-800 flex-shrink-0 mt-0.5" />
            <div className="font-mono text-xs text-blue-900 leading-relaxed">
              <span className="font-bold">HOW COGNITIVE TRAINING WORKS:</span>
              <p className="mt-1">
                Rather than costly static fine-tuning, CIVICOS uses real-time 
                <strong> Cognitive Few-Shot Learning</strong>. The 3 most recently submitted exemplars below 
                are injected dynamically into Gemini's prompt context. By providing correct classifications, 
                you "teach" the AI's logical filter to give perfect assessments for both these and future issues.
              </p>
            </div>
          </div>
        </div>

        {/* Preset Library Selection */}
        <div className="mb-8">
          <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80 block">
            A. CHOOSE AN INTERACTIVE TRAINING PRESET
          </label>
          <div className="grid grid-cols-2 gap-3">
            {TRAINING_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="p-3 text-left bg-[#F5F2E9]/60 border border-[#D1CDC0] hover:bg-white hover:border-[#315271] hover:shadow-sm transition-all rounded-sm flex items-start gap-2 cursor-pointer group"
              >
                <div className="w-10 h-10 border border-[#cbd5e1] overflow-hidden flex-shrink-0 bg-white rounded-sm">
                  <img 
                    src={preset.image} 
                    alt={preset.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="font-mono text-[10px] overflow-hidden">
                  <p className="font-bold truncate text-[#1b1b1c] group-hover:text-[#315271]">{preset.name.toUpperCase()}</p>
                  <p className={`text-[8px] font-bold ${preset.isValidIssue ? 'text-[#2E5A27]' : 'text-red-800'}`}>
                    {preset.isValidIssue ? "VALID HAZARD" : "INVALID / NO HAZARD"}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Image Upload or Drag Area */}
        <form onSubmit={handleInjectExemplar} className="space-y-6">
          <div className="flex flex-col border-t border-[#D1CDC0] pt-6">
            <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
              B. TARGET COMPLIANCE IMAGE FOR TRAINING
            </label>
            
            <div className="border-2 border-dashed border-[#D1CDC0] p-6 flex flex-col items-center justify-center bg-[#F5F2E9]/40 relative rounded-sm min-h-[160px]">
              {customImage ? (
                <div className="text-center w-full max-w-[200px]">
                  <div className="w-32 h-32 mx-auto border border-[#D1CDC0] overflow-hidden shadow-md bg-white mb-2 relative">
                    <img 
                      src={customImage} 
                      alt="Compliance Training Preset" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCustomImage(null);
                        setCustomFileName(null);
                      }}
                      className="absolute top-1 right-1 bg-red-800 text-white p-1 shadow hover:bg-red-950 transition-colors cursor-pointer rounded-full"
                      title="Clear image"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-mono text-[9px] text-gray-500 uppercase truncate">{customFileName || 'UPLOADED_ASSET.PNG'}</p>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Upload className="w-10 h-10 text-[#1b1b1c]/40 mx-auto mb-2" />
                  <p className="font-mono text-xs text-[#1b1b1c]/70 font-bold mb-1">DRAG & DROP IMAGE HERE</p>
                  <p className="font-mono text-[9px] text-[#1b1b1c]/40 mb-3">OR CLICK BELOW TO UPLOAD MANUALLY</p>
                  <label className="px-3 py-1.5 bg-[#315271] text-white border border-[#315271] font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:bg-opacity-90 rounded-sm">
                    SELECT COMPLIANCE PHOTO
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Golden Standard Classification Parameters */}
          {customImage && (
            <div className="border-t border-[#D1CDC0] pt-6 space-y-6">
              <h4 className="font-serif text-sm font-bold uppercase text-[#1b1b1c] tracking-tight">
                C. DEFINE EXPECTED "GOLD-STANDARD" AI CLASSIFICATION
              </h4>

              {/* Is Valid Hazard Toggle */}
              <div className="bg-[#FFFDF5] border border-[#D1CDC0] p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="font-mono text-xs">
                  <p className="font-bold text-[#1b1b1c]">DOES THIS DEPICT A VALID CIVIC HAZARD / ISSUE?</p>
                  <p className="opacity-60 text-[9px]">Select NO to teach the AI to reject random, fake, or non-hazardous photos.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsValidIssue(true)}
                    className={`px-4 py-2 border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all ${
                      isValidIssue
                        ? 'bg-[#2E5A27] text-white border-[#2E5A27]'
                        : 'border-[#1b1b1c]/30 hover:bg-[#1b1b1c]/5'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    YES (VALID)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsValidIssue(false)}
                    className={`px-4 py-2 border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all ${
                      !isValidIssue
                        ? 'bg-red-800 text-white border-red-800'
                        : 'border-[#1b1b1c]/30 hover:bg-[#1b1b1c]/5'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    NO (REJECT)
                  </button>
                </div>
              </div>

              {isValidIssue ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                  <div className="flex flex-col">
                    <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                      EXPECTED CLASSIFICATION
                    </label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value as IssueType)}
                      className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1 h-10 cursor-pointer text-[#1b1b1c]"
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
                      EXPECTED PRIORITY LEVEL
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                      className="bg-transparent border-0 border-b-2 border-[#D1CDC0] font-mono text-sm focus:ring-0 focus:border-[#315271] p-1 h-10 cursor-pointer text-[#1b1b1c]"
                    >
                      <option value="High">HIGH (DANGEROUS / CRITICAL)</option>
                      <option value="Medium">MEDIUM (STABLE / REPAIR ACTION)</option>
                      <option value="Low">LOW (ATTENTION / MONITOR)</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {/* Lined Notebook Paper for descriptions */}
              <div className="flex flex-col">
                <label className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#1b1b1c]/80">
                  {isValidIssue 
                    ? "EXPECTED MODEL TEXT / COMPLIANCE STATEMENT" 
                    : "EXPECTED REJECTION REASON (TYPEWRITER COMPATIBLE)"}
                </label>
                <div className="paper-sheet bg-[#FFFDF5] p-5 border border-[#D1CDC0] min-h-[140px] relative rounded-sm">
                  <div 
                    className="absolute inset-0 pointer-events-none opacity-15" 
                    style={{ 
                      backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, #000 24px)' 
                    }}
                  ></div>
                  
                  {isValidIssue ? (
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required={isValidIssue}
                      rows={4}
                      className="handwritten w-full h-full bg-transparent border-none focus:ring-0 text-xl leading-[24px] resize-none relative z-10 text-[#1b1b1c]"
                      placeholder="e.g. Visual evidence confirms deep structural road fatigue on public motorway. Active loose debris requires leveling."
                    ></textarea>
                  ) : (
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      required={!isValidIssue}
                      rows={4}
                      className="handwritten w-full h-full bg-transparent border-none focus:ring-0 text-xl leading-[24px] resize-none relative z-10 text-[#1b1b1c]"
                      placeholder="e.g. Uploaded photo displays an indoor pet/cat rather than a public municipal hazard. Record cannot be compiled."
                    ></textarea>
                  )}
                </div>
              </div>

              {/* Submit Training Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="ink-stamp stamp-urgent text-base font-black bg-white border-2 border-[#315271] shadow-md cursor-pointer !opacity-100 !rotate-0 uppercase px-6 py-2.5 text-[#315271] tracking-widest flex items-center gap-2 hover:scale-[1.03] active:translate-y-0.5 transition-all"
                >
                  <Sparkles className="w-5 h-5 text-[#315271]" />
                  DEPLOY EXEMPLAR TO AI
                </button>
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Right: Active Cognitive Graph */}
      <section className="lg:col-span-5 flex flex-col gap-6">
        <div className="mb-2 flex items-center justify-between border-b-2 border-[#315271] pb-2">
          <h3 className="font-serif text-xl font-bold uppercase text-[#315271] tracking-tight">COGNITIVE GRAPH</h3>
          <div className="font-mono text-xs font-bold text-[#1b1b1c]/60 uppercase">
            ACTIVE EXAMPLES: {corrections.length.toString().padStart(2, '0')}
          </div>
        </div>

        {/* Action button to load presets to help user */}
        {corrections.length === 0 && (
          <div className="paper-sheet p-6 bg-[#FFFDF5] border border-dashed border-[#cbd5e1] text-center rounded-sm space-y-4">
            <HelpCircle className="w-10 h-10 text-amber-700/60 mx-auto" />
            <div className="space-y-1 font-mono text-xs text-[#1b1b1c]/80 leading-relaxed">
              <p className="font-bold">MUNICIPAL TRAINING GRAPH EMPTY</p>
              <p>No custom dynamic exemplars exist in Firestore. Seed the Compliance defaults to activate few-shot learning immediately!</p>
            </div>
            <button
              onClick={handlePreloadDefaults}
              className="px-4 py-2 border-2 border-amber-800 text-amber-800 font-mono text-[10px] font-bold uppercase hover:bg-amber-800 hover:text-white transition-colors cursor-pointer rounded-sm"
            >
              PRE-SEED 6 STANDARD COMPLIANCE EXAMPLES
            </button>
          </div>
        )}

        <div className="space-y-4 relative py-1">
          {corrections.map((corr, idx) => {
            const rotClass = idx % 2 === 0 ? '-rotate-0.5' : 'rotate-0.5';
            const expected = corr.correctedAnalysis;
            const isFewShotLive = idx < 3; // The 3 most recent are fed into Gemini 3.5 Flash context

            return (
              <div 
                key={corr.id}
                className={`paper-sheet bg-white border border-[#cbd5e1] p-4 shadow-sm relative transition-all hover:shadow-md ${rotClass} rounded-sm`}
              >
                {/* Visual marker indicating if this item is in the 3 active few-shot prompt context */}
                {isFewShotLive ? (
                  <div className="absolute top-3 right-3 bg-[#E6F4EA] border border-[#2E5A27]/20 text-[#2E5A27] font-mono text-[7px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm tracking-wider flex items-center gap-1 shadow-sm">
                    <Sparkles className="w-2 h-2 text-[#2E5A27]" />
                    ACTIVE FEW-SHOT CONTEXT [LATEST 3]
                  </div>
                ) : (
                  <div className="absolute top-3 right-3 bg-gray-100 text-gray-500 font-mono text-[7px] font-bold uppercase px-1.5 py-0.5 rounded-sm">
                    ARCHIVED TRAINING HISTORIC
                  </div>
                )}

                <div className="flex gap-3">
                  <div className="w-14 h-14 border border-[#cbd5e1] overflow-hidden flex-shrink-0 bg-gray-50 rounded-sm shadow-inner">
                    <img 
                      src={corr.image} 
                      alt="Exemplar thumbnail" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="font-mono text-[10px] flex-grow leading-tight space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[8px] font-bold uppercase px-1 py-0.5 rounded-sm text-white ${
                        expected.isValidIssue ? 'bg-[#2E5A27]' : 'bg-red-800'
                      }`}>
                        {expected.isValidIssue ? "VALID HAZARD" : "REJECTED PHOTO"}
                      </span>
                      
                      {expected.isValidIssue && (
                        <>
                          <span className="bg-gray-100 text-gray-700 px-1 py-0.5 rounded-sm font-bold text-[8px] uppercase">
                            {expected.type}
                          </span>
                          <span className={`px-1 py-0.5 rounded-sm font-bold text-[8px] uppercase ${
                            expected.priority === 'High' ? 'bg-red-100 text-red-800' : expected.priority === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {expected.priority}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-[9px] text-[#1b1b1c]/90 bg-[#FFFDF5] p-1.5 border border-[#cbd5e1]/50 rounded-sm font-mono whitespace-pre-line leading-normal italic">
                      "{expected.isValidIssue ? expected.description : expected.rejectionReason}"
                    </p>

                    <div className="flex justify-between items-center text-[8px] text-[#1b1b1c]/40 pt-1">
                      <span>STAMPED: {new Date(corr.timestamp).toLocaleString()}</span>
                      <button
                        onClick={() => handleDeleteExemplar(corr.id)}
                        className="text-red-800 hover:text-red-950 font-bold uppercase tracking-wider cursor-pointer hover:bg-red-50 p-1 rounded-sm transition-colors flex items-center gap-0.5"
                        title="Remove exemplar"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                        DELETE
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {corrections.length > 0 && (
          <div className="text-center font-mono text-[8px] text-[#1b1b1c]/40 uppercase tracking-widest mt-2">
            * EXEMPLARS SORTED CHRONOLOGICALLY BY TARGET TIMESTAMP
          </div>
        )}
      </section>
    </div>
  );
}
