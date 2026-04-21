import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import PeerNetwork from './pages/PeerNetwork';
import TrajectoryDashboard from './pages/TrajectoryDashboard';
import InterventionOptimizer from './pages/InterventionOptimizer';
import AlertsPanel from './pages/AlertsPanel';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<StudentList />} />
            <Route path="/students/:id" element={<StudentDetail />} />
            <Route path="/network" element={<PeerNetwork />} />
            <Route path="/trajectory" element={<TrajectoryDashboard />} />
            <Route path="/interventions" element={<InterventionOptimizer />} />
            <Route path="/alerts" element={<AlertsPanel />} />
            <Route path="*" element={<div className="p-12 text-slate-500 text-center">404: Page Under Construction</div>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
