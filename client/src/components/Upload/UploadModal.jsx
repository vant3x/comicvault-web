import { useState, useRef } from 'react';
import { X, Upload, File, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';

function UploadModal({ onClose }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [results, setResults] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const { fetchComics } = useStore();
  
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter(f => 
      f.name.toLowerCase().endsWith('.cbr') || f.name.toLowerCase().endsWith('.cbz')
    );
    
    setFiles(prev => [...prev, ...droppedFiles]);
  };
  
  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
  };
  
  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  const uploadFiles = async () => {
    if (files.length === 0) return;
    
    setUploading(true);
    const formData = new FormData();
    files.forEach(file => formData.append('comics', file));
    
    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress({ general: percent });
        }
      });
      
      xhr.onload = async () => {
        if (xhr.status === 201) {
          const uploaded = JSON.parse(xhr.responseText);
          setResults(uploaded.map(c => ({ success: true, comic: c })));
          setFiles([]);
          await fetchComics();
        } else {
          setResults([{ success: false, error: 'Upload failed' }]);
        }
        setUploading(false);
      };
      
      xhr.onerror = () => {
        setResults([{ success: false, error: 'Network error' }]);
        setUploading(false);
      };
      
      xhr.open('POST', '/api/comics/upload');
      xhr.send(formData);
    } catch (error) {
      console.error('Upload error:', error);
      setUploading(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-vault-border">
          <h2 className="text-xl font-bold">Upload Comics</h2>
          <button
            onClick={onClose}
            className="toolbar-btn"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`drop-zone cursor-pointer transition-all duration-300 ${
              isDragOver ? 'active border-vault-accent bg-vault-accent/10' : ''
            }`}
          >
            <Upload 
              size={48} 
              className={`mx-auto mb-4 transition-colors ${
                isDragOver ? 'text-vault-accent' : 'text-vault-muted'
              }`} 
            />
            <p className="text-lg font-medium mb-2">
              {isDragOver ? 'Drop your comics here' : 'Drag & drop comics here'}
            </p>
            <p className="text-sm text-vault-muted mb-4">
              or click to browse
            </p>
            <p className="text-xs text-vault-muted">
              Supports CBR and CBZ files up to 500MB
            </p>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".cbr,.cbz"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
          
          {files.length > 0 && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">
                  {files.length} file{files.length > 1 ? 's' : ''} selected
                </span>
                <button
                  onClick={() => setFiles([])}
                  className="text-sm text-vault-muted hover:text-red-400 transition-colors"
                >
                  Clear all
                </button>
              </div>
              
              <div className="max-h-48 overflow-y-auto space-y-2">
                {files.map((file, index) => (
                  <motion.div
                    key={`${file.name}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 p-3 bg-vault-bg rounded-lg"
                  >
                    <File size={20} className="text-vault-accent flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-vault-muted">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="text-vault-muted hover:text-red-400 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          
          {uploading && (
            <div className="mt-6">
              <div className="flex items-center gap-3 mb-2">
                <Loader2 size={20} className="text-vault-accent animate-spin" />
                <span className="text-sm">Uploading...</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-bar-fill"
                  style={{ width: `${uploadProgress.general || 0}%` }}
                />
              </div>
            </div>
          )}
          
          {results.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="text-sm font-medium mb-2">Upload Results</h3>
              {results.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    result.success ? 'bg-green-500/10' : 'bg-red-500/10'
                  }`}
                >
                  {result.success ? (
                    <CheckCircle size={20} className="text-green-500" />
                  ) : (
                    <AlertCircle size={20} className="text-red-500" />
                  )}
                  <span className="text-sm">
                    {result.success ? result.comic.title : result.error}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-end gap-3 p-6 border-t border-vault-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-vault-muted hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={uploadFiles}
            disabled={files.length === 0 || uploading}
            className="flex items-center gap-2 px-6 py-2.5 bg-vault-accent hover:bg-vault-accentLight text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={18} />
            <span>Upload {files.length > 0 ? `(${files.length})` : ''}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default UploadModal;
