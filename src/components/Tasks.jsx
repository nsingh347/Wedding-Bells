import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const Tasks = () => {
  const { weddingData, updateWeddingData } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, completed
  const [formData, setFormData] = useState({
    task: '',
    due: '',
    priority: 'Medium',
    category: '',
    notes: '',
    done: false
  });

  const tasks = weddingData?.tasks || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingTask) {
      // Update existing task
      const updatedTasks = tasks.map(task => 
        task.id === editingTask.id 
          ? { ...task, ...formData, due: formData.due || null }
          : task
      );
      updateWeddingData({ tasks: updatedTasks });
      setEditingTask(null);
    } else {
      // Add new task
      const newTask = {
        id: Date.now(),
        ...formData,
        due: formData.due || null,
        done: false
      };
      updateWeddingData({ tasks: [...tasks, newTask] });
    }
    
    // Reset form
    setFormData({
      task: '',
      due: '',
      priority: 'Medium',
      category: '',
      notes: '',
      done: false
    });
    setShowAddForm(false);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      task: task.task,
      due: task.due || '',
      priority: task.priority || 'Medium',
      category: task.category || '',
      notes: task.notes || '',
      done: task.done || false
    });
    setShowAddForm(true);
  };

  const handleDelete = (taskId) => {
    if (window.confirm('Are you sure you want to remove this task?')) {
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      updateWeddingData({ tasks: updatedTasks });
    }
  };

  const toggleTaskStatus = (taskId) => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId 
        ? { ...task, done: !task.done }
        : task
    );
    updateWeddingData({ tasks: updatedTasks });
  };

  // Filter tasks based on current filter
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.done;
    if (filter === 'completed') return task.done;
    return true;
  });

  // Sort tasks by due date and priority
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // First sort by completion status
    if (a.done !== b.done) return a.done ? 1 : -1;
    
    // Then sort by due date (earliest first)
    if (a.due && b.due) {
      return new Date(a.due) - new Date(b.due);
    }
    if (a.due) return -1;
    if (b.due) return 1;
    
    // Finally sort by priority
    const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Calculate task statistics
  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.done).length;
    const pending = total - completed;
    const overdue = tasks.filter(task => 
      !task.done && task.due && new Date(task.due) < new Date()
    ).length;
    
    return { total, completed, pending, overdue };
  };

  const stats = getTaskStats();

  // Get tasks by category
  const getTasksByCategory = () => {
    const categoryMap = {};
    tasks.forEach(task => {
      const category = task.category || 'Uncategorized';
      if (!categoryMap[category]) {
        categoryMap[category] = { total: 0, completed: 0, pending: 0 };
      }
      categoryMap[category].total += 1;
      if (task.done) {
        categoryMap[category].completed += 1;
      } else {
        categoryMap[category].pending += 1;
      }
    });
    return categoryMap;
  };

  const categoryTasks = getTasksByCategory();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tasks & Timeline</h1>
            <p className="text-gray-600">Manage your wedding planning tasks and track progress</p>
          </div>
          <button 
            onClick={() => setShowAddForm(true)}
            className="btn-primary"
          >
            Add Task
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Tasks</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            <div className="text-sm text-gray-600">Overdue</div>
          </div>
        </div>

        {/* Filter and Progress */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  filter === 'all' 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All ({stats.total})
              </button>
              <button
                onClick={() => setFilter('pending')}
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  filter === 'pending' 
                    ? 'bg-yellow-100 text-yellow-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Pending ({stats.pending})
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  filter === 'completed' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Completed ({stats.completed})
              </button>
            </div>
            <div className="text-sm text-gray-600">
              {stats.total > 0 && (
                <span>
                  {((stats.completed / stats.total) * 100).toFixed(1)}% Complete
                </span>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Add/Edit Task Form */}
        {showAddForm && (
          <div className="card mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingTask ? 'Edit Task' : 'Add New Task'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.task}
                    onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                    className="input-field"
                    placeholder="What needs to be done?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Venue, Catering, Decor"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.due}
                    onChange={(e) => setFormData({ ...formData, due: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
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
                  placeholder="Additional details about this task"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingTask(null);
                    setFormData({
                      task: '',
                      due: '',
                      priority: 'Medium',
                      category: '',
                      notes: '',
                      done: false
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? 'Update Task' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Category Breakdown */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Tasks by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryTasks).map(([category, counts]) => (
              <div key={category} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{category}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-medium">{counts.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-medium text-green-600">{counts.completed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pending:</span>
                    <span className="font-medium text-yellow-600">{counts.pending}</span>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${counts.total > 0 ? (counts.completed / counts.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Task List</h2>
          {sortedTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No tasks found. Add your first task to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedTasks.map((task) => (
                <div 
                  key={task.id} 
                  className={`border rounded-lg p-4 transition-all duration-200 ${
                    task.done 
                      ? 'bg-green-50 border-green-200' 
                      : isOverdue(task.due)
                      ? 'bg-red-50 border-red-200'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTaskStatus(task.id)}
                        className="mt-1 w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className={`font-medium ${
                            task.done ? 'line-through text-gray-500' : 'text-gray-900'
                          }`}>
                            {task.task}
                          </h3>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          {task.category && (
                            <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                              {task.category}
                            </span>
                          )}
                        </div>
                        
                        {task.due && (
                          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                            <span>📅</span>
                            <span className={isOverdue(task.due) && !task.done ? 'text-red-600 font-medium' : ''}>
                              Due: {new Date(task.due).toLocaleDateString()}
                              {isOverdue(task.due) && !task.done && ' (Overdue)'}
                            </span>
                          </div>
                        )}
                        
                        {task.notes && (
                          <p className="text-sm text-gray-600">{task.notes}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(task)}
                        className="text-primary-600 hover:text-primary-900 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="text-red-600 hover:text-red-900 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tasks;
