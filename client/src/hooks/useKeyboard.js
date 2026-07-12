import { useEffect, useCallback } from 'react';

export function useKeyboard(keyMap, deps = []) {
  const handleKeyDown = useCallback((e) => {
    const handler = keyMap[e.key] || keyMap[e.code];
    if (handler) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
      }
      handler(e);
    }
  }, deps);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

export function useKeyCombination(combinations, deps = []) {
  const handleKeyDown = useCallback((e) => {
    for (const combo of combinations) {
      const { keys, handler } = combo;
      const allPressed = keys.every(key => {
        if (key === 'ctrl') return e.ctrlKey || e.metaKey;
        if (key === 'shift') return e.shiftKey;
        if (key === 'alt') return e.altKey;
        return e.key === key || e.code === key;
      });
      
      if (allPressed) {
        e.preventDefault();
        handler(e);
        break;
      }
    }
  }, deps);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

export default useKeyboard;
