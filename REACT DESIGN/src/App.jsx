import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './screens/Dashboard';
import WarRoom from './screens/WarRoom';
import Communications from './screens/Communications';
import StakeholderMap from './screens/StakeholderMap';
import Reporting from './screens/Reporting';
import RegulatoryPosture from './screens/RegulatoryPosture';
import CISOExecutiveView from './screens/CISOExecutiveView';
import Project from './screens/Project';
import Calendar from './screens/Calendar';
import Trigger from './screens/Trigger';
import InitialAssessment from './screens/InitialAssessment';

function Placeholder({ name }) {
  return (
    <div className="p-8 font-sans text-ink text-2xl font-bold text-ink3">
      Screen: {name}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/war-room" element={<WarRoom />} />
          <Route path="/communications" element={<Communications />} />
          <Route path="/stakeholder-map" element={<StakeholderMap />} />
          <Route path="/reporting" element={<Reporting />} />
          <Route path="/regulatory-posture" element={<RegulatoryPosture />} />
          <Route path="/ciso-view" element={<CISOExecutiveView />} />
          <Route path="/project" element={<Project />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/trigger" element={<Trigger />} />
          <Route path="/initial-assessment" element={<InitialAssessment />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
