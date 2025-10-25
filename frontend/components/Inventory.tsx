'use client';

import { useState, useEffect } from 'react';
import { products as productsApi, inventory as inventoryApi } from '@/lib/api';
import { AlertTriangle, Package } from 'lucide-react';

export default function Inventory() {
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [expiringBatches, setExpiringBatches] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const businessId = localStorage.getItem('businessId');
      if (!businessId) return;

      const [lowStockRes, expiringRes] = await Promise.all([
        productsApi.getLowStock(parseInt(businessId)),
        inventoryApi.getExpiring(parseInt(businessId), 30)
      ]);

      setLowStockProducts(lowStockRes.data);
      setExpiringBatches(expiringRes.data);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="text-orange-500" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Low Stock Alert</h2>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">All products are well stocked!</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="border-b pb-3 last:border-b-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-800">{product.name}</h3>
                      <p className="text-sm text-gray-600">SKU: {product.sku || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">{product.stock}</div>
                      <div className="text-xs text-gray-500">
                        Threshold: {product.low_stock_threshold}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min((product.stock / product.low_stock_threshold) * 100, 100)}%`
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Package className="text-red-500" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Expiring Soon (30 Days)</h2>
          </div>

          {expiringBatches.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No items expiring soon</p>
          ) : (
            <div className="space-y-3">
              {expiringBatches.map((batch) => (
                <div key={batch.id} className="border-b pb-3 last:border-b-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-800">{batch.product_name}</h3>
                      <p className="text-sm text-gray-600">Batch: {batch.batch_number}</p>
                      <p className="text-sm text-red-600">
                        Expires: {new Date(batch.expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">{batch.quantity}</div>
                      <div className="text-xs text-gray-500">units</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-3">Inventory Tips</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• Monitor low stock items and reorder before running out</li>
          <li>• Check expiring batches regularly to minimize waste</li>
          <li>• Use FIFO (First In, First Out) method for perishable items</li>
          <li>• Review AI restock suggestions for optimal inventory levels</li>
        </ul>
      </div>
    </div>
  );
}
