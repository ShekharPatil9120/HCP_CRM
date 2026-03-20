import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/shared/Sidebar';
import Topbar from './components/shared/Topbar';
import LogInteractionScreen from './pages/LogInteractionScreen';
import InteractionsListPage from './pages/InteractionsListPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  return (
    <Router>
      <div className="app">
        <Sidebar />
        <div className="main-content">
          <Topbar />
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/log" element={<LogInteractionScreen />} />
            <Route path="/interactions" element={<InteractionsListPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;