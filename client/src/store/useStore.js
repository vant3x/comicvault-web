import { create } from 'zustand';

const useStore = create((set, get) => ({
  comics: [],
  folders: [],
  tags: [],
  collections: [],
  currentFolder: null,
  currentCollection: null,
  currentPublisher: null,
  searchQuery: '',
  selectedTags: [],
  viewMode: 'grid',
  loading: false,
  
  setComics: (comics) => set({ comics }),
  setFolders: (folders) => set({ folders }),
  setTags: (tags) => set({ tags }),
  setCollections: (collections) => set({ collections }),
  setCurrentFolder: (folder) => set({ currentFolder: folder, currentCollection: null, currentPublisher: null }),
  setCurrentCollection: (collection) => set({ currentCollection: collection, currentFolder: null, currentPublisher: null }),
  setCurrentPublisher: (publisher) => set({ currentPublisher: publisher, currentFolder: null, currentCollection: null }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedTags: (tags) => set({ selectedTags: tags }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setLoading: (loading) => set({ loading }),
  
  addComic: (comic) => set((state) => ({
    comics: [comic, ...state.comics]
  })),
  
  removeComic: (id) => set((state) => ({
    comics: state.comics.filter(c => c.id !== id)
  })),
  
  updateComic: (id, updates) => set((state) => ({
    comics: state.comics.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  
  addFolder: (folder) => set((state) => ({
    folders: [...state.folders, folder]
  })),
  
  removeFolder: (id) => set((state) => ({
    folders: state.folders.filter(f => f.id !== id)
  })),
  
  addTag: (tag) => set((state) => ({
    tags: [...state.tags, tag]
  })),
  
  removeTag: (id) => set((state) => ({
    tags: state.tags.filter(t => t.id !== id)
  })),

  addCollection: (collection) => set((state) => ({
    collections: [...state.collections, collection]
  })),

  removeCollection: (id) => set((state) => ({
    collections: state.collections.filter(c => c.id !== id)
  })),
  
  fetchComics: async () => {
    set({ loading: true });
    try {
      const { currentFolder, currentCollection, currentPublisher, searchQuery, selectedTags } = get();
      
      const params = new URLSearchParams();
      
      if (currentFolder) params.append('folderId', currentFolder);
      if (currentCollection) params.append('collection', currentCollection);
      if (currentPublisher) params.append('publisher', currentPublisher);
      if (searchQuery) params.append('search', searchQuery);
      if (selectedTags.length > 0) {
        params.append('tags', selectedTags.join(','));
      }
      
      const res = await fetch(`/api/comics?${params}`);
      const data = await res.json();
      set({ comics: data, loading: false });
    } catch (error) {
      console.error('Error fetching comics:', error);
      set({ loading: false });
    }
  },
  
  fetchFolders: async () => {
    try {
      const res = await fetch('/api/folders');
      const data = await res.json();
      set({ folders: data });
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  },
  
  fetchTags: async () => {
    try {
      const res = await fetch('/api/tags');
      const data = await res.json();
      set({ tags: data });
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  },

  fetchCollections: async () => {
    try {
      const res = await fetch('/api/collections');
      const data = await res.json();
      set({ collections: data });
    } catch (error) {
      console.error('Error fetching collections:', error);
    }
  },

  addComicToCollection: async (collectionId, comicId) => {
    try {
      const res = await fetch(`/api/collections/${collectionId}/comics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comicId })
      });
      if (!res.ok) throw new Error('Failed to add comic to collection');
      return true;
    } catch (error) {
      console.error('Error adding comic to collection:', error);
      return false;
    }
  },

  removeComicFromCollection: async (collectionId, comicId) => {
    try {
      const res = await fetch(`/api/collections/${collectionId}/comics/${comicId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to remove comic from collection');
      return true;
    } catch (error) {
      console.error('Error removing comic from collection:', error);
      return false;
    }
  }
}));

export default useStore;
