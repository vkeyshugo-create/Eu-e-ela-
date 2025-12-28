
import React from 'react';
import { MediaItem } from '../types';

interface NoteReaderProps {
  note: MediaItem;
  onClose: () => void;
}

const NoteReader: React.FC<NoteReaderProps> = ({ note, onClose }) => {
  const wordCount = note.content.split(/\s+/).filter(w => w.length > 0).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
      {/* The Notebook Sheet */}
      <div className="relative w-full max-w-4xl h-full max-h-[90vh] flex flex-col bg-[#0d0d10] border border-purple-900/40 rounded-lg shadow-[0_0_50px_rgba(88,28,135,0.2)] overflow-hidden">
        
        {/* Left Binder Decoration */}
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-20 bg-[#0a0a0d] border-right border-purple-900/20 z-10 flex flex-col items-center py-10 gap-12">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-black border border-purple-900/50 shadow-inner shadow-purple-500/10"></div>
          ))}
          {/* Vertical Binder Line */}
          <div className="absolute right-2 top-0 bottom-0 w-[1px] bg-purple-900/20"></div>
        </div>

        {/* Content Container */}
        <div className="flex-1 flex flex-col ml-16 md:ml-20">
          
          {/* Header (Top Margin) */}
          <div className="px-8 md:px-12 py-8 bg-[#0d0d10] border-b border-purple-900/30 flex justify-between items-start z-20">
            <div className="space-y-1">
              <div className="flex items-center gap-3 text-purple-400 mb-2">
                <i className="fa-solid fa-feather-pointed text-sm"></i>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Vault Archive</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-diary font-semibold text-white tracking-tight leading-none">
                {note.title}
              </h2>
              <div className="flex items-center gap-4 mt-4">
                <div className="bg-purple-900/20 px-3 py-1 rounded-md border border-purple-800/30">
                  <p className="text-[10px] text-purple-300 uppercase font-bold tracking-widest">
                    {new Date(note.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <span>{wordCount} words</span>
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                  <span>{readTime} min read</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={onClose}
              className="group p-2 hover:bg-white/5 rounded-full transition-all"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#16161a] border border-purple-900/30 group-hover:border-purple-500/50 group-hover:text-purple-400 text-slate-400 transition-all">
                <i className="fa-solid fa-xmark text-lg"></i>
              </div>
            </button>
          </div>

          {/* Diary Body (Lined Paper) */}
          <div className="flex-1 overflow-y-auto diary-paper px-8 md:px-12 py-10 custom-scrollbar diary-margin">
            <div className="max-w-none">
              <p className="font-diary text-xl md:text-2xl text-slate-200 leading-[2.5rem] whitespace-pre-wrap selection:bg-purple-500/30">
                {note.content}
              </p>
            </div>
            {/* Pad the bottom for scrolling past lines */}
            <div className="h-20"></div>
          </div>

          {/* Footer (Metadata/Tags) */}
          <div className="px-8 md:px-12 py-6 bg-[#0a0a0d] border-t border-purple-900/20 flex flex-wrap items-center gap-3 z-20">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mr-2">Identified Elements:</span>
            {note.tags?.map(tag => (
              <span key={tag} className="px-3 py-1 bg-[#16161a] text-[10px] font-bold text-purple-400 rounded-lg border border-purple-900/30 hover:border-purple-400/50 transition-colors cursor-default">
                #{tag.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </div>
      
      {/* Background close trigger */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
};

export default NoteReader;
