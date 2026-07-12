import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Library from './pages/Library';
import ComicViewer from './pages/ComicViewer';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a1a24',
            color: '#e2e8f0',
            borderRadius: '12px',
            border: '1px solid #2d2d3f'
          }
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Library />} />
          <Route path="comic/:id" element={<ComicViewer />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
