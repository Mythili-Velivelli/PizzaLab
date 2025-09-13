// pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PizzaCard from '../components/PizzaCard';

const DashBoard = () => {
  const [pizzaVarieties, setPizzaVarieties] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [varietiesRes, ordersRes] = await Promise.all([
        axios.get('http://localhost:5000/api/pizza-varieties'),
        axios.get('http://localhost:5000/api/orders')
      ]);
      
      setPizzaVarieties(varietiesRes.data);
      setRecentOrders(ordersRes.data.slice(-3)); // Last 3 orders
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome to Your Dashboard</h1>
        <p>Choose from our delicious pizza varieties or track your orders</p>
      </div>

      <div className="dashboard-section">
        <h2>Pizza Varieties</h2>
        <div className="pizza-grid">
          {pizzaVarieties.map((pizza) => (
            <PizzaCard 
              key={pizza._id} 
              pizza={pizza} 
              onSelect={() => {/* Navigate to pizza builder */}}
            />
          ))}
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Recent Orders</h2>
          <Link to="/order-status" className="btn btn-outline">View All Orders</Link>
        </div>
        
        {recentOrders.length > 0 ? (
          <div className="orders-preview">
            {recentOrders.map((order) => (
              <div key={order._id} className="order-preview">
                <span>Order #{order._id.slice(-6)}</span>
                <span className="status">{order.status}</span>
                <span>${order.totalAmount}</span>
              </div>
            ))}
          </div>
        ) : (
          <p>No orders yet. <Link to="/pizza-builder">Order your first pizza!</Link></p>
        )}
      </div>

      <div className="dashboard-actions">
        <Link to="/pizza-builder" className="btn btn-primary btn-large">
          Build Your Pizza
        </Link>
      </div>
    </div>
  );
};
export default DashBoard;