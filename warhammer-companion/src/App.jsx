import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Icon from './components/Icon.jsx';
import Toast from './components/Toast.jsx';
import { AddUnitList, AddUnitPreview } from './pages/AddUnit.jsx';
import Armies from './pages/Armies.jsx';
import ArmyChecks from './pages/ArmyChecks.jsx';
import ArmyDetachments from './pages/ArmyDetachments.jsx';
import ArmyLayout from './pages/ArmyLayout.jsx';
import ArmySettings from './pages/ArmySettings.jsx';
import ArmyUnit from './pages/ArmyUnit.jsx';
import NewArmy from './pages/NewArmy.jsx';
import { ReferenceDetachments, ReferenceEmpty, ReferenceLayout, ReferenceRules, ReferenceUnit, ReferenceUnits } from './pages/Reference.jsx';
import ArmiesProvider from './state/ArmiesProvider.jsx';

function Tab({ to, icon, active, children }) {
  return (
    <NavLink
      to={to} aria-current={active ? 'page' : undefined}
      className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm md:min-h-18 md:flex-none ${active ? 'text-accent' : 'text-muted'}`}
    >
      <Icon name={icon} className="size-6" />
      {children}
    </NavLink>
  );
}

function Shell() {
  const inReference = useLocation().pathname.startsWith('/reference');
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <main className="min-h-0 min-w-0 flex-1 md:order-last">
        <Routes>
          <Route index element={<Armies />} />
          <Route path="new" element={<NewArmy />} />
          <Route path="army/:id" element={<ArmyLayout />}>
            <Route index element={<ArmyChecks />} />
            <Route path="checks" element={<ArmyChecks />} />
            <Route path="add" element={<AddUnitList />} />
            <Route path="add/:unitId" element={<AddUnitPreview />} />
            <Route path="unit/:uid" element={<ArmyUnit />} />
            <Route path="detachments" element={<ArmyDetachments />} />
            <Route path="settings" element={<ArmySettings />} />
          </Route>
          <Route path="reference" element={<ReferenceLayout />}>
            <Route index element={<ReferenceEmpty />} />
            <Route path=":faction/units" element={<ReferenceUnits />} />
            <Route path=":faction/units/:unitId" element={<ReferenceUnit />} />
            <Route path=":faction/detachments" element={<ReferenceDetachments />} />
            <Route path="rules/:group" element={<ReferenceRules />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav aria-label="Main" className="flex shrink-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:w-20 md:flex-col md:border-t-0 md:border-r md:pt-4">
        <Tab to="/" icon="armies" active={!inReference}>Armies</Tab>
        <Tab to="/reference" icon="reference" active={inReference}>Reference</Tab>
      </nav>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ArmiesProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </ArmiesProvider>
  );
}
