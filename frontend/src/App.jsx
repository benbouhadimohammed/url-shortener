import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import SlicedWaves from './SlicedWaves';

export default function App() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [status, setStatus] = useState('idle'); 
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('shorten');

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
  const displayDomain = BACKEND_URL.replace(/^https?:\/\//, '');

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('url_history') || '[]');
    setHistory(saved);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setShortUrl('');
    setErrorMsg('');

    let formattedUrl = originalUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          originalUrl: formattedUrl,
          customAlias: customAlias.trim() || undefined 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate short link.');
      }

      const generatedLink = `${BACKEND_URL}/${data.shortCode}`;
      setShortUrl(generatedLink);
      setStatus('success');
      setClicks(data.clicks || 0);

      const newEntry = { original: formattedUrl, short: generatedLink, clicks: data.clicks || 0, date: new Date().toLocaleDateString() };
      const updatedHistory = [newEntry, ...history].slice(0, 5);
      setHistory(updatedHistory);
      localStorage.setItem('url_history', JSON.stringify(updatedHistory));
      
      setOriginalUrl('');
      setCustomAlias('');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans relative overflow-x-hidden">
      
      {/* Background SlicedWaves Component */}
      <div className="absolute inset-0 w-full h-full pointer-events-auto overflow-hidden z-0">
        <SlicedWaves
          color1="#1a1b19"
          color2="#1d1831"
          color3="#1e1c1c"
          columns={14}
          rows={8}
          barThickness={0.1}
          speed={0.35}
          travel={0.7}
          waveSpread={0.9}
          rowOffset={1}
          softness={0.05}
          glow={0}
          brightness={1}
          contrast={1}
          opacity={0.5}
          orientation="horizontal"
          alternate={false}
          mouseInteraction
          mouseStrength={1}
          mouseRadius={0.3}
          grain
          grainIntensity={0.05}
        />
      </div>
     
      {/* Main Content Container (z-10 ensures it floats above the background waves) */}
      <div className="max-w-[1100px] mx-auto p-6 md:p-8 relative z-10 min-h-screen flex flex-col">
        {/* Navigation Header */}
        <header className="flex flex-col sm:flex-row justify-between items-center pb-6 border-b border-white/10 mb-8 gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              NexURL <span className="text-xs bg-[#00f2fe]/15 text-[#00f2fe] px-2.5 py-1 rounded-full border border-[#00f2fe]/30 font-semibold ml-2">PRO</span>
            </h2>
          </div>
          <div className="flex bg-[#121826]/80 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg">
            <button 
              className={`px-5 py-2 font-semibold rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeTab === 'shorten' ? 'bg-[#1a2236] text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('shorten')}
            >
              Shortener
            </button>
            <button 
              className={`px-5 py-2 font-semibold rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                activeTab === 'analytics' ? 'bg-[#1a2236] text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('analytics')}
            >
              Analytics & History
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">
          {activeTab === 'shorten' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Input Panel */}
              <div className="lg:col-span-7 bg-[#121826]/85 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-1">Create Short Link</h3>
                  <p className="text-slate-400 text-sm">Paste a long URL and customize your alias.</p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Destination URL</label>
                    <input
                      type="text"
                      placeholder="https://example.com/very-long-link"
                      value={originalUrl}
                      onChange={(e) => setOriginalUrl(e.target.value)}
                      required
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-[#00f2fe] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Custom Slug (Optional)</label>
                    <div className="flex items-center bg-black/40 border border-white/10 rounded-xl pl-4 focus-within:border-[#00f2fe] transition-colors overflow-hidden">
                      <span className="text-slate-500 text-sm select-none">{displayDomain}/</span>
                      <input
                        type="text"
                        placeholder="custom-alias"
                        value={customAlias}
                        onChange={(e) => setCustomAlias(e.target.value)}
                        className="w-full bg-transparent border-none px-3 py-3.5 text-slate-100 placeholder-slate-600 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={status === 'loading'}
                    className="w-full bg-gradient-to-r from-[#00f2fe] to-[#4facfe] text-black font-bold py-3.5 rounded-xl text-base shadow-lg hover:opacity-95 transition-all transform active:scale-[0.99] cursor-pointer mt-2 flex items-center justify-center"
                  >
                    {status === 'loading' ? (
                      <div className="w-5 h-5 border-2 border-black/20 border-l-black rounded-full animate-spin"></div>
                    ) : (
                      'Generate Link'
                    )}
                  </button>
                </form>

                {status === 'error' && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
                    <span>⚠️</span> {errorMsg}
                  </div>
                )}
              </div>

              {/* Output Panel */}
              <div className="lg:col-span-5 bg-[#121826]/85 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
                <div>
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-1">Generated Result & QR</h3>
                    <p className="text-slate-400 text-sm">Your optimized link and scannable code.</p>
                  </div>

                  {status === 'success' && shortUrl ? (
                    <div className="space-y-5 animate-fadeIn">
                      <div className="bg-black/50 border border-[#00f2fe]/30 rounded-xl p-4 flex items-center justify-between gap-3 shadow-inner">
                        <span className="text-[#00f2fe] font-medium text-sm break-all">{shortUrl}</span>
                        <button 
                          onClick={() => handleCopy(shortUrl)}
                          className="bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                        >
                          {copied ? '✓ Copied' : 'Copy'}
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="bg-black/40 border border-white/10 p-3 rounded-xl flex items-center justify-center">
                          <QRCodeSVG value={shortUrl} size={105} bgColor="#0b0f19" fgColor="#00f2fe" />
                        </div>
                        <div className="flex-1 flex flex-col gap-3">
                          <div className="bg-white/[0.03] border border-white/10 p-3 rounded-xl flex flex-col">
                            <span className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">Initial Clicks</span>
                            <span className="text-lg font-bold text-slate-100">{clicks}</span>
                          </div>
                          <div className="bg-white/[0.03] border border-white/10 p-3 rounded-xl flex flex-col">
                            <span className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">Status</span>
                            <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-600 text-center gap-3">
                      <div className="text-4xl opacity-50">🔗</div>
                      <p className="text-sm text-slate-500">Submit a URL to unlock your link details and QR code</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Analytics & History Tab */
            <div className="bg-[#121826]/85 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl">
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">Recent Shortened Links</h3>
                <p className="text-slate-400 text-sm">Track performance and manage generated URLs.</p>
              </div>

              {history.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-500 text-xs uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Original URL</th>
                        <th className="pb-3 font-semibold">Short Link</th>
                        <th className="pb-3 font-semibold">Clicks</th>
                        <th className="pb-3 font-semibold">Created</th>
                        <th className="pb-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                      {history.map((item, index) => (
                        <tr key={index} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 max-w-[200px] truncate text-slate-400" title={item.original}>{item.original}</td>
                          <td className="py-4">
                            <a href={item.short} target="_blank" rel="noreferrer" className="text-[#00f2fe] hover:underline font-medium">
                              {item.short}
                            </a>
                          </td>
                          <td className="py-4">
                            <span className="bg-[#00f2fe]/10 text-[#00f2fe] px-2.5 py-1 rounded-md text-xs font-bold">
                              {item.clicks}
                            </span>
                          </td>
                          <td className="py-4 text-slate-500 text-xs">{item.date}</td>
                          <td className="py-4 text-right">
                            <button 
                              onClick={() => handleCopy(item.short)}
                              className="border border-white/10 hover:border-white/30 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                            >
                              Copy
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500 text-center">
                  <p className="text-sm">No links created in this session yet.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}