import { Link, useNavigate } from 'react-router-dom';
import { Book, MoreVertical, Eye, Edit2, Trash2, Folder, FolderOpen, X, Check, Image, Bookmark } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';

function ComicCard({ comic }) {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showCollectionsModal, setShowCollectionsModal] = useState(false);
  const navigate = useNavigate();
  const { removeComic, updateComic, folders, fetchComics } = useStore();
  
  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this comic?')) {
      try {
        const response = await fetch(`/api/comics/${comic.id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete comic');
        removeComic(comic.id);
      } catch (error) {
        console.error('Error deleting comic:', error);
        alert('Could not delete the comic.');
      }
    }
    setShowMenu(false);
  };

  const handleRead = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    navigate(`/comic/${comic.id}`);
  };

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    setShowEditModal(true);
  };

  const handleMoveToFolder = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    setShowMoveModal(true);
  };

  const handleChangeCover = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    setShowCoverModal(true);
  };

  const handleManageCollections = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    setShowCollectionsModal(true);
  };
  
  const handleDragStart = (e) => {
    e.dataTransfer.setData('application/comic-id', comic.id);
    e.dataTransfer.effectAllowed = 'move';
    
    const dragEl = document.createElement('div');
    dragEl.className = 'fixed pointer-events-none z-[9999] opacity-90';
    dragEl.style.width = '80px';
    dragEl.style.height = '120px';
    dragEl.style.borderRadius = '8px';
    dragEl.style.overflow = 'hidden';
    dragEl.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';
    
    if (comic.coverImage) {
      const img = document.createElement('img');
      img.src = comic.coverImage;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      dragEl.appendChild(img);
    } else {
      dragEl.style.background = '#1a1a24';
      dragEl.style.display = 'flex';
      dragEl.style.alignItems = 'center';
      dragEl.style.justifyContent = 'center';
      dragEl.textContent = comic.title.slice(0, 2);
    }
    
    document.body.appendChild(dragEl);
    e.dataTransfer.setDragImage(dragEl, 40, 60);
    requestAnimationFrame(() => dragEl.remove());
  };
  
  const readProgress = comic.readProgress;
  const progressPercent = readProgress && readProgress.totalPages > 0
    ? Math.round((readProgress.currentPage / readProgress.totalPages) * 100)
    : 0;
  
  return (
    <div 
      className="comic-card group block relative"
      draggable
      onDragStart={handleDragStart}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      tabIndex={0}
    >
      <div className="relative aspect-[2/3] bg-vault-card rounded-xl overflow-hidden" >
        <Link
  to={`/comic/${comic.id}`}
  className="relative z-10 block w-full h-full cursor-pointer"
>
          {comic.coverImage ? (
            <img  
              src={comic.coverImage} 
              alt={comic.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                isHovered ? 'scale-110' : 'scale-100'
              }`}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-vault-card to-vault-hover flex items-center justify-center">
              <Book size={48} className="text-vault-muted" />
            </div>
          )}
          
          <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}>
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="font-semibold text-white truncate mb-1">{comic.title}</h3>
              <p className="text-sm text-gray-300 truncate">
                {comic.series && `${comic.series} `}
                {comic.number && `#${comic.number}`}
              </p>
            </div>
          </div>
          
          {progressPercent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-vault-border">
              <div 
                className="h-full bg-gradient-to-r from-vault-accent to-vault-accentLight transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
          
          {comic.readStatus === 'reading' && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-vault-accent text-white text-xs font-medium rounded-md">
              Reading
            </div>
          )}
          
          {comic.readStatus === 'completed' && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-md">
              Completed
            </div>
          )}
        </Link>
        
        <div className={`absolute top-2 right-2 z-20 transition-opacity duration-300 ${
          isHovered || showMenu ? 'opacity-100' : 'opacity-0'
        }`}>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            type="button"
            className="p-2.5 bg-black/50 rounded-lg hover:bg-black/70 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <MoreVertical size={16} className="text-white" />
          </button>
          
          {showMenu && (
            <div
              className="absolute right-0 bottom-full mb-2 sm:bottom-auto sm:top-10 w-44 bg-vault-card border border-vault-border rounded-xl shadow-xl overflow-hidden animate-scale-in z-30"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleRead}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Eye size={16} />
                <span>Read</span>
              </button>
              <button
                type="button"
                onClick={handleEdit}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Edit2 size={16} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={handleChangeCover}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Image size={16} />
                <span>Change cover</span>
              </button>
              <button
                type="button"
                onClick={handleMoveToFolder}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Folder size={16} />
                <span>Move to folder</span>
              </button>
              <button
                type="button"
                onClick={handleManageCollections}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-vault-hover transition-colors text-left text-sm"
              >
                <Bookmark size={16} />
                <span>Manage collections</span>
              </button>
              <div className="border-t border-vault-border">
                <button
                  type="button"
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
      
      <Link 
        to={`/comic/${comic.id}`}
        className="mt-3 px-1 block"
      >
        <h3 className="font-medium truncate group-hover:text-vault-accent transition-colors">
          {comic.title}
        </h3>
        <p className="text-sm text-vault-muted truncate">
          {comic.writer || 'Unknown author'}
        </p>
      </Link>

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
        if (res.ok) {
          const data = await res.json();
          setPages(data);
        }
      } catch (error) {
        console.error('Error fetching pages:', error);
      } finally {
        setLoading(false);
      }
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
    } catch (error) {
      console.error('Error changing cover:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <div>
            <h2 className="text-lg font-semibold">Change Cover</h2>
            <p className="text-sm text-vault-muted">Select a page to use as cover</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors">
            <X size={20} className="text-vault-muted" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(85vh-130px)]">
          {loading ? (
            <div className="grid grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="loading-shimmer rounded-lg aspect-[2/3]" />
              ))}
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12 text-vault-muted">
              No pages found. The comic may need to be opened first.
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {pages.map((page) => (
                <button
                  key={page.index}
                  onClick={() => setSelectedPage(page.index)}
                  className={`relative aspect-[2/3] rounded-lg overflow-hidden border-2 transition-all ${
                    selectedPage === page.index
                      ? 'border-vault-accent ring-2 ring-vault-accent/50 scale-105'
                      : 'border-transparent hover:border-vault-border'
                  }`}
                >
                  <img
                    src={page.url}
                    alt={`Page ${page.index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-center py-0.5">
                    <span className="text-xs text-white">{page.index + 1}</span>
                  </div>
                  {selectedPage === page.index && (
                    <div className="absolute inset-0 flex items-center justify-center bg-vault-accent/20">
                      <div className="w-8 h-8 rounded-full bg-vault-accent flex items-center justify-center">
                        <Check size={16} className="text-white" />
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">
            Cancel
          </button>
          <button 
            onClick={handleSetCover} 
            disabled={saving || selectedPage === null} 
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm"
          >
            {saving ? 'Saving...' : <><Image size={16} /> Set as cover</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <h2 className="text-lg font-semibold">Edit Comic</h2>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors">
            <X size={20} className="text-vault-muted" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 overflow-y-auto max-h-[calc(85vh-130px)] space-y-4">
          <div>
            <label className="block text-xs text-vault-muted mb-1">Title *</label>
            <input type="text" value={form.title} onChange={e => handleChange('title', e.target.value)} className={inputClass} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-vault-muted mb-1">Series</label>
              <input type="text" value={form.series} onChange={e => handleChange('series', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs text-vault-muted mb-1">Number</label>
              <input type="number" value={form.number} onChange={e => handleChange('number', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-vault-muted mb-1">Year</label>
              <input type="number" value={form.year} onChange={e => handleChange('year', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs text-vault-muted mb-1">Language</label>
              <input type="text" value={form.language} onChange={e => handleChange('language', e.target.value)} className={inputClass} placeholder="en" />
            </div>
          </div>

          <div className="border-t border-vault-border pt-4">
            <h3 className="text-sm font-medium mb-3 text-vault-accent">Authors</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-vault-muted mb-1">Writer / Author</label>
                <input type="text" value={form.writer} onChange={e => handleChange('writer', e.target.value)} className={inputClass} placeholder="e.g. Stan Lee" />
              </div>
              <div>
                <label className="block text-xs text-vault-muted mb-1">Penciler / Artist</label>
                <input type="text" value={form.penciler} onChange={e => handleChange('penciler', e.target.value)} className={inputClass} placeholder="e.g. Jack Kirby" />
              </div>
              <div>
                <label className="block text-xs text-vault-muted mb-1">Cover Artist</label>
                <input type="text" value={form.coverArtist} onChange={e => handleChange('coverArtist', e.target.value)} className={inputClass} placeholder="e.g. Alex Ross" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-vault-muted mb-1">Publisher</label>
              <input type="text" value={form.publisher} onChange={e => handleChange('publisher', e.target.value)} className={inputClass} placeholder="e.g. Marvel" />
            </div>
            <div>
              <label className="block text-xs text-vault-muted mb-1">Genre</label>
              <input type="text" value={form.genre} onChange={e => handleChange('genre', e.target.value)} className={inputClass} placeholder="e.g. Superhero" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-vault-muted mb-1">Read Status</label>
            <select value={form.readStatus} onChange={e => handleChange('readStatus', e.target.value)} className={inputClass}>
              <option value="unread">Unread</option>
              <option value="reading">Reading</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-vault-muted mb-1">Summary</label>
            <textarea value={form.summary} onChange={e => handleChange('summary', e.target.value)} rows={3} className={inputClass + " resize-none"} />
          </div>

          <div>
            <label className="block text-xs text-vault-muted mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    comicTags.includes(tag.id)
                      ? 'border-vault-accent bg-vault-accent/20 text-white'
                      : 'border-vault-border bg-vault-bg text-vault-muted hover:border-vault-accent/50'
                  }`}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color || '#6366f1' }} />
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving || !form.title.trim()} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm">
            {saving ? 'Saving...' : <><Check size={16} /> Save</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function MoveToFolderModal({ comic, onClose }) {
  const { folders, updateComic, fetchComics } = useStore();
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
      <option key={folder.id} value={folder.id} style={{ paddingLeft: `${level * 16 + 8}px` }}>
        {'  '.repeat(level)}{folder.name}
      </option>
    ];
    if (folder.children) {
      folder.children.forEach(child => {
        options.push(...renderFolderOption(child, level + 1));
      });
    }
    return options;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <h2 className="text-lg font-semibold">Move to Folder</h2>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors">
            <X size={20} className="text-vault-muted" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <p className="text-sm text-vault-muted">
            Move "<span className="text-white font-medium">{comic.title}</span>" to:
          </p>

          <select
            value={selectedFolder}
            onChange={e => setSelectedFolder(e.target.value)}
            className="w-full px-3 py-2.5 bg-vault-bg border border-vault-border rounded-xl text-sm focus:outline-none focus:border-vault-accent text-white"
          >
            <option value="">Root (No folder)</option>
            {folders.map(folder => renderFolderOption(folder))}
          </select>
        </div>

        <div className="flex gap-3 p-4 border-t border-vault-border">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-vault-border rounded-xl hover:bg-vault-hover transition-colors text-sm">
            Cancel
          </button>
          <button onClick={handleMove} disabled={saving} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 text-sm">
            {saving ? 'Moving...' : <><FolderOpen size={16} /> Move</>}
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-vault-card border border-vault-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-vault-border">
          <div>
            <h2 className="text-lg font-semibold">Manage Collections</h2>
            <p className="text-sm text-vault-muted truncate max-w-[250px]">{comic.title}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-vault-hover rounded-lg transition-colors">
            <X size={20} className="text-vault-muted" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[50vh] space-y-2">
          {collections.length === 0 ? (
            <p className="text-sm text-vault-muted text-center py-6">
              No collections yet. Create one in Settings.
            </p>
          ) : (
            collections.map(collection => {
              const isActive = comicCollectionIds.includes(collection.id);
              return (
                <button
                  key={collection.id}
                  onClick={() => handleToggle(collection.id)}
                  disabled={toggling === collection.id}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                    isActive
                      ? 'border-vault-accent bg-vault-accent/10'
                      : 'border-vault-border bg-vault-bg hover:border-vault-accent/30'
                  } disabled:opacity-50`}
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: isActive ? '#6366f1' : collection.color || '#4b5563' }}
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm">{collection.name}</span>
                    {collection.description && (
                      <p className="text-xs text-vault-muted truncate">{collection.description}</p>
                    )}
                  </div>
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    isActive
                      ? 'border-vault-accent bg-vault-accent'
                      : 'border-vault-border'
                  }`}>
                    {isActive && <Check size={12} className="text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-vault-border">
          <button onClick={onClose} className="w-full px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 text-sm font-medium">
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default ComicCard;
