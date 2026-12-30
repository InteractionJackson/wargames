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
import EditUnit from './pages/EditUnit.jsx';
import NewArmy from './pages/NewArmy.jsx';
import { ReferenceDetachments, ReferenceEmpty, ReferenceLayout, ReferenceRules, ReferenceUnit, ReferenceUnits } from './pages/Reference.jsx';
import ArmiesProvider from './state/ArmiesProvider.jsx';

function Tab({ to, icon, active, children }) {
  return (
    <NavLink
      to={to} aria-current={active ? 'page' : undefined}
      className={`flex h-12.5 w-25.5 flex-col items-center justify-center gap-px rounded-full px-2 text-[0.625rem] leading-3 md:h-14 md:w-18 md:rounded-2xl md:text-xs ${active ? 'bg-tint font-semibold text-accent-strong' : 'font-medium text-ink'}`}
    >
      <Icon name={icon} className="size-6" />
      {children}
    </NavLink>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const inReference = pathname.startsWith('/reference');
  const atTop = pathname === '/' || pathname === '/reference'; // Deeper screens have a back button instead.
  return (
    <div className={`relative flex h-dvh flex-col md:flex-row ${atTop ? 'max-md:[--tabs:4.75rem]' : ''}`}>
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
            <Route path="unit/:uid/edit" element={<EditUnit />} />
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
      <nav
        aria-label="Main"
        className={`max-md:floating absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 flex shrink-0 -translate-x-1/2 rounded-full p-1 md:static md:w-20 md:translate-x-0 md:flex-col md:items-center md:gap-2 md:rounded-none md:bg-surface md:pt-4 ${atTop ? '' : 'max-md:hidden'}`}
      >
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
