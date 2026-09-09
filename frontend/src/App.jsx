import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="app-nav">
          <a href="/" className="app-nav__logo">
            <span className="app-nav__icon">⚡</span>
            <span className="app-nav__name">JobCopilot</span>
          </a>
        </nav>

        <main className="app-main container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/results" element={<ResultsPage />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>
            Built with Gemini AI · Resumes are processed locally and never stored permanently.
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
