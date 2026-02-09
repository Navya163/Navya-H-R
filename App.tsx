
import React, { useState, useCallback, useRef } from 'react';
import Header from './components/Header';
import ImageDropzone from './components/ImageDropzone';
import { editImageWithGemini } from './services/geminiService';
import { ImageHistoryItem, ProcessingState } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({
    isProcessing: false,
    status: '',
    error: null
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  const handleImageSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginalImage(e.target?.result as string);
      setMimeType(file.type);
      setEditedImage(null);
      setProcessing(prev => ({ ...prev, error: null }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleEdit = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt;
    if (!originalImage || !finalPrompt.trim()) return;

    setProcessing({
      isProcessing: true,
      status: 'Generating your masterpiece...',
      error: null
    });

    try {
      const result = await editImageWithGemini(originalImage, mimeType, finalPrompt);
      setEditedImage(result);
      
      const newItem: ImageHistoryItem = {
        id: Date.now().toString(),
        originalUrl: originalImage,
        editedUrl: result,
        prompt: finalPrompt,
        timestamp: Date.now()
      };
      setHistory(prev => [newItem, ...prev]);
      setProcessing(prev => ({ ...prev, isProcessing: false, status: '' }));
      
      // Clear manual prompt if we used it
      if (!customPrompt) setPrompt('');
    } catch (err: any) {
      setProcessing({
        isProcessing: false,
        status: '',
        error: err.message || 'Something went wrong. Please try again.'
      });
    }
  };

  const quickActions = [
    { label: 'Remove Background', icon: '✨', prompt: 'Remove the background and make it pure white with professional studio lighting.' },
    { label: 'Add Shadow', icon: '🌑', prompt: 'Add a realistic, soft drop shadow beneath the product to ground it.' },
    { label: 'Clean Reflections', icon: '💎', prompt: 'Clean up all messy reflections and imperfections on the product surface.' },
    { label: 'Sunset Vibes', icon: '🌅', prompt: 'Change the background to a soft, out-of-focus warm sunset beach scene.' },
    { label: 'Cyberpunk', icon: '🌌', prompt: 'Add neon lighting accents and a futuristic tech-inspired background.' },
    { label: 'Minimalist Studio', icon: '🏢', prompt: 'Place the product in a minimalist high-end architectural studio setting.' }
  ];

  const reset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setPrompt('');
    setProcessing({ isProcessing: false, status: '', error: null });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {!originalImage ? (
          <div className="flex flex-col items-center justify-center py-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 text-center mb-4 tracking-tight">
              Professional product photos <br /> 
              <span className="text-indigo-600">just by talking to them.</span>
            </h1>
            <p className="text-lg text-slate-600 text-center max-w-2xl mb-12">
              The world's first AI-powered photo studio that understands your creative vision. 
              No filters, no brushes. Just instructions.
            </p>
            <div className="w-full max-w-3xl">
              <ImageDropzone onImageSelect={handleImageSelect} />
            </div>
            
            <div className="mt-20 w-full">
              <h3 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-widest mb-8">Trusted by digital creators</h3>
              <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale">
                <div className="flex items-center font-bold text-xl text-slate-800">Shopify</div>
                <div className="flex items-center font-bold text-xl text-slate-800">WooCommerce</div>
                <div className="flex items-center font-bold text-xl text-slate-800">Etsy</div>
                <div className="flex items-center font-bold text-xl text-slate-800">eBay</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
            {/* Editor Side */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl p-4 shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden min-h-[500px] flex flex-col">
                <div className="flex items-center justify-between mb-4 px-2">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setEditedImage(null)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!editedImage ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      Original
                    </button>
                    {editedImage && (
                      <button 
                        onClick={() => setEditedImage(editedImage)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${editedImage ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                      >
                        Edited
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={reset} className="p-2 text-slate-400 hover:text-slate-600 transition-colors" title="Start Over">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                    </button>
                    {editedImage && (
                      <a 
                        href={editedImage} 
                        download="edited_product.png"
                        className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-slate-800"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Download
                      </a>
                    )}
                  </div>
                </div>

                <div className="relative flex-grow bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100 group">
                  <img 
                    src={editedImage || originalImage} 
                    className={`max-w-full max-h-[600px] object-contain transition-opacity duration-300 ${processing.isProcessing ? 'opacity-50 blur-sm' : 'opacity-100'}`}
                    alt="Preview"
                  />
                  
                  {processing.isProcessing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/20 backdrop-blur-sm">
                      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="font-semibold text-indigo-900 drop-shadow-sm">{processing.status}</p>
                    </div>
                  )}

                  {processing.error && (
                    <div className="absolute inset-x-0 bottom-0 m-4 p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3 animate-in slide-in-from-bottom-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="text-red-500 w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      <div>
                        <p className="font-bold text-red-800 text-sm">Action failed</p>
                        <p className="text-red-700 text-xs">{processing.error}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* History Bar */}
              {history.length > 0 && (
                <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <h3 className="font-semibold text-slate-800 mb-4">Recents</h3>
                  <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                    {history.map(item => (
                      <button 
                        key={item.id}
                        onClick={() => { setEditedImage(item.editedUrl); setOriginalImage(item.originalUrl); }}
                        className="flex-shrink-0 w-24 group"
                      >
                        <div className="w-24 h-24 rounded-2xl bg-slate-100 overflow-hidden border-2 border-transparent hover:border-indigo-600 transition-all shadow-sm">
                          <img src={item.editedUrl} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-[10px] mt-2 text-slate-500 line-clamp-2 leading-tight group-hover:text-slate-900">{item.prompt}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-24">
                <div className="mb-6">
                  <h3 className="font-bold text-slate-900 text-lg mb-1">Editor Console</h3>
                  <p className="text-sm text-slate-500">Describe what you want to change.</p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g. Remove the background and put it on a luxury marble desk with warm lighting..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none min-h-[120px]"
                    />
                    <button
                      onClick={() => handleEdit()}
                      disabled={!prompt.trim() || processing.isProcessing}
                      className="absolute bottom-3 right-3 bg-indigo-600 text-white p-2 rounded-xl disabled:opacity-50 disabled:bg-slate-400 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Enhancements</p>
                    <div className="grid grid-cols-2 gap-2">
                      {quickActions.map((action) => (
                        <button
                          key={action.label}
                          onClick={() => handleEdit(action.prompt)}
                          disabled={processing.isProcessing}
                          className="flex items-center gap-2 p-3 text-left bg-slate-50 hover:bg-indigo-50 rounded-2xl border border-slate-200 hover:border-indigo-200 transition-all group disabled:opacity-50"
                        >
                          <span className="text-lg group-hover:scale-125 transition-transform">{action.icon}</span>
                          <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-700">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                  <div className="flex gap-3">
                    <div className="text-amber-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-normal">
                      <strong>Pro Tip:</strong> For best results, mention the environment, lighting style (e.g., "dramatic", "soft"), and focal point.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Persistent Call to Action */}
      {!originalImage && (
        <footer className="bg-slate-900 py-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-white text-3xl font-bold mb-4">Ready to elevate your brand?</h2>
            <p className="text-slate-400 mb-8 max-w-xl mx-auto">Join 10,000+ sellers who use ProductEdit AI to turn simple snapshots into premium assets.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-indigo-600 text-white px-8 py-4 rounded-full font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20">
                Start Free Trial
              </button>
              <button className="bg-white/10 text-white border border-white/20 px-8 py-4 rounded-full font-bold hover:bg-white/20 transition-all backdrop-blur-sm">
                View Enterprise Solutions
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
