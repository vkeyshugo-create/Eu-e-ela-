
import React from 'react';
import { MediaItem } from '../types';

interface MediaItemCardProps {
  item: MediaItem;
  onDelete: (id: string) => void;
  onOpenNote?: (item: MediaItem) => void;
}

const MediaItemCard: React.FC<MediaItemCardProps> = ({ item, onDelete, onOpenNote }) => {
  const isNote = item.type === 'note';

  const getIcon = () => {
    switch (item.type) {
      case 'link': return 'fa-link';
      case 'image': return 'fa-image';
      case 'video': return 'fa-video';
      default: return 'fa-file-lines';
    }
  };

  return (
    <div className="group relative bg-[#0f0f12] border border-purple-900/20 rounded-2xl overflow-hidden hover:border-purple-500/40 transition-all shadow-lg flex flex-col h-full">
      {isNote ? (
        <div 
          onClick={() => onOpenNote?.(item)}
          className="aspect-video w-full bg-gradient-to-br from-[#16161a] to-[#0a0a0c] p-5 cursor-pointer flex flex-col"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="w-8 h-8 rounded-lg bg-purple-900/30 flex items-center justify-center text-purple-400">
              <i className="fa-solid fa-quote-left text-xs"></i>
            </div>
            <span className="text-[9px] text-purple-500/60 font-bold uppercase tracking-tighter">Diary Entry</span>
          </div>
          <p className="text-slate-400 text-sm line-clamp-4 font-light leading-relaxed italic italic">
            "{item.content}"
          </p>
        </div>
      ) : item.thumbnail ? (
        <div className="aspect-video w-full bg-black overflow-hidden relative">
          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-[10px] text-white">
             <i className={`fa-solid ${getIcon()} mr-1`}></i> {item.type.toUpperCase()}
          </div>
        </div>
      ) : (
        <div className="aspect-video w-full flex items-center justify-center bg-purple-950/20 text-purple-500 relative">
          <i className={`fa-solid ${getIcon()} text-3xl opacity-50`}></i>
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-[10px] text-white">
             <i className={`fa-solid ${getIcon()} mr-1`}></i> {item.type.toUpperCase()}
          </div>
        </div>
      )}
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-semibold text-slate-100 truncate flex-1 leading-tight">{item.title}</h4>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            className="ml-2 text-slate-500 hover:text-red-400 transition-colors p-1"
          >
            <i className="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
        
        <div className="flex-1">
          {item.type === 'link' ? (
            <a 
              href={item.content} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs text-purple-400 hover:underline truncate block mb-3"
            >
              {item.content}
            </a>
          ) : isNote ? (
            <button 
              onClick={() => onOpenNote?.(item)}
              className="text-[10px] text-purple-400 hover:text-purple-300 font-bold uppercase tracking-wider flex items-center gap-1 group/btn mb-3"
            >
              Read Full Entry
              <i className="fa-solid fa-arrow-right text-[8px] group-hover/btn:translate-x-1 transition-transform"></i>
            </button>
          ) : (
            <p className="text-xs text-slate-500 italic mb-3">Added on {new Date(item.createdAt).toLocaleDateString()}</p>
          )}

          {/* Grounding Sources */}
          {item.groundingSources && item.groundingSources.length > 0 && (
            <div className="mb-4 space-y-1">
              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter block mb-1">
                <i className="fa-solid fa-sparkles text-purple-500 mr-1"></i> Google Verification
              </span>
              {item.groundingSources.map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-[10px] text-slate-400 hover:text-purple-300 transition-colors truncate"
                >
                  <i className="fa-solid fa-arrow-up-right-from-square text-[8px] mr-1"></i>
                  {source.title}
                </a>
              ))}
            </div>
          )}
        </div>
        
        <div className="mt-auto flex flex-wrap gap-1.5">
          {item.tags?.map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-purple-950/30 text-[9px] text-purple-400 rounded-md border border-purple-900/10">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MediaItemCard;
