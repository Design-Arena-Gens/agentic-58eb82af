'use client';

import { useState, useEffect } from 'react';
import { orders as ordersApi } from '@/lib/api';
import { format } from 'date-fns';

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadOrders();
  }, [filter]);

  const loadOrders = async () => {
    try {
      const businessId = localStorage.getItem('businessId');
      if (!businessId) return;

      const filters: any = {};
      if (filter !== 'all') {
        filters.status = filter;
      }

      const response = await ordersApi.getAll(parseInt(businessId), filters);
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      loadOrders();
    } catch (err) {
      console.error('Failed to update order status:', err);
      alert('Failed to update order status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'preparing':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-purple-100 text-purple-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Orders</h1>

        <div className="flex space-x-2">
          {['all', 'pending', 'preparing', 'ready', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg capitalize ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">{order.order_number}</h3>
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="text-sm text-gray-600">
                {format(new Date(order.created_at), 'PPp')}
              </div>

              <div className="border-t pt-2">
                {JSON.parse(order.items).map((item: any, index: number) => (
                  <div key={index} className="flex justify-between text-sm py-1">
                    <span>{item.name} x{item.quantity}</span>
                    <span className="font-medium">${item.total}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Total:</span>
                <span>${order.total}</span>
              </div>

              <div className="text-sm text-gray-600">
                Payment: <span className="font-medium capitalize">{order.payment_method}</span>
              </div>
            </div>

            {order.status !== 'completed' && order.status !== 'cancelled' && (
              <div className="flex space-x-2">
                {order.status === 'pending' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'preparing')}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Start Preparing
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'ready')}
                    className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 text-sm"
                  >
                    Mark Ready
                  </button>
                )}
                {order.status === 'ready' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'completed')}
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-sm"
                  >
                    Complete
                  </button>
                )}
                <button
                  onClick={() => updateOrderStatus(order.id, 'cancelled')}
                  className="bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 text-sm"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">No orders found</p>
        </div>
      )}
    </div>
  );
}
