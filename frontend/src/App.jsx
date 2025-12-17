import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import EditPostPage from './pages/EditPostPage';
import NotFoundPage from './pages/NotFoundPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        {/* Navigation Header */}
        <header className="app-header">
          <div className="container">
            <div className="header-content">
              <Link to="/" className="logo">
                <span className="logo-icon">📝</span>
                <span className="logo-text">Blog Platform</span>
              </Link>
              <nav className="nav">
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/create" className="nav-link nav-link-primary">
                  + Create Post
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="/create" element={<CreatePostPage />} />
            <Route path="/edit/:id" element={<EditPostPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="app-footer">
          <div className="container">
            <p className="footer-text">
              © 2025 Blog Platform. Built with React & MongoDB.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
