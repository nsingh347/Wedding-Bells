import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const Vendors = () => {
  const { weddingData, updateWeddingData } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [filter, setFilter] = useState('all'); // all, confirmed, pending, paid
  const [formData, setFormData] = useState({
    name: '',
    service: '',
    contact: '',
    email: '',
    phone: '',
    status: 'Pending',
    advancePaid: 0,
    totalAmount: '',
    paymentStatus: 'Pending',
    notes: ''
  });

  const vendors = weddingData?.vendors || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingVendor) {
      // Update existing vendor
      const updatedVendors = vendors.map(vendor => 
        vendor.id === editingVendor.id 
          ? { ...vendor, ...formData, totalAmount: Number(formData.totalAmount) || 0, advancePaid: Number(formData.advancePaid) || 0 }
          : vendor
      );
      updateWeddingData({ vendors: updatedVendors });
      setEditingVendor(null);
    } else {
      // Add new vendor
      const newVendor = {
        id: Date.now(),
        ...formData,
        totalAmount: Number(formData.totalAmount) || 0,
        advancePaid: Number(formData.advancePaid) || 0
      };
      updateWeddingData({ vendors: [...vendors, newVendor] });
    }
    
    // Reset form
    setFormData({
      name: '',
      service: '',
      contact: '',
      email: '',
      phone: '',
      status: 'Pending',
      advancePaid: 0,
      totalAmount: '',
      paymentStatus: 'Pending',
      notes: ''
    });
    setShowAddForm(false);
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setFormData({
      name: vendor.name,
      service: vendor.service,
      contact: vendor.contact || '',
      email: vendor.email || '',
      phone: vendor.phone || '',
      status: vendor.status || 'Pending',
      advancePaid: vendor.advancePaid || 0,
      totalAmount: vendor.totalAmount?.toString() || '',
      paymentStatus: vendor.paymentStatus || 'Pending',
      notes: vendor.notes || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (vendorId) => {
    if (window.confirm('Are you sure you want to remove this vendor?')) {
      const updatedVendors = vendors.filter(vendor => vendor.id !== vendorId);
      updateWeddingData({ vendors: updatedVendors });
    }
  };

  // Filter vendors based on current filter
  const filteredVendors = vendors.filter(vendor => {
    if (filter === 'confirmed') return vendor.status === 'Confirmed';
    if (filter === 'pending') return vendor.status === 'Pending';
    if (filter === 'paid') return vendor.paymentStatus === 'Paid';
    return true;
  });

  // Calculate vendor statistics
  const getVendorStats = () => {
    const total = vendors.length;
    const confirmed = vendors.filter(v => v.status === 'Confirmed').length;
    const pending = vendors.filter(v => v.status === 'Pending').length;
    const paid = vendors.filter(v => v.paymentStatus === 'Paid').length;
    const totalAmount = vendors.reduce((sum, v) => sum + (v.totalAmount || 0), 0);
    const totalPaid = vendors.reduce((sum, v) => sum + (v.advancePaid || 0), 0);
    
    return { total, confirmed, pending, paid, totalAmount, totalPaid };
  };

  const stats = getVendorStats();

  // Get vendors by service
  const getVendorsByService = () => {
    const serviceMap = {};
    vendors.forEach(vendor => {
      const service = vendor.service || 'Other';
      if (!serviceMap[service]) {
        serviceMap[service] = { total: 0, confirmed: 0, pending: 0 };
      }
      serviceMap[service].total += 1;
      if (vendor.status === 'Confirmed') {
        serviceMap[service].confirmed += 1;
      } else {
        serviceMap[service].pending += 1;
      }
    });
    return serviceMap;
  };

  const serviceVendors = getVendorsByService();

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Partial': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Vendor Management</h1>
            <p className="text-gray-600">Manage your wedding vendors, services, and payments</p>
          </div>
          <button 
            onClick={() => setShowAddForm(true)}
            className="btn-primary"
          >
            Add Vendor
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Vendors</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <div className="text-sm text-gray-600">Confirmed</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.paid}</div>
            <div className="text-sm text-gray-600">Paid</div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">₹{stats.totalAmount.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Contract Value</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">₹{stats.totalPaid.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Paid</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">₹{(stats.totalAmount - stats.totalPaid).toLocaleString()}</div>
              <div className="text-sm text-gray-600">Remaining</div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="card mb-6">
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
              onClick={() => setFilter('confirmed')}
              className={`px-3 py-1 rounded-lg text-sm font-medium ${
                filter === 'confirmed' 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Confirmed ({stats.confirmed})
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
              onClick={() => setFilter('paid')}
              className={`px-3 py-1 rounded-lg text-sm font-medium ${
                filter === 'paid' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Paid ({stats.paid})
            </button>
          </div>
        </div>

        {/* Add/Edit Vendor Form */}
        {showAddForm && (
          <div className="card mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vendor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    placeholder="Vendor company name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Service *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Venue, Catering, Decor"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    className="input-field"
                    placeholder="Contact person name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                    placeholder="vendor@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="input-field"
                    placeholder="Phone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">₹</span>
                    <input
                      type="number"
                      value={formData.totalAmount}
                      onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                      className="input-field pl-8"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Advance Paid
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">₹</span>
                    <input
                      type="number"
                      value={formData.advancePaid}
                      onChange={(e) => setFormData({ ...formData, advancePaid: e.target.value })}
                      className="input-field pl-8"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={formData.paymentStatus}
                    onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                    className="input-field"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Paid">Paid</option>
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
                  placeholder="Additional details, terms, or special requirements"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingVendor(null);
                    setFormData({
                      name: '',
                      service: '',
                      contact: '',
                      email: '',
                      phone: '',
                      status: 'Pending',
                      advancePaid: 0,
                      totalAmount: '',
                      paymentStatus: 'Pending',
                      notes: ''
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingVendor ? 'Update Vendor' : 'Add Vendor'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Service Breakdown */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Vendors by Service</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(serviceVendors).map(([service, counts]) => (
              <div key={service} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{service}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-medium">{counts.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Confirmed:</span>
                    <span className="font-medium text-green-600">{counts.confirmed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pending:</span>
                    <span className="font-medium text-yellow-600">{counts.pending}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vendors List */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Vendor List</h2>
          {filteredVendors.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No vendors found. Add your first vendor to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vendor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredVendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{vendor.name}</div>
                        {vendor.contact && (
                          <div className="text-xs text-gray-500">{vendor.contact}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {vendor.service}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {vendor.email && <div>{vendor.email}</div>}
                          {vendor.phone && <div>{vendor.phone}</div>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(vendor.status)}`}>
                          {vendor.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>₹{vendor.totalAmount?.toLocaleString() || '0'}</div>
                        {vendor.advancePaid > 0 && (
                          <div className="text-xs text-gray-500">
                            Paid: ₹{vendor.advancePaid.toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(vendor.paymentStatus)}`}>
                          {vendor.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(vendor)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(vendor.id)}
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

export default Vendors;
