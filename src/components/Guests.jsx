import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const Guests = () => {
  const { weddingData, updateWeddingData } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    rsvp: 'Pending',
    meal: 'Veg',
    plusOne: false,
    plusOneName: '',
    notes: ''
  });

  const guests = weddingData?.guests || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingGuest) {
      // Update existing guest
      const updatedGuests = guests.map(guest => 
        guest.id === editingGuest.id 
          ? { ...guest, ...formData }
          : guest
      );
      updateWeddingData({ guests: updatedGuests });
      setEditingGuest(null);
    } else {
      // Add new guest
      const newGuest = {
        id: Date.now(),
        ...formData
      };
      updateWeddingData({ guests: [...guests, newGuest] });
    }
    
    // Reset form
    setFormData({
      name: '',
      rsvp: 'Pending',
      meal: 'Veg',
      plusOne: false,
      plusOneName: '',
      notes: ''
    });
    setShowAddForm(false);
  };

  const handleEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      rsvp: guest.rsvp,
      meal: guest.meal,
      plusOne: guest.plusOne || false,
      plusOneName: guest.plusOneName || '',
      notes: guest.notes || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (guestId) => {
    if (window.confirm('Are you sure you want to remove this guest?')) {
      const updatedGuests = guests.filter(guest => guest.id !== guestId);
      updateWeddingData({ guests: updatedGuests });
    }
  };

  const exportToCSV = () => {
    const headers = ['Name', 'RSVP', 'Meal Preference', 'Plus One', 'Plus One Name', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...guests.map(guest => [
        guest.name,
        guest.rsvp,
        guest.meal,
        guest.plusOne ? 'Yes' : 'No',
        guest.plusOneName || '',
        guest.notes || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding_guests.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getRsvpStats = () => {
    const total = guests.length;
    const yes = guests.filter(g => g.rsvp === 'Yes').length;
    const no = guests.filter(g => g.rsvp === 'No').length;
    const pending = guests.filter(g => g.rsvp === 'Pending').length;
    
    return { total, yes, no, pending };
  };

  const stats = getRsvpStats();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Guest Management</h1>
            <p className="text-gray-600">Manage your guest list, RSVPs, and meal preferences</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={exportToCSV}
              className="btn-secondary"
              disabled={guests.length === 0}
            >
              Export CSV
            </button>
            <button 
              onClick={() => setShowAddForm(true)}
              className="btn-primary"
            >
              Add Guest
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Guests</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">{stats.yes}</div>
            <div className="text-sm text-gray-600">Confirmed</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-red-600">{stats.no}</div>
            <div className="text-sm text-gray-600">Declined</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="card mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingGuest ? 'Edit Guest' : 'Add New Guest'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    placeholder="Guest name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    RSVP Status
                  </label>
                  <select
                    value={formData.rsvp}
                    onChange={(e) => setFormData({ ...formData, rsvp: e.target.value })}
                    className="input-field"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meal Preference
                  </label>
                  <select
                    value={formData.meal}
                    onChange={(e) => setFormData({ ...formData, meal: e.target.value })}
                    className="input-field"
                  >
                    <option value="Veg">Vegetarian</option>
                    <option value="Non-Veg">Non-Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Jain">Jain</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Plus One
                  </label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.plusOne}
                      onChange={(e) => setFormData({ ...formData, plusOne: e.target.checked })}
                      className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-600">Yes</span>
                  </div>
                </div>
              </div>
              
              {formData.plusOne && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Plus One Name
                  </label>
                  <input
                    type="text"
                    value={formData.plusOneName}
                    onChange={(e) => setFormData({ ...formData, plusOneName: e.target.value })}
                    className="input-field"
                    placeholder="Plus one name"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Any special requirements or notes"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingGuest(null);
                    setFormData({
                      name: '',
                      rsvp: 'Pending',
                      meal: 'Veg',
                      plusOne: false,
                      plusOneName: '',
                      notes: ''
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingGuest ? 'Update Guest' : 'Add Guest'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Guest List */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Guest List</h2>
          {guests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No guests added yet. Add your first guest to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      RSVP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Meal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plus One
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
                  {guests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{guest.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          guest.rsvp === 'Yes' ? 'bg-green-100 text-green-800' :
                          guest.rsvp === 'No' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {guest.rsvp}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {guest.meal}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {guest.plusOne ? (
                          <div>
                            <span className="text-green-600 text-sm">✓</span>
                            {guest.plusOneName && (
                              <div className="text-xs text-gray-500">{guest.plusOneName}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {guest.notes || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(guest)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(guest.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Guests;
