import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';

const Dashboard = () => {
  const { weddingData, isOnline, lastSync, pendingChanges } = useData();
  const [timeLeft, setTimeLeft] = useState({});

  // Calculate countdown to wedding
  useEffect(() => {
    if (!weddingData?.weddingDate) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const weddingDate = new Date(weddingData.weddingDate).getTime();
      const distance = weddingDate - now;

      if (distance > 0) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [weddingData?.weddingDate]);

  // Calculate budget summary
  const budgetSummary = () => {
    if (!weddingData?.budget) return { total: 0, spent: 0, remaining: 0 };

    const total = weddingData.budget.total || 0;
    const spent = (weddingData.budget.expenses || []).reduce((sum, expense) => {
      return sum + (expense.actual || 0);
    }, 0);
    const remaining = total - spent;

    return { total, spent, remaining };
  };

  // Calculate tasks summary
  const tasksSummary = () => {
    if (!weddingData?.tasks) return { total: 0, completed: 0, pending: 0 };

    const total = weddingData.tasks.length;
    const completed = weddingData.tasks.filter(task => task.done).length;
    const pending = total - completed;

    return { total, completed, pending };
  };

  // Calculate RSVP summary
  const rsvpSummary = () => {
    if (!weddingData?.guests) return { total: 0, yes: 0, no: 0, pending: 0 };

    const total = weddingData.guests.length;
    const yes = weddingData.guests.filter(guest => guest.rsvp === 'Yes').length;
    const no = weddingData.guests.filter(guest => guest.rsvp === 'No').length;
    const pending = total - yes - no;

    return { total, yes, no, pending };
  };

  if (!weddingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wedding data...</p>
        </div>
      </div>
    );
  }

  const budget = budgetSummary();
  const tasks = tasksSummary();
  const rsvp = rsvpSummary();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Wedding Planner</h1>
          <p className="text-lg text-gray-600">
            {weddingData.weddingDate ? 
              `Planning for ${new Date(weddingData.weddingDate).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}` : 
              'Set your wedding date to get started'
            }
          </p>
        </div>

        {/* Status Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-600">
                {isOnline ? 'Online' : 'Offline'}
              </span>
              {lastSync && (
                <span className="text-sm text-gray-500">
                  Last synced: {new Date(lastSync).toLocaleString()}
                </span>
              )}
            </div>
            {pendingChanges.length > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-yellow-700">
                  {pendingChanges.length} pending changes
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Countdown */}
        {weddingData.weddingDate && (
          <div className="card mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Countdown to the Big Day</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="bg-blue-100 rounded-lg p-4">
              <div className="text-3xl font-bold text-blue-700">{timeLeft.days || 0}</div>
              <div className="text-sm text-blue-600">Days</div>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 rounded-lg p-4">
              <div className="text-3xl font-bold text-blue-700">{timeLeft.hours || 0}</div>
              <div className="text-sm text-blue-600">Hours</div>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 rounded-lg p-4">
              <div className="text-3xl font-bold text-blue-700">{timeLeft.minutes || 0}</div>
              <div className="text-sm text-blue-600">Minutes</div>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 rounded-lg p-4">
              <div className="text-3xl font-bold text-blue-700">{timeLeft.seconds || 0}</div>
              <div className="text-sm text-blue-600">Seconds</div>
            </div>
          </div>
        </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {/* Budget Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Budget</h3>
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-lg">💰</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">₹{budget.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Spent:</span>
                <span className="font-semibold text-red-600">₹{budget.spent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Remaining:</span>
                <span className="font-semibold text-green-600">₹{budget.remaining.toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${budget.total > 0 ? (budget.spent / budget.total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Tasks Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Tasks</h3>
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-lg">✅</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">{tasks.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Completed:</span>
                <span className="font-semibold text-green-600">{tasks.completed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pending:</span>
                <span className="font-semibold text-yellow-600">{tasks.pending}</span>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${tasks.total > 0 ? (tasks.completed / tasks.total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* RSVP Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">RSVPs</h3>
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-lg">👥</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">{rsvp.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Yes:</span>
                <span className="font-semibold text-green-600">{rsvp.yes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">No:</span>
                <span className="font-semibold text-red-600">{rsvp.no}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pending:</span>
                <span className="font-semibold text-yellow-600">{rsvp.pending}</span>
              </div>
            </div>
          </div>

          {/* Vendors Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Vendors</h3>
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 text-lg">🏢</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">{weddingData.vendors?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Confirmed:</span>
                <span className="font-semibold text-green-600">
                  {weddingData.vendors?.filter(v => v.status === 'Confirmed').length || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="btn-primary">
              Add Guest
            </button>
            <button className="btn-secondary">
              Add Task
            </button>
            <button className="btn-secondary">
              Add Expense
            </button>
            <button className="btn-secondary">
              Add Vendor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
