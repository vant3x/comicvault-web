import { useState, useEffect } from 'react';
import { FolderPlus, Tag, Trash2, Plus, X, Check, Bookmark, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

function Settings() {
  const { 
    folders, tags, collections, 
    fetchFolders, fetchTags, fetchCollections,
    addFolder, addTag, removeFolder, removeTag,
    addCollection, removeCollection
  } = useStore();
  
  const [newFolderName, setNewFolderName] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#6366f1');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');
  const [newCollectionColor, setNewCollectionColor] = useState('#6366f1');
  const [activeTab, setActiveTab] = useState('folders');
  
  useEffect(() => {
    fetchFolders();
    fetchTags();
    fetchCollections();
  }, []);
  
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newFolderName })
      });
      
      if (res.ok) {
        const folder = await res.json();
        addFolder(folder);
        setNewFolderName('');
      }
    } catch (error) {
      console.error('Error creating folder:', error);
    }
  };
  
  const handleCreateTag = async (e) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    
    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTagName, color: newTagColor })
      });
      
      if (res.ok) {
        const tag = await res.json();
        addTag(tag);
        setNewTagName('');
      }
    } catch (error) {
      console.error('Error creating tag:', error);
    }
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newCollectionName, 
          description: newCollectionDesc,
          color: newCollectionColor 
        })
      });
      
      if (res.ok) {
        const collection = await res.json();
        addCollection({ ...collection, comicCount: 0 });
        setNewCollectionName('');
        setNewCollectionDesc('');
      }
    } catch (error) {
      console.error('Error creating collection:', error);
    }
  };
  
  const handleDeleteFolder = async (id) => {
    if (!confirm('Delete this folder? Comics will be moved to the root.')) return;
    
    try {
      await fetch(`/api/folders/${id}`, { method: 'DELETE' });
      removeFolder(id);
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };
  
  const handleDeleteTag = async (id) => {
    if (!confirm('Delete this tag?')) return;
    
    try {
      await fetch(`/api/tags/${id}`, { method: 'DELETE' });
      removeTag(id);
    } catch (error) {
      console.error('Error deleting tag:', error);
    }
  };

  const handleDeleteCollection = async (id) => {
    if (!confirm('Delete this collection? Comics will not be deleted.')) return;
    
    try {
      await fetch(`/api/collections/${id}`, { method: 'DELETE' });
      removeCollection(id);
    } catch (error) {
      console.error('Error deleting collection:', error);
    }
  };
  
  const tabs = [
    { key: 'folders', label: 'Folders', icon: FolderPlus },
    { key: 'tags', label: 'Tags', icon: Tag },
    { key: 'collections', label: 'Collections', icon: Library }
  ];
  
  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      <h1 className="text-xl sm:text-2xl font-bold">Settings</h1>
      
      <div className="flex gap-2 sm:gap-4 border-b border-vault-border overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-3 px-3 sm:px-4 font-medium transition-colors whitespace-nowrap min-h-[44px] ${
              activeTab === tab.key 
                ? 'text-vault-accent border-b-2 border-vault-accent' 
                : 'text-vault-muted hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </div>
          </button>
        ))}
      </div>
      
      <AnimatePresence mode="wait">
        {activeTab === 'folders' && (
          <motion.div
            key="folders"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <form onSubmit={handleCreateFolder} className="flex gap-2 sm:gap-3">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="New folder name..."
                className="flex-1 min-w-0 px-4 py-2.5 bg-vault-card border border-vault-border rounded-xl focus:outline-none focus:border-vault-accent transition-colors"
              />
              <button
                type="submit"
                disabled={!newFolderName.trim()}
                className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 min-h-[44px]"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Create</span>
              </button>
            </form>
            
            <div className="space-y-2">
              {folders.length === 0 ? (
                <div className="text-center py-8 text-vault-muted">
                  No folders yet. Create one to organize your comics.
                </div>
              ) : (
                folders.map((folder) => (
                  <motion.div
                    key={folder.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 bg-vault-card rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: folder.color || '#6366f1' }}
                      />
                      <span className="font-medium">{folder.name}</span>
                      <span className="text-sm text-vault-muted">
                        {folder.comicCount || folder.comics?.length || 0} comics
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteFolder(folder.id)}
                      className="p-2 text-vault-muted hover:text-red-400 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
        
        {activeTab === 'tags' && (
          <motion.div
            key="tags"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <form onSubmit={handleCreateTag} className="flex gap-2 sm:gap-3">
              <input
                type="color"
                value={newTagColor}
                onChange={(e) => setNewTagColor(e.target.value)}
                className="w-11 h-11 rounded-lg cursor-pointer bg-transparent flex-shrink-0"
              />
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="New tag name..."
                className="flex-1 min-w-0 px-4 py-2.5 bg-vault-card border border-vault-border rounded-xl focus:outline-none focus:border-vault-accent transition-colors"
              />
              <button
                type="submit"
                disabled={!newTagName.trim()}
                className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 min-h-[44px]"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Create</span>
              </button>
            </form>
            
            <div className="flex flex-wrap gap-3">
              {tags.length === 0 ? (
                <div className="text-center py-8 text-vault-muted w-full">
                  No tags yet. Create tags to categorize your comics.
                </div>
              ) : (
                tags.map((tag) => (
                  <motion.div
                    key={tag.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="tag-pill bg-vault-card border border-vault-border group"
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span>{tag.name}</span>
                    <span className="text-vault-muted text-xs">({tag.comicCount})</span>
                    <button
                      onClick={() => handleDeleteTag(tag.id)}
                      className="ml-1 text-vault-muted sm:opacity-0 sm:group-hover:opacity-100 hover:text-red-400 transition-all min-w-[32px] min-h-[32px] flex items-center justify-center"
                    >
                      <X size={14} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'collections' && (
          <motion.div
            key="collections"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <form onSubmit={handleCreateCollection} className="space-y-3">
              <div className="flex gap-2 sm:gap-3">
                <input
                  type="color"
                  value={newCollectionColor}
                  onChange={(e) => setNewCollectionColor(e.target.value)}
                  className="w-11 h-11 rounded-lg cursor-pointer bg-transparent flex-shrink-0"
                />
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder="Collection name..."
                  className="flex-1 min-w-0 px-4 py-2.5 bg-vault-card border border-vault-border rounded-xl focus:outline-none focus:border-vault-accent transition-colors"
                />
                <button
                  type="submit"
                  disabled={!newCollectionName.trim()}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 min-h-[44px]"
                >
                  <Plus size={18} />
                  <span className="hidden sm:inline">Create</span>
                </button>
              </div>
              <input
                type="text"
                value={newCollectionDesc}
                onChange={(e) => setNewCollectionDesc(e.target.value)}
                placeholder="Description (optional)..."
                className="w-full px-4 py-2.5 bg-vault-card border border-vault-border rounded-xl focus:outline-none focus:border-vault-accent transition-colors text-sm"
              />
            </form>
            
            <div className="space-y-2">
              {collections.length === 0 ? (
                <div className="text-center py-8 text-vault-muted">
                  No collections yet. Create collections to group comics flexibly.
                </div>
              ) : (
                collections.map((col) => (
                  <motion.div
                    key={col.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 bg-vault-card rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: col.color || '#6366f1' }}
                      >
                        <Bookmark size={14} className="text-white" />
                      </div>
                      <div>
                        <span className="font-medium">{col.name}</span>
                        {col.description && (
                          <p className="text-xs text-vault-muted">{col.description}</p>
                        )}
                      </div>
                      <span className="text-sm text-vault-muted">
                        {col.comicCount || 0} comics
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteCollection(col.id)}
                      className="p-2 text-vault-muted hover:text-red-400 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Settings;
