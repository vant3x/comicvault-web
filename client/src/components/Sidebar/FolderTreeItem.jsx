import { useState, useRef, useCallback } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-react';
import useStore from '../../store/useStore';

function FolderTreeItem({ folder, level = 0 }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const expandTimerRef = useRef(null);
  const { currentFolder, setCurrentFolder, setSelectedTags, fetchComics, fetchFolders, updateComic } = useStore();
  
  const hasChildren = folder.children && folder.children.length > 0;
  const isActive = currentFolder === folder.id;
  
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (!isDragOver) {
      setIsDragOver(true);
      
      if (hasChildren && !isExpanded) {
        expandTimerRef.current = setTimeout(() => {
          setIsExpanded(true);
        }, 800);
      }
    }
  }, [isDragOver, hasChildren, isExpanded]);
  
  const handleDragLeave = useCallback((e) => {
    if (e.currentTarget && !e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
      if (expandTimerRef.current) {
        clearTimeout(expandTimerRef.current);
        expandTimerRef.current = null;
      }
    }
  }, []);
  
  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (expandTimerRef.current) {
      clearTimeout(expandTimerRef.current);
      expandTimerRef.current = null;
    }
    
    const comicId = e.dataTransfer.getData('application/comic-id');
    if (!comicId) return;
    
    try {
      const res = await fetch(`/api/comics/${comicId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId: folder.id })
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
  }, [folder.id, updateComic, fetchComics, fetchFolders]);
  
  return (
    <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
      <button
        onClick={() => {
          setCurrentFolder(folder.id);
          setSelectedTags([]);
          if (hasChildren) setIsExpanded(!isExpanded);
          setTimeout(() => fetchComics(), 0);
        }}
        className={`sidebar-item w-full flex items-center gap-2 transition-all ${
          isActive ? 'active' : ''
        } ${isDragOver ? 'bg-vault-accent/20 border border-vault-accent/50' : ''}`}
        style={{ paddingLeft: `${(level * 12) + 8}px` }}
      >
        {hasChildren ? (
          isExpanded ? (
            <ChevronDown size={14} className="text-vault-muted" />
          ) : (
            <ChevronRight size={14} className="text-vault-muted" />
          )
        ) : (
          <span className="w-3.5" />
        )}
        
        {isActive ? (
          <FolderOpen size={16} className="text-vault-accent" />
        ) : (
          <Folder size={16} className={isDragOver ? 'text-vault-accent' : 'text-vault-muted'} />
        )}
        
        <span className={`flex-1 text-left truncate ${isDragOver ? 'text-vault-accent font-medium' : ''}`}>
          {folder.name}
        </span>
        
        {folder.comicCount > 0 && (
          <span className="text-xs text-vault-muted bg-vault-bg px-2 py-0.5 rounded-full">
            {folder.comicCount}
          </span>
        )}
      </button>
      
      {isExpanded && hasChildren && (
        <div className="animate-slide-down">
          {folder.children.map((child) => (
            <FolderTreeItem
              key={child.id}
              folder={child}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default FolderTreeItem;
