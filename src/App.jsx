import React, { useState } from 'react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Companies from './pages/Companies';
import Pipeline from './pages/Pipeline';
import Tasks from './pages/Tasks';
import CalendarPage from './pages/Calendar';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import CompanyProfile from './pages/CompanyProfile';
import UserProfile from './pages/UserProfile';
import UsersPage from './pages/Users';

import { NewLeadModal } from './components/Modal';


import { DataProvider, useData } from './context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';


const PAGES = {
  dashboard: Dashboard,
  contacts: Contacts,
  companies: Companies,
  pipeline: Pipeline,
  tasks: Tasks,
  calendar: CalendarPage,
  analytics: Analytics,
  settings: Settings,
  company_profile: CompanyProfile,
  users: UsersPage,
  user_profile: UserProfile,
};




const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
  >
    {children}
  </motion.div>
);

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

function AppContent() {
  const { activeModal, setActiveModal, isLoggedIn, setIsLoggedIn, activePage, setActivePage } = useData();


  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }


  const PageComponent = PAGES[activePage] || Dashboard;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar activePage={activePage} />

        <AnimatePresence mode="wait">
          <PageWrapper key={activePage}>
            {activePage === 'company_profile' ? (
              <CompanyProfile onBack={() => setActivePage('companies')} />
            ) : activePage === 'user_profile' ? (
              <UserProfile onBack={() => setActivePage('users')} />
            ) : (
              <PageComponent />
            )}

          </PageWrapper>
        </AnimatePresence>

      </div>
      {activeModal && <NewLeadModal type={activeModal} onClose={() => setActiveModal(null)} />}
    </div>
  );
}

