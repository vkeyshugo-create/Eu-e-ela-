
import React from 'react';
import { Folder } from '../types';

interface FolderCardProps {
  folder: Folder;
  itemCount: number;
  onClick: () => void;
  onEdit: (e: React.MouseEvent, folder: Folder) => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ folder, itemCount, onClick, onEdit }) => {
  const hasTheme = folder.themeMedia && folder.themeMedia.url;

  return (
    <button
      onClick={onClick}
      className="group relative aspect-square flex flex-col justify-between p-6 bg-[#121214] border border-purple-900/30 rounded-3xl transition-all duration-300 hover:border-purple-500/50 hover:scale-[1.02] text-left overflow-hidden shadow-lg shadow-black"
    >
      {/* Background Media */}
      {hasTheme && (
        <div className="absolute inset-0 z-0">
          {folder.themeMedia?.type === 'video' ? (
            <video
              src={folder.themeMedia.url}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500"
            />
          ) : (
            <img
              src={folder.themeMedia?.url}
              alt={folder.name}
              className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500"
            />
          )}
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </div>
      )}

      {/* Content Container (Ensure it stays above background) */}
      <div className="relative z-10 flex flex-col justify-between h-full w-full">
        {/* Top Section: Icon or Empty Space */}
        <div className="flex justify-between items-start">
          {!hasTheme ? (
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-purple-950/40 text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
              <i className="fa-solid fa-folder text-xl"></i>
            </div>
          ) : (
            <div className="w-12 h-12" /> // Spacer
          )}
          
          <button
            onClick={(e) => onEdit(e, folder)}
            className="p-2 bg-black/40 hover:bg-purple-600 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-[-10px] group-hover:translate-y-0"
          >
            <i className="fa-solid fa-pencil text-xs"></i>
          </button>
        </div>

        {/* Bottom Section: Info */}
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-white truncate w-full group-hover:text-purple-300 transition-colors drop-shadow-md">
            {folder.name}
          </h3>
          <p className="text-xs font-medium text-purple-400/80 uppercase tracking-wider drop-shadow-md">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>
      </div>
      
      {/* Decorative Arrow Overlay */}
      {!hasTheme && (
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 transition-transform duration-300">
          <i className="fa-solid fa-arrow-right-long text-purple-500/40"></i>
        </div>
      )}
    </button>
  );
};

export default FolderCard;
