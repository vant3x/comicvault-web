import toast from 'react-hot-toast';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { motion } from 'framer-motion';

const toastStyles = {
  success: {
    icon: <CheckCircle className="text-green-500" size={20} />,
    className: 'bg-green-500/10 border-green-500/30'
  },
  error: {
    icon: <AlertCircle className="text-red-500" size={20} />,
    className: 'bg-red-500/10 border-red-500/30'
  },
  info: {
    icon: <Info className="text-blue-500" size={20} />,
    className: 'bg-blue-500/10 border-blue-500/30'
  }
};

export function showToast(message, type = 'info', options = {}) {
  const style = toastStyles[type] || toastStyles.info;
  
  return toast.custom((t) => (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`flex items-center gap-3 px-4 py-3 bg-vault-card border ${style.className} rounded-xl shadow-xl max-w-md`}
    >
      {style.icon}
      <span className="flex-1 text-sm">{message}</span>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="text-vault-muted hover:text-white transition-colors"
      >
        <X size={16} />
      </button>
    </motion.div>
  ), {
    duration: 4000,
    ...options
  });
}

export function showComicUploadToast(comicName) {
  return showToast(`Uploaded: ${comicName}`, 'success');
}

export function showErrorToast(message) {
  return showToast(message, 'error');
}

export function showInfoToast(message) {
  return showToast(message, 'info');
}

export default showToast;
