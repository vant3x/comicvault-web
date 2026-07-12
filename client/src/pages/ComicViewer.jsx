import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  Maximize, 
  Minimize, 
  ZoomIn, 
  ZoomOut, 
  Grid, 
  Settings,
  ChevronLeft,
  ChevronRight,
  RotateCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

function ComicViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { comics, fetchComics } = useStore();
  
  const [comic, setComic] = useState(null);
  const [pages, setPages] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [pageDirection, setPageDirection] = useState('left');
  const [doublePage, setDoublePage] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const lastTouchRef = useRef(null);
  
  const isZoomed = zoom > 100;
  
  useEffect(() => {
    loadComic();
  }, [id]);
  
  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [currentPage, zoom]);
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
          goToPrevPage();
          break;
        case 'ArrowRight':
        case 'd':
          goToNextPage();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'g':
          setShowThumbnails(!showThumbnails);
          break;
        case '+':
        case '=':
          zoomIn();
          break;
        case '-':
          zoomOut();
          break;
        case '0':
          setZoom(100);
          break;
        case 'Escape':
          if (isFullscreen) {
            document.exitFullscreen();
          }
          break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, pages.length, isFullscreen, showThumbnails]);
  
  const loadComic = async () => {
    try {
      const res = await fetch(`/api/comics/${id}`);
      const data = await res.json();
      setComic(data);
      
      const pagesRes = await fetch(`/api/comics/${id}/pages`);
      const pagesData = await pagesRes.json();
      const pagesArray = Array.isArray(pagesData) ? pagesData : (pagesData?.pages ?? []);
      setPages(pagesArray);
      
      if (data.readProgress) {
        setCurrentPage(data.readProgress.currentPage);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading comic:', error);
      setLoading(false);
    }
  };
  
  const goToNextPage = useCallback(() => {
    if (currentPage < pages.length - 1) {
      setPageDirection('left');
      setCurrentPage(prev => prev + 1);
      saveProgress(currentPage + 1);
    }
  }, [currentPage, pages.length, id]);
  
  const goToPrevPage = useCallback(() => {
    if (currentPage > 0) {
      setPageDirection('right');
      setCurrentPage(prev => prev - 1);
      saveProgress(currentPage - 1);
    }
  }, [currentPage, id]);
  
  const saveProgress = async (page) => {
    try {
      await fetch(`/api/comics/${id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPage: page,
          totalPages: pages.length
        })
      });
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };
  
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };
  
  const zoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 300));
  };
  
  const zoomOut = () => {
    const newZoom = Math.max(zoom - 25, 50);
    setZoom(newZoom);
    if (newZoom <= 100) {
      setPan({ x: 0, y: 0 });
    }
  };
  
  const handleWheel = useCallback((e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -10 : 10;
      setZoom(prev => {
        const newZoom = Math.min(Math.max(prev + delta, 50), 300);
        if (newZoom <= 100) {
          setPan({ x: 0, y: 0 });
        }
        return newZoom;
      });
    }
  }, []);
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);
  
  const handleMouseDown = (e) => {
    if (!isZoomed) return;
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setPanStart({ ...pan });
  };
  
  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setPan({
      x: panStart.x + dx,
      y: panStart.y + dy
    });
  }, [isDragging, dragStart, panStart]);
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);
  
  const handleTouchStart = (e) => {
    if (isZoomed) {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
        setPanStart({ ...pan });
      }
    } else {
      const touch = e.touches[0];
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    }
  };
  
  const handleTouchMove = (e) => {
    if (isZoomed && lastTouchRef.current) {
      if (e.touches.length === 1) {
        e.preventDefault();
        const touch = e.touches[0];
        const dx = touch.clientX - lastTouchRef.current.x;
        const dy = touch.clientY - lastTouchRef.current.y;
        setPan({
          x: panStart.x + dx,
          y: panStart.y + dy
        });
      }
    }
  };
  
  const handleTouchEnd = (e) => {
    if (!isZoomed && lastTouchRef.current) {
      const touch = e.changedTouches[0];
      const dx = touch.clientX - lastTouchRef.current.x;
      const dy = touch.clientY - lastTouchRef.current.y;
      const dt = Date.now() - lastTouchRef.current.time;
      
      if (Math.abs(dx) > 50 && Math.abs(dy) < 100 && dt < 500) {
        if (dx > 0) {
          goToPrevPage();
        } else {
          goToNextPage();
        }
      }
    }
    lastTouchRef.current = null;
  };
  
  const goToPage = (pageNum) => {
    setPageDirection(pageNum > currentPage ? 'left' : 'right');
    setCurrentPage(pageNum);
    setShowThumbnails(false);
    saveProgress(pageNum);
  };
  
  const pageVariants = {
    enter: (direction) => ({
      x: direction === 'left' ? 1000 : -1000,
      opacity: 0,
      scale: 0.8
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction) => ({
      x: direction === 'left' ? -1000 : 1000,
      opacity: 0,
      scale: 0.8
    })
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-vault-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-vault-muted animate-pulse">Loading comic...</p>
        </div>
      </div>
    );
  }
  
  if (!comic) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] animate-fade-in">
        <h2 className="text-2xl font-bold mb-4">Comic not found</h2>
        <Link to="/" className="text-vault-accent hover:underline">
          Back to library
        </Link>
      </div>
    );
  }
  
  return (
    <div 
      ref={containerRef}
      className={`flex flex-col ${isFullscreen ? 'bg-black' : ''}`}
    >
      <div className={`flex items-center justify-between p-2 sm:p-4 ${isFullscreen ? 'bg-black/80' : 'bg-vault-card/50'} backdrop-blur-lg rounded-xl mb-2 sm:mb-4`}>
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={() => navigate('/')}
            className="toolbar-btn"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="hidden sm:block min-w-0">
            <h2 className="font-semibold truncate max-w-[200px] md:max-w-md">{comic.title}</h2>
            <p className="text-sm text-vault-muted">
              Page {currentPage + 1} of {pages.length}
            </p>
          </div>
          <p className="sm:hidden text-xs text-vault-muted">
            {currentPage + 1}/{pages.length}
          </p>
        </div>
        
        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={zoomOut} className="toolbar-btn" title="Zoom out (-)">
            <ZoomOut size={18} />
          </button>
          
          <span className="text-xs sm:text-sm text-vault-muted w-10 sm:w-12 text-center">{zoom}%</span>
          
          <button onClick={zoomIn} className="toolbar-btn" title="Zoom in (+)">
            <ZoomIn size={18} />
          </button>
          
          {isZoomed && (
            <button
              onClick={() => { setZoom(100); setPan({ x: 0, y: 0 }); }}
              className="toolbar-btn"
              title="Reset zoom (0)"
            >
              <RotateCw size={16} />
            </button>
          )}
          
          <div className="w-px h-6 bg-vault-border mx-1 sm:mx-2" />
          
          <button
            onClick={() => setShowThumbnails(!showThumbnails)}
            className={`toolbar-btn ${showThumbnails ? 'active' : ''}`}
            title="Thumbnails (G)"
          >
            <Grid size={18} />
          </button>
          
          <button
            onClick={() => setDoublePage(!doublePage)}
            className={`toolbar-btn hidden sm:flex ${doublePage ? 'active' : ''}`}
            title="Double page mode"
          >
            <span className="text-sm font-medium">2P</span>
          </button>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`toolbar-btn ${showSettings ? 'active' : ''}`}
            title="Settings"
          >
            <Settings size={18} />
          </button>
          
          <div className="w-px h-6 bg-vault-border mx-1 sm:mx-2 hidden sm:block" />
          
          <button
            onClick={toggleFullscreen}
            className="toolbar-btn hidden sm:flex"
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </div>
      
      <div 
        className="flex-1 flex gap-4 overflow-hidden"
        style={{ cursor: isZoomed ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
      >
        <AnimatePresence mode="wait" custom={pageDirection}>
          <motion.div
            key={currentPage}
            custom={pageDirection}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              mass: 0.8
            }}
            className="flex-1 flex items-center justify-center overflow-hidden"
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {pages[currentPage] && (
              <div 
                ref={imageRef}
                className="relative"
                style={{ 
                  transform: `scale(${zoom / 100}) translate(${pan.x / (zoom / 100)}px, ${pan.y / (zoom / 100)}px)`,
                  transformOrigin: 'center center'
                }}
              >
                {doublePage && currentPage + 1 < pages.length ? (
                  <div className="flex">
                    <img
                      src={pages[currentPage]?.url}
                      alt={`Page ${currentPage + 1}`}
                      className="h-[calc(100vh-200px)] object-contain"
                      draggable={false}
                    />
                    <img
                      src={pages[currentPage + 1]?.url}
                      alt={`Page ${currentPage + 2}`}
                      className="h-[calc(100vh-200px)] object-contain"
                      draggable={false}
                    />
                  </div>
                ) : (
                  <img
                    src={pages[currentPage]?.url}
                    alt={`Page ${currentPage + 1}`}
                    className="h-[calc(100vh-200px)] object-contain"
                    draggable={false}
                  />
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      
      <div className={`flex items-center gap-2 sm:gap-4 p-2 sm:p-4 ${isFullscreen ? 'bg-black/80' : 'bg-vault-card/50'} backdrop-blur-lg rounded-xl mt-2 sm:mt-4`}>
        <button
          onClick={goToPrevPage}
          disabled={currentPage === 0}
          className="toolbar-btn disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div className="flex-1 relative">
          <input
            type="range"
            min={0}
            max={pages.length - 1}
            value={currentPage}
            onChange={(e) => goToPage(parseInt(e.target.value))}
            className="w-full"
          />
        </div>
        
        <button
          onClick={goToNextPage}
          disabled={currentPage >= pages.length - 1}
          className="toolbar-btn disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={24} />
        </button>
      </div>
      
      <AnimatePresence>
        {showThumbnails && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 left-0 right-0 bg-vault-card/95 backdrop-blur-lg border-t border-vault-border p-3 sm:p-4 z-40 max-h-[50vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Pages</h3>
              <button
                onClick={() => setShowThumbnails(false)}
                className="toolbar-btn"
              >
                ×
              </button>
            </div>
            
            <div className="thumbnail-grid overflow-x-auto pb-4">
              {pages.map((page, index) => (
                <div
                  key={index}
                  onClick={() => goToPage(index)}
                  className={`thumbnail-item ${
                    index === currentPage ? 'active' : ''
                  }`}
                >
                  <img
                    src={page.url}
                    alt={`Page ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-center py-1 text-xs">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed right-2 sm:right-4 top-16 sm:top-24 w-56 sm:w-64 bg-vault-card border border-vault-border rounded-xl shadow-xl p-3 sm:p-4 z-40"
          >
            <h3 className="font-semibold mb-4">Reader Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-vault-muted block mb-2">Zoom Level</label>
                <input
                  type="range"
                  min={50}
                  max={300}
                  value={zoom}
                  onChange={(e) => {
                    const newZoom = parseInt(e.target.value);
                    setZoom(newZoom);
                    if (newZoom <= 100) setPan({ x: 0, y: 0 });
                  }}
                  className="w-full"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Double Page</span>
                <button
                  onClick={() => setDoublePage(!doublePage)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    doublePage ? 'bg-vault-accent' : 'bg-vault-border'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    doublePage ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
              
              <div className="hidden sm:block pt-4 border-t border-vault-border">
                <h4 className="text-sm font-medium mb-2">Keyboard Shortcuts</h4>
                <div className="space-y-1 text-xs text-vault-muted">
                  <div className="flex justify-between"><span>Next page</span><kbd className="px-1.5 py-0.5 bg-vault-bg rounded">→</kbd></div>
                  <div className="flex justify-between"><span>Previous page</span><kbd className="px-1.5 py-0.5 bg-vault-bg rounded">←</kbd></div>
                  <div className="flex justify-between"><span>Fullscreen</span><kbd className="px-1.5 py-0.5 bg-vault-bg rounded">F</kbd></div>
                  <div className="flex justify-between"><span>Zoom in/out</span><kbd className="px-1.5 py-0.5 bg-vault-bg rounded">+/-</kbd></div>
                </div>
              </div>
              
              <div className="sm:hidden pt-4 border-t border-vault-border">
                <p className="text-xs text-vault-muted">Swipe left/right to change pages</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ComicViewer;
