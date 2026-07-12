import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Grid, List, Upload, Filter, SortAsc, SortDesc, Trash2, X, Bookmark, MoreVertical, Eye, Edit2, Folder, Image, ChevronDown } from 'lucide-react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import ComicCard from '../components/Library/ComicCard';
import UploadModal from '../components/Upload/UploadModal';

function Library() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    comics,
    loading,
    fetchComics,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    folders,
    currentFolder,
    setCurrentFolder,
    currentCollection,
    currentPublisher,
    setCurrentPublisher,
    selectedTags,
    setSelectedTags,
    tags,
    fetchFolders,
    fetchTags,
    fetchCollections
  } = useStore();

  const [showUpload, setShowUpload] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchComics();
    fetchFolders();
    fetchTags();
    fetchCollections();
  }, [searchParams, sortBy, sortOrder]);

  const clearTagFilter = () => {
    setSelectedTags([]);
    setTimeout(() => fetchComics(), 0);
  };

  const publishers = [...new Set(comics.map(c => c.publisher).filter(Boolean))];
  const currentCollectionData = useStore.getState().collections.find(c => c.id === currentCollection);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24
      }
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" size={18} />
            <input
              type="text"
              placeholder="Search comics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchComics()}
              className="w-full pl-10 pr-4 py-2.5 bg-vault-card border border-vault-border rounded-xl focus:outline-none focus:border-vault-accent transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentFolder ?? ''}
            onChange={(e) => { setCurrentFolder(e.target.value || null); setTimeout(() => fetchComics(), 0); }}
            className="py-2 px-2.5 bg-vault-card border border-vault-border rounded-xl text-sm focus:outline-none focus:border-vault-accent min-h-[40px]"
          >
            <option value="">All Folders</option>
            {folders.map(folder => (
              <option key={folder.id} value={folder.id}>{folder.name}</option>
            ))}
          </select>

          {publishers.length > 0 && (
            <select
              value={currentPublisher ?? ''}
              onChange={(e) => { setCurrentPublisher(e.target.value || null); setTimeout(() => fetchComics(), 0); }}
              className="py-2 px-2.5 bg-vault-card border border-vault-border rounded-xl text-sm focus:outline-none focus:border-vault-accent min-h-[40px]"
            >
              <option value="">All Publishers</option>
              {publishers.map(pub => (
                <option key={pub} value={pub}>{pub}</option>
              ))}
            </select>
          )}

          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center bg-vault-card rounded-lg border border-vault-border p-0.5">
              <button onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} className="toolbar-btn" title="Sort order">
                {sortOrder === 'desc' ? <SortDesc size={16} /> : <SortAsc size={16} />}
              </button>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-transparent border-0 text-xs focus:outline-none cursor-pointer px-1">
                <option value="createdAt">Date</option>
                <option value="title">Title</option>
                <option value="year">Year</option>
              </select>
            </div>

            <div className="flex items-center bg-vault-card rounded-lg border border-vault-border p-0.5">
              <button onClick={() => setViewMode('grid')} className={`toolbar-btn ${viewMode === 'grid' ? 'active' : ''}`}>
                <Grid size={16} />
              </button>
              <button onClick={() => setViewMode('list')} className={`toolbar-btn ${viewMode === 'list' ? 'active' : ''}`}>
                <List size={16} />
              </button>
            </div>

            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 min-h-[40px]"
            >
              <Upload size={18} />
              <span className="font-medium text-sm hidden sm:inline">Upload</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active filters */}
      {(selectedTags.length > 0 || currentCollection) && (
        <div className="flex items-center gap-2 flex-wrap">
          {currentCollection && currentCollectionData && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-vault-accent/20 border border-vault-accent/30 rounded-full text-sm">
              <Bookmark size={14} className="text-vault-accent" />
              <span className="text-vault-accent font-medium">{currentCollectionData.name}</span>
              <button onClick={() => { setCurrentCollection(null); setTimeout(() => fetchComics(), 0); }} className="hover:text-white transition-colors">
                <X size={14} />
              </button>
            </div>
          )}
          {selectedTags.map(tagId => {
            const tag = tags.find(t => t.id === tagId);
            if (!tag) return null;
            return (
              <div key={tagId} className="flex items-center gap-2 px-3 py-1.5 bg-vault-card border border-vault-border rounded-full text-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
                <span>{tag.name}</span>
                <button onClick={clearTagFilter} className="hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="loading-shimmer rounded-xl aspect-[2/3]" />
          ))}
        </div>
      ) : comics.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
          <div className="w-24 h-24 rounded-full bg-vault-card flex items-center justify-center mb-4 animate-float">
            <Book size={40} className="text-vault-muted" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No comics yet</h3>
          <p className="text-vault-muted mb-4">Upload your first comic to get started</p>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-6 py-3 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95"
          >
            <Upload size={20} />
            <span>Upload Comics</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-6"
        >
          {comics.map((comic) => (
            <motion.div key={comic.id} variants={item}>
              <ComicCard comic={comic} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-2"
        >
          {comics.map((comic) => (
            <motion.div key={comic.id} variants={item}>
              <ComicListItem comic={comic} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <AnimatePresence>
        {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
      </AnimatePresence>
    </div>
  );
}

function Book({ size, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
  );
}

function ComicListItem({ comic }) {
  const { removeComic, updateComic, tags: allTags, folders, fetchComics, fetchFolders } = useStore();
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showCollectionsModal, setShowCollectionsModal] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this comic?')) {
      try {
        await fetch(`/api/comics/${comic.id}`, { method: 'DELETE' });
        removeComic(comic.id);
      } catch (error) {
        console.error('Error deleting comic:', error);
      }
    }
    setShowMenu(false);
  };

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center gap-4 p-3 bg-vault-card rounded-xl hover:bg-vault-hover transition-colors"
    >
      <div className="w-16 h-24 rounded-lg overflow-hidden flex-shrink-0">
        {comic.coverImage ? (
          <img 
            src={comic.coverImage} 
            alt={comic.title}
            className={`w-full h-full object-cover transition-transform duration-300 ${isHovered ? 'scale-110' : ''}`}
          />
        ) : (
          <div className="w-full h-full bg-vault-hover flex items-center justify-center">
            <Book size={24} className="text-vault-muted" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold truncate">{comic.title}</h3>
        <p className="text-sm text-vault-muted truncate">
          {comic.series && `${comic.series} `}
          {comic.number && `#${comic.number}`}
          {comic.year && ` (${comic.year})`}
        </p>
        {comic.writer && (
          <p className="text-xs text-vault-muted mt-1">by {comic.writer}</p>
        )}
      </div>
      
      <div className={`flex items-center gap-2 transition-opacity duration-200 sm:${isHovered || showMenu ? 'opacity-100' : 'opacity-0'} opacity-100`}>
        <a
          href={`/comic/${comic.id}`}
          className="px-3 py-2 bg-vault-accent text-white text-sm rounded-lg hover:bg-vault-accentLight transition-colors min-h-[40px] flex items-center"
        >
          Read
        </a>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 bg-vault-bg text-vault-muted hover:text-white hover:bg-vault-hover rounded-lg transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <MoreVertical size={16} />
          </button>
          {showMenu && (
            <div
              className="absolute right-0 bottom-full mb-2 sm:bottom-auto sm:top-10 w-44 bg-vault-card border border-vault-border rounded-xl shadow-xl overflow-hidden z-30"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => { setShowMenu(false); setShowEditModal(true); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Edit2 size={16} />
                <span>Edit</span>
              </button>
              <button
                onClick={() => { setShowMenu(false); setShowCoverModal(true); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Image size={16} />
                <span>Change cover</span>
              </button>
              <button
                onClick={() => { setShowMenu(false); setShowMoveModal(true); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Folder size={16} />
                <span>Move to folder</span>
              </button>
              <button
                onClick={() => { setShowMenu(false); setShowCollectionsModal(true); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Bookmark size={16} />
                <span>Manage collections</span>
              </button>
              <div className="border-t border-vault-border">
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-500/20 text-red-400 transition-colors text-left text-sm"
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {showEditModal && (
            <EditComicModal comic={comic} onClose={() => setShowEditModal(false)} />
          )}
          {showMoveModal && (
            <MoveToFolderModal comic={comic} onClose={() => setShowMoveModal(false)} />
          )}
          {showCoverModal && (
            <ChangeCoverModal comic={comic} onClose={() => setShowCoverModal(false)} />
          )}
          {showCollectionsModal && (
            <ManageCollectionsModal comic={comic} onClose={() => setShowCollectionsModal(false)} />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

function EditComicModal({ comic, onClose }) {
  const { updateComic, tags: allTags } = useStore();
  const [form, setForm] = useState({
    title: comic.title || '',
    series: comic.series || '',
    number: comic.number || '',
    year: comic.year || '',
    writer: comic.writer || '',
    penciler: comic.penciler || '',
    coverArtist: comic.coverArtist || '',
    publisher: comic.publisher || '',
    genre: comic.genre || '',
    language: comic.language || '',
    summary: comic.summary || '',
    readStatus: comic.readStatus || 'unread'
  });
  const [comicTags, setComicTags] = useState(
    comic.tags ? comic.tags.map(t => t.tagId) : []
  );
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleTag = (tagId) => {
    setComicTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/comics/${comic.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          number: form.number ? parseInt(form.number) : null,
          year: form.year ? parseInt(form.year) : null
        })
      });
      if (res.ok) {
        const updated = await res.json();
        updateComic(comic.id, updated);
        const currentTagIds = (comic.tags || []).map(t => t.tagId);
        for (const tagId of comicTags) {
          if (!currentTagIds.includes(tagId)) {
            await fetch(`/api/tags/${comic.id}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tagId })
            });
          }
        }
        for (const tagId of currentTagIds) {
          if (!comicTags.includes(tagId)) {
            await fetch(`/api/tags/${comic.id}/${tagId}`, { method: 'DELETE' });
          }
        }
        onClose();
      }
    } catch (error) {
      console.error('Error updating comic:', error);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-3 py-2 bg-vault-bg border border-vault-border rounded-lg text-sm focus:outline-none focus:border-vault-accent transition-colors text-white";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <h2 className="text-lg font-semibold">Edit Comic</h2>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors"><X size={20} className="text-vault-muted" /></button>
        </div>
        <form onSubmit={handleSave} className="p-4 overflow-y-auto max-h-[calc(85vh-130px)] space-y-4">
          <div><label className="block text-xs text-vault-muted mb-1">Title *</label><input type="text" value={form.title} onChange={e => handleChange('title', e.target.value)} className={inputClass} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-vault-muted mb-1">Series</label><input type="text" value={form.series} onChange={e => handleChange('series', e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs text-vault-muted mb-1">Number</label><input type="number" value={form.number} onChange={e => handleChange('number', e.target.value)} className={inputClass} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-vault-muted mb-1">Year</label><input type="number" value={form.year} onChange={e => handleChange('year', e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs text-vault-muted mb-1">Language</label><input type="text" value={form.language} onChange={e => handleChange('language', e.target.value)} className={inputClass} placeholder="en" /></div>
          </div>
          <div className="border-t border-vault-border pt-4">
            <h3 className="text-sm font-medium mb-3 text-vault-accent">Authors</h3>
            <div className="space-y-3">
              <div><label className="block text-xs text-vault-muted mb-1">Writer / Author</label><input type="text" value={form.writer} onChange={e => handleChange('writer', e.target.value)} className={inputClass} /></div>
              <div><label className="block text-xs text-vault-muted mb-1">Penciler / Artist</label><input type="text" value={form.penciler} onChange={e => handleChange('penciler', e.target.value)} className={inputClass} /></div>
              <div><label className="block text-xs text-vault-muted mb-1">Cover Artist</label><input type="text" value={form.coverArtist} onChange={e => handleChange('coverArtist', e.target.value)} className={inputClass} /></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-vault-muted mb-1">Publisher</label><input type="text" value={form.publisher} onChange={e => handleChange('publisher', e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs text-vault-muted mb-1">Genre</label><input type="text" value={form.genre} onChange={e => handleChange('genre', e.target.value)} className={inputClass} /></div>
          </div>
          <div><label className="block text-xs text-vault-muted mb-1">Read Status</label>
            <select value={form.readStatus} onChange={e => handleChange('readStatus', e.target.value)} className={inputClass}>
              <option value="unread">Unread</option><option value="reading">Reading</option><option value="completed">Completed</option>
            </select>
          </div>
          <div><label className="block text-xs text-vault-muted mb-1">Summary</label><textarea value={form.summary} onChange={e => handleChange('summary', e.target.value)} rows={3} className={inputClass + " resize-none"} /></div>
          <div><label className="block text-xs text-vault-muted mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button key={tag.id} type="button" onClick={() => toggleTag(tag.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${comicTags.includes(tag.id) ? 'border-vault-accent bg-vault-accent/20 text-white' : 'border-vault-border bg-vault-bg text-vault-muted hover:border-vault-accent/50'}`}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color || '#6366f1' }} />{tag.name}
                </button>
              ))}
            </div>
          </div>
        </form>
        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.title.trim()} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm">
            {saving ? 'Saving...' : <><Check size={16} /> Save</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function MoveToFolderModal({ comic, onClose }) {
  const { folders, updateComic, fetchComics, fetchFolders } = useStore();
  const [selectedFolder, setSelectedFolder] = useState(comic.folderId || '');
  const [saving, setSaving] = useState(false);

  const handleMove = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/comics/${comic.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId: selectedFolder || null })
      });
      if (res.ok) {
        const updated = await res.json();
        updateComic(comic.id, updated);
        fetchComics();
        fetchFolders();
        onClose();
      }
    } catch (error) {
      console.error('Error moving comic:', error);
    } finally {
      setSaving(false);
    }
  };

  const renderFolderOption = (folder, level = 0) => {
    const options = [
      <option key={folder.id} value={folder.id} style={{ paddingLeft: `${level * 16 + 8}px` }}>{'  '.repeat(level)}{folder.name}</option>
    ];
    if (folder.children) {
      folder.children.forEach(child => { options.push(...renderFolderOption(child, level + 1)); });
    }
    return options;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <h2 className="text-lg font-semibold">Move to Folder</h2>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors"><X size={20} className="text-vault-muted" /></button>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-sm text-vault-muted">Move "<span className="text-white font-medium">{comic.title}</span>" to:</p>
          <select value={selectedFolder} onChange={e => setSelectedFolder(e.target.value)}
            className="w-full px-3 py-2.5 bg-vault-bg border border-vault-border rounded-xl text-sm focus:outline-none focus:border-vault-accent text-white">
            <option value="">Root (No folder)</option>
            {folders.map(folder => renderFolderOption(folder))}
          </select>
        </div>
        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">Cancel</button>
          <button onClick={handleMove} disabled={saving} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm">
            {saving ? 'Moving...' : <><Folder size={16} /> Move</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ChangeCoverModal({ comic, onClose }) {
  const { updateComic } = useStore();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPage, setSelectedPage] = useState(null);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const res = await fetch(`/api/comics/${comic.id}/pages`);
        if (res.ok) { const data = await res.json(); setPages(data); }
      } catch (error) { console.error('Error fetching pages:', error); }
      finally { setLoading(false); }
    };
    fetchPages();
  }, [comic.id]);

  const handleSetCover = async () => {
    if (selectedPage === null) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/comics/${comic.id}/cover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageIndex: selectedPage })
      });
      if (res.ok) {
        const updated = await res.json();
        updateComic(comic.id, { coverImage: updated.coverImage });
        onClose();
      }
    } catch (error) { console.error('Error changing cover:', error); }
    finally { setSaving(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <div><h2 className="text-lg font-semibold">Change Cover</h2><p className="text-sm text-vault-muted">Select a page to use as cover</p></div>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors"><X size={20} className="text-vault-muted" /></button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[calc(85vh-130px)]">
          {loading ? (
            <div className="grid grid-cols-4 gap-3">{[...Array(8)].map((_, i) => <div key={i} className="loading-shimmer rounded-lg aspect-[2/3]" />)}</div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12 text-vault-muted">No pages found.</div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {pages.map((page) => (
                <button key={page.index} onClick={() => setSelectedPage(page.index)}
                  className={`relative aspect-[2/3] rounded-lg overflow-hidden border-2 transition-all ${selectedPage === page.index ? 'border-vault-accent ring-2 ring-vault-accent/50 scale-105' : 'border-transparent hover:border-vault-border'}`}>
                  <img src={page.url} alt={`Page ${page.index + 1}`} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-center py-0.5"><span className="text-xs text-white">{page.index + 1}</span></div>
                  {selectedPage === page.index && (
                    <div className="absolute inset-0 flex items-center justify-center bg-vault-accent/20">
                      <div className="w-8 h-8 rounded-full bg-vault-accent flex items-center justify-center"><Check size={16} className="text-white" /></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">Cancel</button>
          <button onClick={handleSetCover} disabled={saving || selectedPage === null}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm">
            {saving ? 'Saving...' : <><Image size={16} /> Set as cover</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ManageCollectionsModal({ comic, onClose }) {
  const { collections, addComicToCollection, removeComicFromCollection } = useStore();
  const [comicCollectionIds, setComicCollectionIds] = useState(
    comic.collections ? comic.collections.map(cc => cc.collectionId) : []
  );
  const [toggling, setToggling] = useState(null);

  const handleToggle = async (collectionId) => {
    setToggling(collectionId);
    const isInCollection = comicCollectionIds.includes(collectionId);
    let success;
    if (isInCollection) {
      success = await removeComicFromCollection(collectionId, comic.id);
      if (success) setComicCollectionIds(prev => prev.filter(id => id !== collectionId));
    } else {
      success = await addComicToCollection(collectionId, comic.id);
      if (success) setComicCollectionIds(prev => [...prev, collectionId]);
    }
    setToggling(null);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <div>
            <h2 className="text-lg font-semibold">Manage Collections</h2>
            <p className="text-sm text-vault-muted truncate max-w-[250px]">{comic.title}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors"><X size={20} className="text-vault-muted" /></button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[50vh] space-y-2">
          {collections.length === 0 ? (
            <p className="text-sm text-vault-muted text-center py-6">No collections yet. Create one in Settings.</p>
          ) : (
            collections.map(collection => {
              const isActive = comicCollectionIds.includes(collection.id);
              return (
                <button key={collection.id} onClick={() => handleToggle(collection.id)} disabled={toggling === collection.id}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${isActive ? 'border-vault-accent bg-vault-accent/10' : 'border-vault-border bg-vault-bg hover:border-vault-accent/30'} disabled:opacity-50`}>
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: isActive ? '#6366f1' : collection.color || '#4b5563' }} />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm">{collection.name}</span>
                    {collection.description && <p className="text-xs text-vault-muted truncate">{collection.description}</p>}
                  </div>
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${isActive ? 'border-vault-accent bg-vault-accent' : 'border-vault-border'}`}>
                    {isActive && <Check size={12} className="text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
        <div className="p-4 border-t border-vault-border">
          <button onClick={onClose} className="w-full px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 text-sm font-medium">Done</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Library;
