// components/OrderCard.js
import React from 'react';

const OrderCard = ({ order, isAdmin, onStatusUpdate }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Order Received': return 'orange';
      case 'In Kitchen': return 'blue';
      case 'Sent to Delivery': return 'green';
      default: return 'gray';
    }
  };

  return (
    <div className="order-card">
      <div className="order-header">
        <h3>Order #{order._id.slice(-6)}</h3>
        <span 
          className="status-badge" 
          style={{ backgroundColor: getStatusColor(order.status) }}
        >
          {order.status}
        </span>
      </div>
      
      <div className="order-items">
        {order.items.map((item, index) => (
          <div key={index} className="order-item">
            <p><strong>Base:</strong> {item.pizzaBase}</p>
            <p><strong>Sauce:</strong> {item.sauce}</p>
            <p><strong>Cheese:</strong> {item.cheese}</p>
            {item.veggies && item.veggies.length > 0 && (
              <p><strong>Veggies:</strong> {item.veggies.join(', ')}</p>
            )}
            {item.meat && <p><strong>Meat:</strong> {item.meat}</p>}
            <p className="item-price">${item.price}</p>
          </div>
        ))}
      </div>
      
      <div className="order-footer">
        <p className="total">Total: ${order.totalAmount}</p>
        <p className="date">
          {new Date(order.createdAt).toLocaleDateString()}
        </p>
        
        {isAdmin && (
          <div className="admin-controls">
            <select 
              value={order.status} 
              onChange={(e) => onStatusUpdate(order._id, e.target.value)}
              className="status-select"
            >
              <option value="Order Received">Order Received</option>
              <option value="In Kitchen">In Kitchen</option>
              <option value="Sent to Delivery">Sent to Delivery</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard; 