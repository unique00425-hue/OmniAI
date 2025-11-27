import React, { useState, useRef } from 'react';
import { Code, Play, Loader2, Maximize2, Download, PenTool, Layout, Paperclip, X, FileText, Zap, CheckCircle, Sparkles, AlertCircle, Trash2, FileImage, BoxSelect } from 'lucide-react';
import { generateWebComponent, generateAnalysis, generateBlueprint } from '../services/geminiService';

interface BuilderProps {
  type: 'LANDING' | 'APP' | 'SAAS' | 'SOFTWARE' | 'PM';
  title: string;
  placeholder: string;
  accentColor: string;
}

interface FileAttachment {
  id: string;
  file: File;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
  errorMsg?: string;
}

export const Builder: React.FC<BuilderProps> = ({ type, title, placeholder, accentColor }) => {
  const [prompt, setPrompt] = useState('');
  const [vibeCode, setVibeCode] = useState('');
  const [code, setCode] = useState('');
  
  // Enhanced file state
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'INPUT' | 'ANALYZING' | 'REVIEW' | 'BLUEPRINTING' | 'GENERATING' | 'COMPLETE'>('INPUT');
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [mobileTab, setMobileTab] = useState<'prompt' | 'result'>('prompt');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derived state for valid files to be sent to API
  const validFiles = attachments.filter(a => a.status === 'complete').map(a => a.file);
  const isUploading = attachments.some(a => a.status === 'uploading');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      const newAttachments: FileAttachment[] = newFiles.map(file => ({
        id: Math.random().toString(36).substring(7),
        file: file as File,
        progress: 0,
        status: 'uploading'
      }));

      setAttachments(prev => [...prev, ...newAttachments]);

      // Simulate upload process for each file
      newAttachments.forEach(attachment => {
        simulateUpload(attachment);
      });
      
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const simulateUpload = (attachment: FileAttachment) => {
    // Validation logic (e.g., max size 10MB)
    if (attachment.file.size > 10 * 1024 * 1024) {
      setAttachments(prev => prev.map(a => 
        a.id === attachment.id 
          ? { ...a, status: 'error', progress: 0, errorMsg: 'File too large (>10MB)' } 
          : a
      ));
      return;
    }

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 20 + 10; // Random increment
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setAttachments(prev => prev.map(a => 
          a.id === attachment.id ? { ...a, status: 'complete', progress: 100 } : a
        ));
      } else {
        setAttachments(prev => prev.map(a => 
          a.id === attachment.id ? { ...a, progress: currentProgress } : a
        ));
      }
    }, 150);
  };

  const removeFile = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const clearAllFiles = () => {
    setAttachments([]);
  };

  const getFullPrompt = () => {
    let final = prompt;
    if (vibeCode.trim()) {
      final += `\n\n[VIBE CODE / STYLE PREFERENCES]:\n${vibeCode}`;
    }
    return final;
  };

  const handleAnalyze = async () => {
    const fullPrompt = getFullPrompt();
    if ((!fullPrompt.trim() && validFiles.length === 0) || isUploading) return;
    setLoading(true);
    setStep('ANALYZING');
    setBlueprint(null); // Reset blueprint on new analysis
    
    try {
      const plan = await generateAnalysis(fullPrompt, validFiles);
      setAnalysis(plan);
      setStep('REVIEW');
    } catch (err) {
      console.error(err);
      setStep('INPUT');
    } finally {
      setLoading(false);
    }
  };

  const handleBlueprint = async () => {
    if (!analysis) return;
    setLoading(true);
    setStep('BLUEPRINTING');
    
    try {
      const fullPrompt = getFullPrompt();
      const bp = await generateBlueprint(fullPrompt, analysis);
      setBlueprint(bp);
      setStep('REVIEW');
    } catch (err) {
      console.error("Blueprint failed", err);
      setStep('REVIEW');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (useContext: boolean = false) => {
    const fullPrompt = getFullPrompt();
    if ((!fullPrompt.trim() && validFiles.length === 0) || isUploading) return;
    setLoading(true);
    setStep('GENERATING');
    setMobileTab('result'); 
    
    try {
      // Pass both analysis and blueprint if useContext is true
      const generatedCode = await generateWebComponent(
        fullPrompt, 
        type, 
        validFiles, 
        useContext && analysis ? analysis : undefined,
        useContext && blueprint ? blueprint : undefined
      );
      setCode(generatedCode);
      setViewMode('preview');
      setStep('COMPLETE');
    } catch (err) {
      console.error(err);
      setStep(analysis ? 'REVIEW' : 'INPUT');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type.toLowerCase()}_generated.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getAccentClasses = () => {
    switch (type) {
      case 'LANDING': return 'bg-purple-500 hover:bg-purple-600 shadow-purple-500/20 text-purple-400';
      case 'APP': return 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20 text-blue-400';
      case 'SAAS': return 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20 text-orange-400';
      case 'SOFTWARE': return 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-500/20 text-indigo-400';
      case 'PM': return 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-amber-400';
      default: return 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20 text-blue-400';
    }
  };

  const accentBase = getAccentClasses().split(' ')[0].replace('bg-', 'text-').replace('500', '400');

  return (
    <div className="flex flex-col h-full p-4 md:p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4 flex-none">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white mb-1">{title}</h2>
          <p className="text-slate-400 text-xs md:text-sm line-clamp-1 md:line-clamp-none">Describe your requirements, attach docs/images, and let AI generate the code.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto justify-end">
           {code && (
            <>
              <button 
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${viewMode === 'preview' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <Play size={14} className="inline mr-1" /> <span className="hidden sm:inline">Preview</span>
              </button>
              <button 
                onClick={() => setViewMode('code')}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${viewMode === 'code' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <Code size={14} className="inline mr-1" /> <span className="hidden sm:inline">Code</span>
              </button>
              <button 
                onClick={handleDownload}
                className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-400 hover:text-white transition-colors bg-slate-800 border border-slate-700"
                title="Download HTML"
              >
                <Download size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex lg:hidden mb-4 bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0">
        <button
          onClick={() => setMobileTab('prompt')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mobileTab === 'prompt' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <PenTool size={16} /> Editor
        </button>
        <button
          onClick={() => setMobileTab('result')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mobileTab === 'result' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Layout size={16} /> Preview
        </button>
      </div>

      {/* Main Layout - Split on Desktop, Stacked/Tabbed on Mobile */}
      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden relative min-h-0">
        
        {/* Input Panel */}
        <div className={`w-full lg:w-1/3 flex-col gap-4 h-full flex-none lg:flex ${mobileTab === 'prompt' ? 'flex' : 'hidden'} overflow-y-auto`}>
          
          {/* Editor Box */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col shadow-sm shrink-0">
            <label className="text-sm font-medium text-slate-300 mb-2 flex justify-between items-center">
              Prompt & Context
              <span className="text-xs text-slate-500 font-normal">Functionality description</span>
            </label>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={placeholder}
              disabled={step === 'ANALYZING' || step === 'BLUEPRINTING' || step === 'GENERATING'}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-slate-200 text-sm md:text-base focus:outline-none focus:border-slate-500 resize-none mb-4 min-h-[120px]"
            />

            {/* Optional Vibe Code Input for Software Developer */}
            {type === 'SOFTWARE' && (
              <div className="mb-4 animate-in fade-in slide-in-from-top-2">
                <label className="text-sm font-medium text-indigo-300 mb-2 flex items-center gap-2">
                  <Sparkles size={14} /> Vibe Code / Style
                </label>
                <textarea
                  value={vibeCode}
                  onChange={(e) => setVibeCode(e.target.value)}
                  placeholder="// Paste example code patterns, style guides, or 'vibe code' constraints you want the AI to follow..."
                  disabled={step === 'ANALYZING' || step === 'BLUEPRINTING' || step === 'GENERATING'}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-400 font-mono text-xs focus:outline-none focus:border-indigo-500 resize-none h-[100px]"
                />
              </div>
            )}

            {/* File Attachments */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Attachments</span>
                 {attachments.length > 0 && (
                   <button 
                     onClick={clearAllFiles}
                     className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                   >
                     <Trash2 size={12} /> Clear All
                   </button>
                 )}
              </div>

               <div className="space-y-2 mb-2">
                {attachments.map((att) => (
                  <div 
                    key={att.id} 
                    className={`bg-slate-900 border rounded-md p-2 relative overflow-hidden ${
                      att.status === 'error' ? 'border-red-500/50' : 'border-slate-700'
                    }`}
                  >
                     <div className="flex items-center gap-3 relative z-10">
                        <div className={`p-1.5 rounded shrink-0 ${att.status === 'error' ? 'bg-red-500/20' : 'bg-slate-800'}`}>
                           {att.status === 'error' ? (
                             <AlertCircle size={14} className="text-red-400"/>
                           ) : att.file.type.includes('image') ? (
                             <FileImage size={14} className="text-blue-400"/>
                           ) : (
                             <FileText size={14} className="text-orange-400"/>
                           )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-200 truncate block max-w-[180px]">{att.file.name}</span>
                            <button onClick={() => removeFile(att.id)} className="text-slate-500 hover:text-red-400 shrink-0 ml-2">
                              <X size={14} />
                            </button>
                          </div>
                          {att.status === 'error' ? (
                            <span className="text-[10px] text-red-400 block truncate">{att.errorMsg || 'Upload failed'}</span>
                          ) : (
                             <span className="text-[10px] text-slate-500 block">
                               {(att.file.size / 1024).toFixed(1)} KB
                             </span>
                          )}
                        </div>
                     </div>

                     {/* Progress Bar */}
                     {att.status !== 'error' && (
                       <div 
                          className="absolute bottom-0 left-0 h-0.5 bg-emerald-500 transition-all duration-150" 
                          style={{ width: `${att.progress}%`, opacity: att.status === 'complete' ? 0 : 1 }}
                       />
                     )}
                  </div>
                ))}
               </div>

               <input 
                 type="file" 
                 multiple 
                 accept="image/*,.pdf" 
                 className="hidden" 
                 ref={fileInputRef}
                 onChange={handleFileSelect}
               />
               <button 
                 onClick={() => fileInputRef.current?.click()}
                 disabled={step === 'ANALYZING' || step === 'BLUEPRINTING' || step === 'GENERATING'}
                 className="w-full border border-dashed border-slate-700 bg-slate-800/30 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors py-3 rounded-lg flex items-center justify-center gap-2 text-xs uppercase tracking-wide"
               >
                 <Paperclip size={14} /> Add Context Files
               </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-auto">
              <button
                onClick={handleAnalyze}
                disabled={loading || isUploading || (!prompt.trim() && validFiles.length === 0)}
                className="flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 text-slate-200 bg-slate-700 hover:bg-slate-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-slate-600"
              >
                {step === 'ANALYZING' ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                Analyze & Plan
              </button>

              <button
                onClick={() => handleGenerate(false)}
                disabled={loading || isUploading || (!prompt.trim() && validFiles.length === 0)}
                className={`flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 text-white transition-all shadow-lg active:scale-[0.98] ${getAccentClasses().split(' ')[0]} ${loading || isUploading ? 'opacity-70 cursor-wait' : ''}`}
              >
                {step === 'GENERATING' ? <Loader2 className="animate-spin" size={18} /> : 'Generate Now'}
              </button>
            </div>
          </div>
          
          {/* Analysis Result */}
          {analysis && step !== 'INPUT' && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 pb-20 md:pb-0">
              {/* Analysis Card */}
              <div className="bg-slate-800/80 border border-indigo-500/30 rounded-xl p-4 flex flex-col shrink-0">
                 <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2">
                      <Zap size={16} /> AI Analysis & Plan
                    </h3>
                    <span className="text-xs bg-indigo-500/10 text-indigo-300 px-2 py-1 rounded">Step 1</span>
                 </div>
                 <div className="bg-slate-900/50 rounded p-3 text-xs md:text-sm text-slate-300 font-mono whitespace-pre-wrap max-h-[200px] overflow-y-auto custom-scrollbar border border-slate-700 mb-4">
                   {analysis}
                 </div>
                 
                 {/* Optional Blue Guide Action for Software Developer */}
                 {type === 'SOFTWARE' && !blueprint && (
                    <button
                      onClick={handleBlueprint}
                      disabled={loading}
                      className="w-full mb-2 py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 text-slate-300 bg-slate-700/50 hover:bg-slate-700 border border-dashed border-slate-600 hover:border-indigo-400 transition-all text-xs uppercase tracking-wide"
                    >
                      {step === 'BLUEPRINTING' ? <Loader2 className="animate-spin" size={14} /> : <BoxSelect size={14} />}
                      Sketch Blue Guide (Visual Script)
                    </button>
                 )}

                 {!blueprint && (
                   <button
                      onClick={() => handleGenerate(true)}
                      disabled={loading}
                      className="w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all"
                   >
                     <CheckCircle size={18} /> Confirm & Generate Code
                   </button>
                 )}
              </div>

              {/* Blue Guide / Blueprint Result */}
              {blueprint && (
                 <div className="bg-slate-800/80 border border-cyan-500/30 rounded-xl p-4 flex flex-col shrink-0 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                          <BoxSelect size={16} /> Blue Guide / Visual Script
                        </h3>
                        <span className="text-xs bg-cyan-500/10 text-cyan-300 px-2 py-1 rounded">Step 2</span>
                    </div>
                    <div className="bg-slate-950 rounded p-3 text-[10px] md:text-xs text-cyan-100 font-mono whitespace-pre-wrap max-h-[300px] overflow-y-auto custom-scrollbar border border-slate-700 mb-4 shadow-inner">
                      {blueprint}
                    </div>
                    <button
                        onClick={() => handleGenerate(true)}
                        disabled={loading}
                        className="w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 text-white bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-500/20 transition-all"
                    >
                      <CheckCircle size={18} /> Approve Guide & Generate Code
                    </button>
                 </div>
              )}
            </div>
          )}

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 hidden md:block shrink-0">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Capabilities</h4>
            <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
              <li>Upload screenshots to clone designs.</li>
              <li>Attach PDFs for requirements.</li>
              <li>Use "Analyze" to verify architecture before coding.</li>
            </ul>
          </div>
        </div>

        {/* Output Panel */}
        <div className={`w-full lg:w-2/3 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col relative h-full flex-none lg:flex ${mobileTab === 'result' ? 'flex' : 'hidden'}`}>
          {!code && !loading && (
            <div className="absolute inset-0 flex items-center justify-center flex-col text-slate-600 p-6 text-center">
              <Maximize2 size={48} className="mb-4 opacity-20" />
              <p>Your generated preview will appear here.</p>
              <p className="text-sm mt-2 opacity-50 lg:hidden">Switch to the Editor tab to start.</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center flex-col bg-slate-900/80 z-20 backdrop-blur-sm">
              <Loader2 size={48} className={`animate-spin mb-4 ${accentBase}`} />
              <p className="text-slate-300 animate-pulse">
                {step === 'ANALYZING' ? 'Analyzing resources...' : 
                 step === 'BLUEPRINTING' ? 'Sketching Visual Blue Guide...' :
                 'Constructing application...'}
              </p>
            </div>
          )}

          {viewMode === 'preview' ? (
            <div className="flex-1 bg-white w-full h-full">
               <iframe
                srcDoc={code}
                title="Preview"
                className="w-full h-full border-none"
                sandbox="allow-scripts"
              />
            </div>
          ) : (
            <div className="flex-1 bg-slate-950 p-4 overflow-auto custom-scrollbar">
              <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-words">
                {code}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};