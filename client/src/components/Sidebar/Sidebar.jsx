import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  FolderTree, 
  Tag, 
  Settings, 
  Upload, 
  ChevronDown, 
  ChevronRight,
  Plus,
  Home,
  Clock,
  Star,
  Hash,
  Bookmark,
  Library as LibraryIcon,
  X
} from 'lucide-react';
import useStore from '../../store/useStore';
import FolderTreeItem from './FolderTreeItem';

function Sidebar({ isOpen, onToggle, onClose, isMobile }) {
  const location = useLocation();
  const { 
    folders, tags, collections, 
    fetchFolders, fetchTags, fetchCollections,
    currentFolder, setCurrentFolder,
    currentCollection, setCurrentCollection,
    currentPublisher, setCurrentPublisher,
    selectedTags, setSelectedTags,
    fetchComics, updateComic
  } = useStore();
  
  const [expandedSections, setExpandedSections] = useState({
    folders: true,
    tags: true,
    collections: true
  });
  
  useEffect(() => {
    fetchFolders();
    fetchTags();
    fetchCollections();
  }, []);
  
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  const handleTagClick = (tagId) => {
    setSelectedTags([tagId]);
    setTimeout(() => fetchComics(), 0);
  };

  const [allDragOver, setAllDragOver] = useState(false);
  
  const handleAllDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setAllDragOver(true);
  }, []);
  
  const handleAllDragLeave = useCallback((e) => {
    if (e.currentTarget && !e.currentTarget.contains(e.relatedTarget)) {
      setAllDragOver(false);
    }
  }, []);
  
  const handleAllDrop = useCallback(async (e) => {
    e.preventDefault();
    setAllDragOver(false);
    
    const comicId = e.dataTransfer.getData('application/comic-id');
    if (!comicId) return;
    
    try {
      const res = await fetch(`/api/comics/${comicId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId: null })
      });
      
      if (res.ok) {
        const updated = await res.json();
        updateComic(comicId, updated);
        fetchComics();
        fetchFolders();
      }
    } catch (error) {
      console.error('Error moving comic:', error);
    }
  }, [updateComic, fetchComics, fetchFolders]);
  
  const handleNavClick = () => {
    setCurrentFolder(null);
    setCurrentCollection(null);
    setCurrentPublisher(null);
    setSelectedTags([]);
    setTimeout(() => fetchComics(), 0);
  };

  const navItems = [
    { icon: Home, label: 'All Comics', path: '/' },
    { icon: Clock, label: 'Recently Read', path: '/?recent=true' },
    { icon: Star, label: 'Favorites', path: '/?favorites=true' }
  ];
  
  return (
    <aside 
      className={`fixed left-0 top-0 h-full bg-vault-card border-r border-vault-border z-40 transition-all duration-300 ${
        isOpen ? 'w-64 translate-x-0' : (isMobile ? 'w-64 -translate-x-full' : 'w-16')
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-vault-border">
          <div className="flex items-center gap-3">
            {isMobile && (
              <button onClick={onClose} className="toolbar-btn min-w-[44px] min-h-[44px]">
                <X size={20} />
              </button>
            )}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-vault-accent to-purple-600 flex items-center justify-center flex-shrink-0">
              <BookOpen size={20} className="text-white" />
            </div>
            {isOpen && (
              <div className="animate-fade-in min-w-0">
                <h1 className="font-bold text-lg truncate">ComicVault</h1>
                <p className="text-xs text-vault-muted truncate">Personal Library</p>
              </div>
            )}
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={handleNavClick}
              className={`sidebar-item flex items-center gap-3 ${
                location.pathname === item.path && !currentFolder && !currentCollection ? 'active' : ''
              }`}
            >
              <item.icon size={20} />
              {isOpen && <span>{item.label}</span>}
            </Link>
          ))}
          
          {/* Folders */}
          <div className="pt-4 pb-2">
            <button
              onClick={() => toggleSection('folders')}
              className="flex items-center gap-2 text-vault-muted text-sm font-medium w-full px-2"
            >
              {expandedSections.folders ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <FolderTree size={14} />
              {isOpen && <span>Folders</span>}
            </button>
          </div>
          
          {isOpen && expandedSections.folders && (
            <div className="space-y-1 animate-slide-down">
              <button
                onClick={() => { setCurrentFolder(null); setSelectedTags([]); setTimeout(() => fetchComics(), 0); }}
                onDragOver={handleAllDragOver}
                onDragLeave={handleAllDragLeave}
                onDrop={handleAllDrop}
                className={`sidebar-item w-full flex items-center gap-2 transition-all ${
                  !currentFolder ? 'active' : ''
                } ${allDragOver ? 'bg-vault-accent/20 border border-vault-accent/50' : ''}`}
              >
                <Hash size={16} className={allDragOver ? 'text-vault-accent' : ''} />
                <span className={allDragOver ? 'text-vault-accent font-medium' : ''}>All</span>
              </button>
              
              {folders.map((folder) => (
                <FolderTreeItem
                  key={folder.id}
                  folder={folder}
                  level={0}
                />
              ))}
            </div>
          )}

          {/* Collections */}
          <div className="pt-4 pb-2">
            <button
              onClick={() => toggleSection('collections')}
              className="flex items-center gap-2 text-vault-muted text-sm font-medium w-full px-2"
            >
              {expandedSections.collections ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <LibraryIcon size={14} />
              {isOpen && <span>Collections</span>}
            </button>
          </div>
          
          {isOpen && expandedSections.collections && (
            <div className="space-y-1 animate-slide-down">
              {collections.length === 0 ? (
                <p className="text-xs text-vault-muted px-2 py-1">No collections yet</p>
              ) : (
                collections.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => { setCurrentCollection(col.id); setTimeout(() => fetchComics(), 0); }}
                    className={`sidebar-item w-full flex items-center gap-2 ${
                      currentCollection === col.id ? 'active' : ''
                    }`}
                  >
                    <div 
                      className="w-4 h-4 rounded flex items-center justify-center"
                      style={{ backgroundColor: col.color || '#6366f1' }}
                    >
                      <Bookmark size={10} className="text-white" />
                    </div>
                    <span className="flex-1 text-left truncate">{col.name}</span>
                    <span className="text-xs text-vault-muted bg-vault-bg px-2 py-0.5 rounded-full">
                      {col.comicCount}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
          
          {/* Tags */}
          <div className="pt-4 pb-2">
            <button
              onClick={() => toggleSection('tags')}
              className="flex items-center gap-2 text-vault-muted text-sm font-medium w-full px-2"
            >
              {expandedSections.tags ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <Tag size={14} />
              {isOpen && <span>Tags</span>}
            </button>
          </div>
          
          {isOpen && expandedSections.tags && (
            <div className="space-y-1 animate-slide-down">
              {selectedTags.length > 0 && (
                <button
                  onClick={() => { setSelectedTags([]); setTimeout(() => fetchComics(), 0); }}
                  className="sidebar-item w-full flex items-center gap-2 text-red-400 hover:text-red-300"
                >
                  <X size={16} />
                  <span className="text-xs">Clear filter</span>
                </button>
              )}
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => handleTagClick(tag.id)}
                  className={`sidebar-item w-full flex items-center gap-2 ${
                    selectedTags.includes(tag.id) ? 'active' : ''
                  }`}
                >
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: tag.color || '#6366f1' }}
                  />
                  <span>{tag.name}</span>
                  <span className="ml-auto text-xs text-vault-muted">
                    {tag.comicCount}
                  </span>
                </button>
              ))}
            </div>
          )}
        </nav>
        
        <div className="p-4 border-t border-vault-border">
          <Link
            to="/settings"
            className={`sidebar-item flex items-center gap-3 ${
              location.pathname === '/settings' ? 'active' : ''
            }`}
          >
            <Settings size={20} />
            {isOpen && <span>Settings</span>}
          </Link>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
