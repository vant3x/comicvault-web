import { motion } from 'framer-motion';

function LoadingSpinner({ size = 'md', text = '' }) {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };
  
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <motion.div
        className={`${sizes[size]} rounded-full border-4 border-vault-border border-t-vault-accent`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      {text && (
        <motion.p
          className="text-vault-muted text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] bg-vault-card rounded-xl mb-3" />
      <div className="h-4 bg-vault-card rounded w-3/4 mb-2" />
      <div className="h-3 bg-vault-card rounded w-1/2" />
    </div>
  );
}

export function SkeletonList() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 bg-vault-card rounded-xl animate-pulse">
          <div className="w-16 h-24 bg-vault-hover rounded-lg" />
          <div className="flex-1">
            <div className="h-4 bg-vault-hover rounded w-1/3 mb-2" />
            <div className="h-3 bg-vault-hover rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoadingSpinner;
