// pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import OrderCard from '../components/OrderCard';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [ordersRes, inventoryRes] = await Promise.all([
        axios.get('http://localhost:5000/api/orders'),
        axios.get('http://localhost:5000/api/inventory')
      ]);
      
      setOrders(ordersRes.data.reverse());
      setInventory(inventoryRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, {
        status: newStatus
      });
      
      setOrders(orders.map(order => 
        order._id === orderId 
          ? { ...order, status: newStatus }
          : order
      ));
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  const handleInventoryUpdate = async (category, itemIndex, field, value) => {
    try {
      const updatedInventory = { ...inventory };
      updatedInventory[category][itemIndex][field] = parseInt(value);
      
      await axios.put('http://localhost:5000/api/inventory', updatedInventory);
      setInventory(updatedInventory);
    } catch (error) {
      console.error('Error updating inventory:', error);
      alert('Failed to update inventory');
    }
  };

  const getOrderStats = () => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'Order Received').length;
    const inKitchen = orders.filter(o => o.status === 'In Kitchen').length;
    const delivered = orders.filter(o => o.status === 'Sent to Delivery').length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    return { total, pending, inKitchen, delivered, totalRevenue };
  };

  const getLowStockItems = () => {
    if (!inventory) return [];
    
    const lowStock = [];
    ['pizzaBases', 'sauces', 'cheeses', 'veggies', 'meats'].forEach(category => {
      inventory[category].forEach(item => {
        if (item.quantity <= item.threshold) {
          lowStock.push({ category, ...item });
        }
      });
    });
    
    return lowStock;
  };

  if (loading) return <div className="loading">Loading admin dashboard...</div>;

  const stats = getOrderStats();
  const lowStockItems = getLowStockItems();

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Orders</h3>
          <span className="stat-number">{stats.total}</span>
        </div>
        <div className="stat-card">
          <h3>Pending Orders</h3>
          <span className="stat-number pending">{stats.pending}</span>
        </div>
        <div className="stat-card">
          <h3>In Kitchen</h3>
          <span className="stat-number in-kitchen">{stats.inKitchen}</span>
        </div>
        <div className="stat-card">
          <h3>Total Revenue</h3>
          <span className="stat-number">${stats.totalRevenue.toFixed(2)}</span>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockItems.length > 0 && (
        <div className="alert alert-warning">
          <h3>⚠️ Low Stock Alert</h3>
          <p>The following items are running low:</p>
          <ul>
            {lowStockItems.map((item, index) => (
              <li key={index}>
                {item.category}: {item.name} ({item.quantity} remaining)
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          Inventory Management
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'orders' && (
        <div className="tab-content">
          <h2>Orders Management</h2>
          <div className="orders-container">
            {orders.map((order) => (
              <OrderCard 
                key={order._id} 
                order={order}
                isAdmin={true}
                onStatusUpdate={handleStatusUpdate}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="tab-content">
          <h2>Inventory Management</h2>
          <div className="inventory-sections">
            
            {/* Pizza Bases */}
            <div className="inventory-section">
              <h3>Pizza Bases</h3>
              <div className="inventory-table">
                {inventory.pizzaBases.map((item, index) => (
                  <div key={index} className="inventory-row">
                    <span className="item-name">{item.name}</span>
                    <div className="quantity-controls">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInventoryUpdate('pizzaBases', index, 'quantity', e.target.value)}
                        className={item.quantity <= item.threshold ? 'low-stock' : ''}
                      />
                    </div>
                    <div className="threshold-controls">
                      <label>Threshold:</label>
                      <input
                        type="number"
                        value={item.threshold}
                        onChange={(e) => handleInventoryUpdate('pizzaBases', index, 'threshold', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sauces */}
            <div className="inventory-section">
              <h3>Sauces</h3>
              <div className="inventory-table">
                {inventory.sauces.map((item, index) => (
                  <div key={index} className="inventory-row">
                    <span className="item-name">{item.name}</span>
                    <div className="quantity-controls">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInventoryUpdate('sauces', index, 'quantity', e.target.value)}
                        className={item.quantity <= item.threshold ? 'low-stock' : ''}
                      />
                    </div>
                    <div className="threshold-controls">
                      <label>Threshold:</label>
                      <input
                        type="number"
                        value={item.threshold}
                        onChange={(e) => handleInventoryUpdate('sauces', index, 'threshold', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cheeses */}
            <div className="inventory-section">
              <h3>Cheeses</h3>
              <div className="inventory-table">
                {inventory.cheeses.map((item, index) => (
                  <div key={index} className="inventory-row">
                    <span className="item-name">{item.name}</span>
                    <div className="quantity-controls">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInventoryUpdate('cheeses', index, 'quantity', e.target.value)}
                        className={item.quantity <= item.threshold ? 'low-stock' : ''}
                      />
                    </div>
                    <div className="threshold-controls">
                      <label>Threshold:</label>
                      <input
                        type="number"
                        value={item.threshold}
                        onChange={(e) => handleInventoryUpdate('cheeses', index, 'threshold', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vegetables */}
            <div className="inventory-section">
              <h3>Vegetables</h3>
              <div className="inventory-table">
                {inventory.veggies.map((item, index) => (
                  <div key={index} className="inventory-row">
                    <span className="item-name">{item.name}</span>
                    <div className="quantity-controls">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInventoryUpdate('veggies', index, 'quantity', e.target.value)}
                        className={item.quantity <= item.threshold ? 'low-stock' : ''}
                      />
                    </div>
                    <div className="threshold-controls">
                      <label>Threshold:</label>
                      <input
                        type="number"
                        value={item.threshold}
                        onChange={(e) => handleInventoryUpdate('veggies', index, 'threshold', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Meats */}
            <div className="inventory-section">
              <h3>Meats</h3>
              <div className="inventory-table">
                {inventory.meats.map((item, index) => (
                  <div key={index} className="inventory-row">
                    <span className="item-name">{item.name}</span>
                    <div className="quantity-controls">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInventoryUpdate('meats', index, 'quantity', e.target.value)}
                        className={item.quantity <= item.threshold ? 'low-stock' : ''}
                      />
                    </div>
                    <div className="threshold-controls">
                      <label>Threshold:</label>
                      <input
                        type="number"
                        value={item.threshold}
                        onChange={(e) => handleInventoryUpdate('meats', index, 'threshold', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;