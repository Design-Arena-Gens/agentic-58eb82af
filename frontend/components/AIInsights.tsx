'use client';

import { useState, useEffect } from 'react';
import { ai } from '@/lib/api';
import { Brain, TrendingUp, AlertTriangle, Package, Clock } from 'lucide-react';

export default function AIInsights() {
  const [insights, setInsights] = useState<any[]>([]);
  const [restockSuggestions, setRestockSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const businessId = localStorage.getItem('businessId');
      if (!businessId) return;

      const [insightsRes, restockRes] = await Promise.all([
        ai.getInsights(parseInt(businessId)),
        ai.getRestockSuggestions(parseInt(businessId))
      ]);

      setInsights(insightsRes.data);
      setRestockSuggestions(restockRes.data);
    } catch (err) {
      console.error('Failed to load AI insights:', err);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'demand_forecast':
        return TrendingUp;
      case 'inventory_alert':
        return AlertTriangle;
      case 'product_performance':
        return Package;
      case 'peak_hours':
        return Clock;
      default:
        return Brain;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-red-500 bg-red-50';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-blue-500 bg-blue-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading AI insights...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Brain className="text-purple-600" size={32} />
        <h1 className="text-3xl font-bold text-gray-800">AI Business Insights</h1>
      </div>

      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">AI-Powered Business Intelligence</h2>
        <p className="text-purple-100">
          Get real-time insights, demand forecasting, and smart recommendations to optimize your business operations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {insights.map((insight, index) => {
          const Icon = getInsightIcon(insight.type);
          return (
            <div
              key={index}
              className={`border-l-4 rounded-xl p-6 ${getPriorityColor(insight.priority)} shadow-md`}
            >
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-white rounded-lg">
                  <Icon size={24} className="text-gray-800" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-gray-800">{insight.title}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      insight.priority === 'high' ? 'bg-red-200 text-red-800' :
                      insight.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-blue-200 text-blue-800'
                    }`}>
                      {insight.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-700">{insight.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {insights.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Brain className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No insights available yet. Keep using the system to generate AI insights!</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Smart Restock Suggestions</h2>

        {restockSuggestions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">All products are well stocked!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sold (30d)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Suggested Order</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {restockSuggestions.map((suggestion) => (
                  <tr key={suggestion.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{suggestion.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-red-600 font-medium">{suggestion.stock}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {suggestion.sold_last_30_days}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                        {suggestion.suggested_quantity} units
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Demand Forecasting</h3>
          <p className="text-blue-100 text-sm">
            AI predicts future demand based on historical sales patterns, seasonality, and trends.
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Smart Inventory</h3>
          <p className="text-green-100 text-sm">
            Optimize stock levels with AI-powered restock suggestions to minimize waste and stockouts.
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">Business Trends</h3>
          <p className="text-purple-100 text-sm">
            Identify sales patterns, peak hours, and customer preferences to maximize revenue.
          </p>
        </div>
      </div>
    </div>
  );
}
