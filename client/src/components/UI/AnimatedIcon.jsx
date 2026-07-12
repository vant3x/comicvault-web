import { motion } from 'framer-motion';

function AnimatedIcon({ children, hover = 'scale', click = 'tap' }) {
  const hoverVariants = {
    scale: { scale: 1.1 },
    rotate: { rotate: 10 },
    bounce: { 
      scale: [1, 1.2, 1],
      transition: { duration: 0.3 }
    },
    shake: {
      x: [0, -5, 5, -5, 0],
      transition: { duration: 0.4 }
    },
    none: {}
  };
  
  const tapVariants = {
    tap: { scale: 0.95 },
    spin: { rotate: 360 },
    none: {}
  };
  
  return (
    <motion.div
      whileHover={hoverVariants[hover]}
      whileTap={tapVariants[click]}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.div>
  );
}

export function PulseIcon({ children, color = '#6366f1' }) {
  return (
    <motion.div
      animate={{
        boxShadow: [
          `0 0 0 0px ${color}40`,
          `0 0 0 10px ${color}00`
        ]
      }}
      transition={{ duration: 1.5, repeat: Infinity }}
      className="inline-flex"
    >
      {children}
    </motion.div>
  );
}

export function FloatIcon({ children, y = -5 }) {
  return (
    <motion.div
      animate={{ y: [0, y, 0] }}
      transition={{ 
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
}

export default AnimatedIcon;
