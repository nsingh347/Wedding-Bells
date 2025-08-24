import React, { useState } from 'react';
import { DataProvider } from './context/DataContext';
import Dashboard from './components/Dashboard';
import Guests from './components/Guests';
import Budget from './components/Budget';
import Tasks from './components/Tasks';
import Vendors from './components/Vendors';
import Settings from './components/Settings';

const App = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '🏠' },
    { id: 'guests', name: 'Guests', icon: '👥' },
    { id: 'budget', name: 'Budget', icon: '💰' },
    { id: 'tasks', name: 'Tasks', icon: '✅' },
    { id: 'vendors', name: 'Vendors', icon: '🏢' },
    { id: 'settings', name: 'Settings', icon: '⚙️' },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'guests':
        return <Guests />;
      case 'budget':
        return <Budget />;
      case 'tasks':
        return <Tasks />;
      case 'vendors':
        return <Vendors />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <DataProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Sidebar */}
        <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center justify-center h-16 bg-blue-600 text-white">
              <h1 className="text-xl font-bold">💒 Wedding Planner</h1>
            </div>
            
            {/* Navigation Menu */}
            <nav className="flex-1 px-4 py-6">
              <ul className="space-y-2">
                {navigation.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setCurrentPage(item.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 ${
                                              currentPage === item.id
                        ? 'bg-blue-100 text-blue-700 border-r-4 border-blue-600'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span className="font-medium">{item.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            
            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
              <div className="text-center text-sm text-gray-500">
                <p>Wedding Planner</p>
                <p className="text-xs">v1.0.0</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="ml-64">
          {renderPage()}
        </div>

        {/* Mobile Navigation Overlay */}
        <div className="lg:hidden">
          {/* Mobile menu button */}
          <button
            className="fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
            onClick={() => {
              // Toggle mobile menu
              const sidebar = document.querySelector('.fixed.inset-y-0.left-0');
              sidebar?.classList.toggle('hidden');
            }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </DataProvider>
  );
};

export default App;
