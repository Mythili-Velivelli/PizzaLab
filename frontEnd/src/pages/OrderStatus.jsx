// pages/OrderStatus.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import OrderCard from '../components/OrderCard';

const OrderStatus = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      setOrders(response.data.reverse()); // Show newest first
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="order-status">
      <h1>Your Orders</h1>
      
      {orders.length > 0 ? (
        <div className="orders-container">
          {orders.map((order) => (
            <OrderCard 
              key={order._id} 
              order={order}
              isAdmin={false}
            />
          ))}
        </div>
      ) : (
        <div className="no-orders">
          <p>You haven't placed any orders yet.</p>
          <a href="/pizza-builder" className="btn btn-primary">Order Your First Pizza</a>
        </div>
      )}
    </div>
  );
};
export default OrderStatus;