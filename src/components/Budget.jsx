import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const Budget = () => {
  const { weddingData, updateWeddingData } = useData();
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    estimated: '',
    actual: '',
    dueDate: '',
    notes: ''
  });

  const budget = weddingData?.budget || { total: 0, expenses: [] };
  const { total, expenses } = budget;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingExpense) {
      // Update existing expense
      const updatedExpenses = expenses.map(expense => 
        expense.id === editingExpense.id 
          ? { ...expense, ...formData, estimated: Number(formData.estimated), actual: Number(formData.actual) || 0 }
          : expense
      );
      updateWeddingData({ budget: { ...budget, expenses: updatedExpenses } });
      setEditingExpense(null);
    } else {
      // Add new expense
      const newExpense = {
        id: Date.now(),
        ...formData,
        estimated: Number(formData.estimated),
        actual: Number(formData.actual) || 0
      };
      updateWeddingData({ 
        budget: { 
          ...budget, 
          expenses: [...expenses, newExpense] 
        } 
      });
    }
    
    // Reset form
    setFormData({
      category: '',
      estimated: '',
      actual: '',
      dueDate: '',
      notes: ''
    });
    setShowAddExpense(false);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      category: expense.category,
      estimated: expense.estimated.toString(),
      actual: expense.actual.toString(),
      dueDate: expense.dueDate || '',
      notes: expense.notes || ''
    });
    setShowAddExpense(true);
  };

  const handleDelete = (expenseId) => {
    if (window.confirm('Are you sure you want to remove this expense?')) {
      const updatedExpenses = expenses.filter(expense => expense.id !== expenseId);
      updateWeddingData({ budget: { ...budget, expenses: updatedExpenses } });
    }
  };

  const updateTotalBudget = (newTotal) => {
    updateWeddingData({ budget: { ...budget, total: Number(newTotal) } });
  };

  // Calculate budget statistics
  const getBudgetStats = () => {
    const totalEstimated = expenses.reduce((sum, expense) => sum + (expense.estimated || 0), 0);
    const totalActual = expenses.reduce((sum, expense) => sum + (expense.actual || 0), 0);
    const totalRemaining = total - totalActual;
    const totalPending = totalEstimated - totalActual;
    
    return {
      totalEstimated,
      totalActual,
      totalRemaining,
      totalPending,
      percentageUsed: total > 0 ? (totalActual / total) * 100 : 0
    };
  };

  const stats = getBudgetStats();

  // Get expenses by category
  const getExpensesByCategory = () => {
    const categoryMap = {};
    expenses.forEach(expense => {
      if (!categoryMap[expense.category]) {
        categoryMap[expense.category] = { estimated: 0, actual: 0 };
      }
      categoryMap[expense.category].estimated += expense.estimated || 0;
      categoryMap[expense.category].actual += expense.actual || 0;
    });
    return categoryMap;
  };

  const categoryExpenses = getExpensesByCategory();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budget & Expenses</h1>
            <p className="text-gray-600">Track your wedding budget and manage expenses</p>
          </div>
          <button 
            onClick={() => setShowAddExpense(true)}
            className="btn-primary"
          >
            Add Expense
          </button>
        </div>

        {/* Budget Overview */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Budget Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Budget
              </label>
              <div className="flex items-center space-x-3">
                <span className="text-2xl font-bold text-gray-900">₹</span>
                <input
                  type="number"
                  value={total}
                  onChange={(e) => updateTotalBudget(e.target.value)}
                  className="text-2xl font-bold text-gray-900 bg-transparent border-b-2 border-gray-300 focus:border-primary-500 focus:outline-none"
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-2">Budget Usage</div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-primary-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(stats.percentageUsed, 100)}%` }}
                ></div>
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {stats.percentageUsed.toFixed(1)}% used
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">₹{total.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Budget</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">₹{stats.totalEstimated.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Estimated</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-red-600">₹{stats.totalActual.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Spent</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-600">₹{stats.totalRemaining.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Remaining</div>
          </div>
        </div>

        {/* Add/Edit Expense Form */}
        {showAddExpense && (
          <div className="card mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Venue, Catering, Decor"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Amount *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">₹</span>
                    <input
                      type="number"
                      required
                      value={formData.estimated}
                      onChange={(e) => setFormData({ ...formData, estimated: e.target.value })}
                      className="input-field pl-8"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Actual Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">₹</span>
                    <input
                      type="number"
                      value={formData.actual}
                      onChange={(e) => setFormData({ ...formData, actual: e.target.value })}
                      className="input-field pl-8"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Additional details about this expense"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddExpense(false);
                    setEditingExpense(null);
                    setFormData({
                      category: '',
                      estimated: '',
                      actual: '',
                      dueDate: '',
                      notes: ''
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingExpense ? 'Update Expense' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Category Breakdown */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Expenses by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryExpenses).map(([category, amounts]) => (
              <div key={category} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{category}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estimated:</span>
                    <span className="font-medium">₹{amounts.estimated.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Actual:</span>
                    <span className="font-medium">₹{amounts.actual.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Difference:</span>
                    <span className={`font-medium ${amounts.actual > amounts.estimated ? 'text-red-600' : 'text-green-600'}`}>
                      ₹{(amounts.actual - amounts.estimated).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expenses List */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">All Expenses</h2>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No expenses added yet. Add your first expense to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estimated
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actual
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Difference
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {expenses.map((expense) => {
                    const difference = (expense.actual || 0) - expense.estimated;
                    return (
                      <tr key={expense.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{expense.category}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ₹{expense.estimated.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ₹{(expense.actual || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-medium ${
                            difference > 0 ? 'text-red-600' : 
                            difference < 0 ? 'text-green-600' : 'text-gray-600'
                          }`}>
                            ₹{difference.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {expense.dueDate ? new Date(expense.dueDate).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                          {expense.notes || '—'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(expense)}
                            className="text-primary-600 hover:text-primary-900 mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(expense.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budget;
