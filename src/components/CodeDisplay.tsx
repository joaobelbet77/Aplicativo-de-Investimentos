import React, { useState } from 'react';
import { Copy, Check, Terminal, Code } from 'lucide-react';

interface CodeDisplayProps {
  title: string;
  csCode: string;
  jsCode: string;
}

export default function CodeDisplay({ title, csCode, jsCode }: CodeDisplayProps) {
  const [lang, setLang] = useState<'cs' | 'js'>('cs');
  const [copied, setCopied] = useState(false);

  const activeCode = lang === 'cs' ? csCode : jsCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 mt-3 font-mono text-xs text-slate-300">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-2 pb-2 border-b border-slate-850">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          {title}
        </span>
        
        <div className="flex items-center gap-2">
          {/* Language Switch */}
          <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setLang('cs')}
              className={`px-2 py-1 rounded text-[9px] font-bold transition-all ${
                lang === 'cs' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              C# (.NET)
            </button>
            <button
              onClick={() => setLang('js')}
              className={`px-2 py-1 rounded text-[9px] font-bold transition-all ${
                lang === 'js' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              JS (ES6)
            </button>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 p-1 px-2 rounded bg-slate-900 hover:bg-slate-800 hover:text-white border border-slate-800 text-slate-400 transition"
            title="Copiar Código"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-[9px] font-bold font-sans">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-slate-400" />
                <span className="text-[9px] font-bold font-sans">Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto max-h-[180px] p-2 bg-slate-900/50 rounded-xl leading-relaxed text-emerald-300 selection:bg-emerald-500/20 scrollbar-thin">
        <code>{activeCode}</code>
      </pre>
    </div>
  );
}
