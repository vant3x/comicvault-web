import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar/Sidebar';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);
  const closeSidebar = () => { if (isMobile) setSidebarOpen(false); };

  return (
    <div className="flex h-screen bg-vault-bg overflow-hidden">
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}
      
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} onClose={closeSidebar} isMobile={isMobile} />
      
      <main className={`flex-1 overflow-auto transition-all duration-300 ${
        !isMobile ? (sidebarOpen ? 'ml-64' : 'ml-16') : 'ml-0'
      }`}>
        <div className="sticky top-0 z-10 bg-vault-bg/80 backdrop-blur-lg border-b border-vault-border">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
            <button
              onClick={toggleSidebar}
              className="toolbar-btn min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            
            <div className="flex items-center gap-4">
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-vault-accent to-vault-accentLight bg-clip-text text-transparent">
                ComicVault
              </h1>
            </div>
            
            <div className="w-11" />
          </div>
        </div>
        
        <div className="p-4 sm:p-6 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;
