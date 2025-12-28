
import React, { useState, useEffect, useRef } from 'react';
import { AppState, Folder, MediaItem, MediaType } from './types';
import FolderCard from './components/FolderCard';
import MediaItemCard from './components/MediaItemCard';
import NoteReader from './components/NoteReader';
import { categorizeMedia, enhanceNote } from './services/geminiService';

const SyncIndicator: React.FC<{ isSyncing: boolean }> = ({ isSyncing }) => (
  <div className="fixed top-6 left-6 z-[100] flex items-center gap-3 bg-black/60 backdrop-blur-xl border border-purple-900/30 px-4 py-2 rounded-full shadow-2xl">
    <div className="relative">
      <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-purple-500 animate-ping' : 'bg-green-500'}`} />
      <div className={`absolute inset-0 w-2 h-2 rounded-full ${isSyncing ? 'bg-purple-400' : 'bg-green-400'}`} />
    </div>
    <span className="text-[10px] font-bold text-white uppercase tracking-widest">
      {isSyncing ? 'Syncing to Google Firework...' : 'Vault Secured'}
    </span>
    {isSyncing && <i className="fa-solid fa-sparkles text-purple-400 text-[10px] animate-pulse"></i>}
  </div>
);

const LoginScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Deus') {
      onUnlock();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] animate-pulse"></div>
      </div>
      
      <form onSubmit={handleSubmit} className="relative w-full max-w-sm text-center space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="space-y-2">
          <div className="w-20 h-20 bg-purple-900/20 border border-purple-500/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(139,92,246,0.2)]">
            <i className="fa-solid fa-vault text-3xl text-purple-400"></i>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white uppercase">Obsidian Vault</h1>
          <p className="text-slate-500 text-sm font-medium tracking-widest uppercase">Enter the key to reveal</p>
        </div>

        <div className="relative group">
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full bg-white/5 border ${error ? 'border-red-500' : 'border-purple-900/40'} rounded-2xl px-6 py-4 text-center text-xl text-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all placeholder:text-slate-700 ${error ? 'animate-shake' : ''}`}
            placeholder="••••••"
          />
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold uppercase tracking-widest transition-all shadow-xl shadow-purple-900/20"
        >
          Unlock Sanctuary
        </button>
        
        {error && <p className="text-red-400 text-xs font-bold uppercase animate-bounce">Access Denied</p>}
      </form>
    </div>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('obsidian_vault_v2');
    return saved ? JSON.parse(saved) : {
      title: 'Obsidian Vault',
      subtitle: 'Your sanctuary for digital memories and inspiration.',
      mainNote: '',
      folders: [],
      mediaItems: {}
    };
  });

  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isAddingMedia, setIsAddingMedia] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [readingNote, setReadingNote] = useState<MediaItem | null>(null);
  const [newMedia, setNewMedia] = useState<{title: string, content: string, thumbnail: string, type: MediaType}>({
    title: '',
    content: '',
    thumbnail: '',
    type: 'link'
  });

  const [folderModal, setFolderModal] = useState<{
    isOpen: boolean,
    editingFolder: Folder | null,
    name: string,
    themeUrl: string,
    themeType: 'image' | 'video'
  }>({
    isOpen: false,
    editingFolder: null,
    name: '',
    themeUrl: '',
    themeType: 'image'
  });

  const [isEnhancing, setIsEnhancing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    localStorage.setItem('obsidian_vault_v2', JSON.stringify(state));
    if (isAuthenticated) {
      setIsSyncing(true);
      const timer = setTimeout(() => setIsSyncing(false), 800);
      return () => clearTimeout(timer);
    }
  }, [state, isAuthenticated]);

  const updateState = (key: keyof AppState, value: any) => {
    setState(prev => ({ ...prev, [key]: value }));
  };

  const getYoutubeThumbnail = (url: string) => {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://img.youtube.com/vi/${match[2]}/hqdefault.jpg`;
    }
    return null;
  };

  useEffect(() => {
    if (newMedia.type === 'note') return;
    if (newMedia.type === 'video' || newMedia.type === 'link') {
      const ytThumb = getYoutubeThumbnail(newMedia.content);
      if (ytThumb && !newMedia.thumbnail) {
        setNewMedia(prev => ({ ...prev, thumbnail: ytThumb }));
      }
    }
    if (newMedia.type === 'image' && newMedia.content && !newMedia.thumbnail) {
      setNewMedia(prev => ({ ...prev, thumbnail: newMedia.content }));
    }
  }, [newMedia.content, newMedia.type]);

  const handleEnhanceNote = async () => {
    if (!state.mainNote) return;
    setIsEnhancing(true);
    const enhanced = await enhanceNote(state.mainNote);
    updateState('mainNote', enhanced);
    setIsEnhancing(false);
  };

  const handleOpenFolderModal = (folder: Folder | null = null) => {
    setFolderModal({
      isOpen: true,
      editingFolder: folder,
      name: folder ? folder.name : '',
      themeUrl: folder?.themeMedia?.url || '',
      themeType: folder?.themeMedia?.type || 'image'
    });
  };

  const saveFolder = () => {
    if (!folderModal.name.trim()) return;
    if (folderModal.editingFolder) {
      setState(prev => ({
        ...prev,
        folders: prev.folders.map(f => f.id === folderModal.editingFolder?.id ? {
          ...f,
          name: folderModal.name,
          themeMedia: folderModal.themeUrl ? { url: folderModal.themeUrl, type: folderModal.themeType } : undefined
        } : f)
      }));
    } else {
      const newFolder: Folder = {
        id: Date.now().toString(),
        name: folderModal.name,
        color: '#7c3aed',
        itemIds: [],
        themeMedia: folderModal.themeUrl ? { url: folderModal.themeUrl, type: folderModal.themeType } : undefined
      };
      setState(prev => ({
        ...prev,
        folders: [...prev.folders, newFolder]
      }));
    }
    setFolderModal(prev => ({ ...prev, isOpen: false }));
  };

  const addMedia = async () => {
    if (!newMedia.title || !newMedia.content || !activeFolderId) return;
    
    setIsSyncing(true);
    const id = Date.now().toString();
    const aiData = await categorizeMedia(newMedia.title, newMedia.content);
    
    const item: MediaItem = {
      id,
      type: newMedia.type,
      title: newMedia.title,
      content: newMedia.content,
      thumbnail: newMedia.thumbnail || (newMedia.type === 'image' ? newMedia.content : undefined),
      createdAt: Date.now(),
      tags: aiData.tags,
      groundingSources: aiData.sources
    };

    setState(prev => ({
      ...prev,
      mediaItems: { ...prev.mediaItems, [id]: item },
      folders: prev.folders.map(f => f.id === activeFolderId ? { ...f, itemIds: [...f.itemIds, id] } : f)
    }));

    setNewMedia({ title: '', content: '', thumbnail: '', type: 'link' });
    setIsAddingMedia(false);
    setIsSyncing(false);
  };

  const deleteMedia = (itemId: string) => {
    if (readingNote?.id === itemId) setReadingNote(null);
    setState(prev => {
      const newItems = { ...prev.mediaItems };
      delete newItems[itemId];
      return {
        ...prev,
        mediaItems: newItems,
        folders: prev.folders.map(f => ({
          ...f,
          itemIds: f.itemIds.filter(id => id !== itemId)
        }))
      };
    });
  };

  const activeFolder = state.folders.find(f => f.id === activeFolderId);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [state.mainNote]);

  if (!isAuthenticated) {
    return <LoginScreen onUnlock={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen pb-20 animate-in fade-in duration-1000">
      <SyncIndicator isSyncing={isSyncing} />
      
      {/* Utility Buttons */}
      <div className="fixed top-6 right-6 z-[100] flex gap-3">
        <button 
          onClick={() => setIsAuthenticated(false)}
          className="p-3 bg-black/60 backdrop-blur-xl border border-purple-900/30 rounded-full text-purple-400 hover:text-white transition-all shadow-2xl group"
          title="Lock Vault"
        >
          <i className="fa-solid fa-lock text-sm group-hover:scale-110 transition-transform"></i>
        </button>
      </div>

      {/* Header Section */}
      <section className="px-6 py-16 md:py-24 max-w-4xl mx-auto text-center space-y-6">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-purple-900/10 border border-purple-500/20 flex items-center justify-center text-purple-400 text-2xl animate-pulse">
            <i className="fa-solid fa-sparkles"></i>
          </div>
        </div>
        <input
          type="text"
          value={state.title}
          onChange={(e) => updateState('title', e.target.value)}
          className="w-full bg-transparent border-none text-center text-4xl md:text-7xl font-bold bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent focus:ring-0 outline-none p-0"
          placeholder="Enter Title..."
        />
        <input
          type="text"
          value={state.subtitle}
          onChange={(e) => updateState('subtitle', e.target.value)}
          className="w-full bg-transparent border-none text-center text-lg md:text-2xl text-slate-400 focus:ring-0 outline-none p-0"
          placeholder="Enter Subtitle..."
        />
        <div className="relative group pt-8">
          <textarea
            ref={textareaRef}
            value={state.mainNote}
            onChange={(e) => updateState('mainNote', e.target.value)}
            placeholder="Start your reflection..."
            className="w-full bg-transparent border-none focus:ring-0 text-center text-xl md:text-3xl text-slate-300 placeholder-slate-700 resize-none overflow-hidden font-light leading-relaxed p-0 min-h-[100px]"
          />
          <div className="flex justify-center mt-4">
            <button 
              onClick={handleEnhanceNote}
              disabled={isEnhancing || !state.mainNote}
              className={`text-xs flex items-center gap-2 px-4 py-2 bg-purple-900/20 hover:bg-purple-800/40 rounded-full transition-all text-purple-300/60 hover:text-purple-200 ${!state.mainNote ? 'opacity-0' : 'opacity-100'}`}
            >
              <i className={`fa-solid fa-wand-magic-sparkles ${isEnhancing ? 'animate-spin' : ''}`}></i>
              {isEnhancing ? 'Processing...' : 'AI Enhance Reflection'}
            </button>
          </div>
        </div>
      </section>

      <main className="px-6 md:px-12 max-w-7xl mx-auto mt-6">
        <section>
          <div className="flex justify-between items-center mb-8 px-2">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              {activeFolderId && (
                <button onClick={() => setActiveFolderId(null)} className="p-2 -ml-2 hover:bg-purple-900/20 rounded-full text-purple-400 transition-colors">
                  <i className="fa-solid fa-arrow-left"></i>
                </button>
              )}
              {activeFolderId ? activeFolder?.name : 'Your Collections'}
            </h2>
            <button
              onClick={() => activeFolderId ? setIsAddingMedia(true) : handleOpenFolderModal()}
              className="px-5 py-2.5 bg-purple-600/90 hover:bg-purple-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-purple-900/10 flex items-center gap-2"
            >
              <i className="fa-solid fa-plus"></i>
              {activeFolderId ? 'Add to Vault' : 'New Collection'}
            </button>
          </div>

          {!activeFolderId ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
              {state.folders.length === 0 ? (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-purple-900/5 rounded-3xl">
                  <div className="text-purple-900/20 text-6xl mb-4"><i className="fa-solid fa-folder-plus"></i></div>
                  <p className="text-slate-600">No collections found.</p>
                </div>
              ) : (
                state.folders.map(folder => (
                  <FolderCard 
                    key={folder.id} 
                    folder={folder} 
                    itemCount={folder.itemIds.length}
                    onClick={() => setActiveFolderId(folder.id)}
                    onEdit={(e, f) => { e.stopPropagation(); handleOpenFolderModal(f); }}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeFolder.itemIds.length === 0 ? (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-purple-900/5 rounded-3xl">
                  <div className="text-purple-900/20 text-6xl mb-4"><i className="fa-solid fa-box-open"></i></div>
                  <p className="text-slate-600">This collection is currently empty.</p>
                </div>
              ) : (
                activeFolder.itemIds.map(id => (
                  state.mediaItems[id] && (
                    <MediaItemCard 
                      key={id} 
                      item={state.mediaItems[id]} 
                      onDelete={deleteMedia}
                      onOpenNote={setReadingNote}
                    />
                  )
                ))
              )}
            </div>
          )}
        </section>
      </main>

      {/* Folder Modal */}
      {folderModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0a0a0c] border border-purple-900/30 rounded-3xl p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-6">{folderModal.editingFolder ? 'Edit' : 'New'} Collection</h3>
            <div className="space-y-4 mb-8">
              <input value={folderModal.name} onChange={(e) => setFolderModal(p => ({ ...p, name: e.target.value }))} placeholder="Name..." className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-3 text-slate-100 focus:border-purple-500 outline-none" />
              <input value={folderModal.themeUrl} onChange={(e) => setFolderModal(p => ({ ...p, themeUrl: e.target.value }))} placeholder="Theme Media URL..." className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-3 text-slate-100 focus:border-purple-500 outline-none" />
              {folderModal.themeUrl && (
                <div className="flex bg-[#16161a] rounded-xl p-1">
                  {['image', 'video'].map(type => (
                    <button key={type} onClick={() => setFolderModal(p => ({ ...p, themeType: type as any }))} className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize ${folderModal.themeType === type ? 'bg-purple-600 text-white' : 'text-slate-500'}`}>{type}</button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <button onClick={() => setFolderModal(p => ({ ...p, isOpen: false }))} className="flex-1 px-4 py-3 rounded-xl border border-slate-800 text-slate-500">Cancel</button>
              <button onClick={saveFolder} className="flex-1 px-4 py-3 rounded-xl bg-purple-600 text-white font-semibold">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Media Modal */}
      {isAddingMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0a0a0c] border border-purple-900/30 rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <i className="fa-solid fa-cloud-arrow-up text-purple-500"></i>
              Sync to {activeFolder?.name}
            </h3>
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 block">Item Type</label>
                <div className="flex bg-[#16161a] rounded-xl p-1 gap-1">
                  {(['link', 'image', 'video', 'note'] as MediaType[]).map(type => (
                    <button key={type} onClick={() => setNewMedia(p => ({ ...p, type, thumbnail: '' }))} className={`flex-1 py-2 text-[10px] font-bold rounded-lg capitalize ${newMedia.type === type ? 'bg-purple-600 text-white' : 'text-slate-500'}`}>{type}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 block">Title</label>
                <input type="text" value={newMedia.title} onChange={(e) => setNewMedia(p => ({ ...p, title: e.target.value }))} placeholder="Enter title..." className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-3 text-slate-100 focus:border-purple-500 outline-none" />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 block">{newMedia.type === 'note' ? 'Diary Content' : 'URL Source'}</label>
                {newMedia.type === 'note' ? (
                  <textarea rows={4} value={newMedia.content} onChange={(e) => setNewMedia(p => ({ ...p, content: e.target.value }))} placeholder="Write your thoughts..." className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-3 text-slate-100 focus:border-purple-500 outline-none resize-none" />
                ) : (
                  <input type="text" value={newMedia.content} onChange={(e) => setNewMedia(p => ({ ...p, content: e.target.value }))} placeholder="Paste source link..." className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-3 text-slate-100 focus:border-purple-500 outline-none" />
                )}
              </div>

              {newMedia.type !== 'note' && (
                <div className="pt-2 border-t border-purple-900/20">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Cover Image</label>
                    <button 
                      onClick={() => {
                        const yt = getYoutubeThumbnail(newMedia.content);
                        if (yt) setNewMedia(p => ({ ...p, thumbnail: yt }));
                        else if (newMedia.type === 'image') setNewMedia(p => ({ ...p, thumbnail: newMedia.content }));
                      }}
                      className="text-[9px] text-purple-400 hover:text-purple-300 flex items-center gap-1"
                    >
                      <i className="fa-solid fa-wand-magic-sparkles"></i> Auto-Fetch
                    </button>
                  </div>
                  <input 
                    type="text" 
                    value={newMedia.thumbnail} 
                    onChange={(e) => setNewMedia(p => ({ ...p, thumbnail: e.target.value }))} 
                    placeholder="Thumbnail URL..." 
                    className="w-full bg-[#16161a] border border-purple-900/30 rounded-xl px-4 py-2 text-xs text-slate-100 focus:border-purple-500 outline-none mb-3" 
                  />
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button onClick={() => setIsAddingMedia(false)} className="flex-1 px-4 py-3 rounded-xl border border-slate-800 text-slate-500">Cancel</button>
              <button 
                onClick={addMedia} 
                className="flex-1 px-4 py-3 rounded-xl bg-purple-600 text-white font-semibold flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-cloud-arrow-up text-sm"></i>
                Save to Cloud
              </button>
            </div>
          </div>
        </div>
      )}

      {readingNote && <NoteReader note={readingNote} onClose={() => setReadingNote(null)} />}
    </div>
  );
};

export default App;
