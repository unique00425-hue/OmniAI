import React, { useState } from 'react';
import { Upload, Copy, Check, Loader2, Image as ImageIcon } from 'lucide-react';
import { extractTextFromImage } from '../services/geminiService';

export const Extractor: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult('');
    }
  };

  const handleExtract = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const text = await extractTextFromImage(file);
      setResult(text);
    } catch (err) {
      setResult("Error extracting text. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto h-full overflow-y-auto">
      <div className="mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-2 flex items-center gap-2">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <ImageIcon className="text-emerald-400" size={24} />
          </div>
          Image Text Extractor
        </h2>
        <p className="text-slate-400 text-sm md:text-base">Upload an image to extract text using Gemini Vision AI.</p>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 md:gap-8 pb-20 lg:pb-0 lg:h-[calc(100%-6rem)]">
        {/* Upload Section */}
        <div className="flex flex-col gap-4 flex-shrink-0">
          <div className="flex-1 min-h-[250px] border-2 border-dashed border-slate-700 bg-slate-800/30 rounded-xl flex flex-col items-center justify-center p-4 md:p-8 transition-colors hover:border-emerald-500/50 hover:bg-slate-800/50 relative overflow-hidden group">
            <input 
              type="file" 
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            
            {preview ? (
              <img 
                src={preview} 
                alt="Preview" 
                className="max-w-full max-h-[300px] md:max-h-[400px] rounded-lg shadow-xl object-contain"
              />
            ) : (
              <>
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="text-slate-400" size={24} />
                </div>
                <p className="text-slate-300 font-medium text-center">Click or Drag to Upload Image</p>
                <p className="text-slate-500 text-sm mt-2">Supports JPG, PNG, WEBP</p>
              </>
            )}
          </div>

          <button
            onClick={handleExtract}
            disabled={!file || loading}
            className={`w-full py-3 px-6 rounded-lg font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
              !file || loading
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Processing...
              </>
            ) : (
              <>
                Extract Text
              </>
            )}
          </button>
        </div>

        {/* Result Section */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl flex flex-col overflow-hidden h-[400px] lg:h-auto">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
            <span className="text-sm font-medium text-slate-400">Extracted Content</span>
            {result && (
              <button 
                onClick={handleCopy}
                className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
            )}
          </div>
          <div className="flex-1 p-4 md:p-6 overflow-auto bg-slate-900/30">
            {result ? (
              <p className="whitespace-pre-wrap text-slate-300 leading-relaxed font-mono text-xs md:text-sm">
                {result}
              </p>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 italic text-sm">
                Extracted text will appear here...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};