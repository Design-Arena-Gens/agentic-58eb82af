'use client';

import { useState, useEffect } from 'react';
import { tables as tablesApi } from '@/lib/api';
import { Plus } from 'lucide-react';

export default function Tables() {
  const [tables, setTables] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    tableNumber: '',
    capacity: ''
  });

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const businessId = localStorage.getItem('businessId');
      if (!businessId) return;

      const response = await tablesApi.getAll(parseInt(businessId));
      setTables(response.data);
    } catch (err) {
      console.error('Failed to load tables:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const businessId = localStorage.getItem('businessId');
      if (!businessId) return;

      await tablesApi.create({
        businessId: parseInt(businessId),
        tableNumber: formData.tableNumber,
        capacity: parseInt(formData.capacity),
        positionX: 0,
        positionY: 0
      });

      setShowModal(false);
      setFormData({ tableNumber: '', capacity: '' });
      loadTables();
    } catch (err) {
      console.error('Failed to create table:', err);
      alert('Failed to create table');
    }
  };

  const updateTableStatus = async (tableId: number, status: string) => {
    try {
      await tablesApi.updateStatus(tableId, status);
      loadTables();
    } catch (err) {
      console.error('Failed to update table status:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'occupied':
        return 'bg-red-500';
      case 'reserved':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Table Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={20} />
          <span>Add Table</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {tables.map((table) => (
          <div
            key={table.id}
            className={`${getStatusColor(table.status)} bg-opacity-10 border-2 rounded-xl p-6 text-center cursor-pointer hover:shadow-lg transition-shadow`}
            style={{ borderColor: getStatusColor(table.status).replace('bg-', '') }}
          >
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {table.table_number}
            </div>
            <div className="text-sm text-gray-600 mb-3">
              Capacity: {table.capacity}
            </div>
            <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              table.status === 'available' ? 'bg-green-100 text-green-800' :
              table.status === 'occupied' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {table.status}
            </div>

            <div className="mt-4 space-y-2">
              {table.status === 'available' && (
                <button
                  onClick={() => updateTableStatus(table.id, 'occupied')}
                  className="w-full bg-red-600 text-white py-1 text-xs rounded hover:bg-red-700"
                >
                  Mark Occupied
                </button>
              )}
              {table.status === 'occupied' && (
                <button
                  onClick={() => updateTableStatus(table.id, 'available')}
                  className="w-full bg-green-600 text-white py-1 text-xs rounded hover:bg-green-700"
                >
                  Mark Available
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {tables.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">No tables found. Add your first table!</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Add Table</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Table Number
                </label>
                <input
                  type="text"
                  value={formData.tableNumber}
                  onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity
                </label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ tableNumber: '', capacity: '' });
                  }}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
