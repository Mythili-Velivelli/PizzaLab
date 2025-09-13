// pages/PizzaBuilder.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const PizzaBuilder = () => {
  const [inventory, setInventory] = useState(null);
  const [selectedPizza, setSelectedPizza] = useState({
    pizzaBase: '',
    sauce: '',
    cheese: '',
    veggies: [],
    meat: ''
  });
  const [totalPrice, setTotalPrice] = useState(12.99);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/inventory');
      setInventory(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setLoading(false);
    }
  };

  const handleSelectionChange = (category, value, isMultiple = false) => {
    if (isMultiple) {
      setSelectedPizza(prev => ({
        ...prev,
        [category]: prev[category].includes(value)
          ? prev[category].filter(item => item !== value)
          : [...prev[category], value]
      }));
    } else {
      setSelectedPizza(prev => ({
        ...prev,
        [category]: value
      }));
    }
    
    // Calculate price (simplified)
    setTotalPrice(12.99 + (selectedPizza.veggies.length * 1.5) + (selectedPizza.meat ? 3 : 0));
  };

  const handleOrder = async () => {
    if (!selectedPizza.pizzaBase || !selectedPizza.sauce || !selectedPizza.cheese) {
      alert('Please select pizza base, sauce, and cheese');
      return;
    }

    setOrdering(true);
    
    try {
      const orderData = {
        items: [{
          ...selectedPizza,
          price: totalPrice
        }],
        totalAmount: totalPrice
      };
      
      await axios.post('http://localhost:5000/api/orders', orderData);
      alert('Order placed successfully!');
      navigate('/order-status');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order');
    }
    
    setOrdering(false);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="pizza-builder">
      <h1>Build Your Perfect Pizza</h1>
      
      <div className="builder-container">
        <div className="pizza-preview">
          <div className="pizza-visual">🍕</div>
          <div className="pizza-details">
            <h3>Your Pizza</h3>
            <p><strong>Base:</strong> {selectedPizza.pizzaBase || 'Not selected'}</p>
            <p><strong>Sauce:</strong> {selectedPizza.sauce || 'Not selected'}</p>
            <p><strong>Cheese:</strong> {selectedPizza.cheese || 'Not selected'}</p>
            <p><strong>Veggies:</strong> {selectedPizza.veggies.join(', ') || 'None'}</p>
            <p><strong>Meat:</strong> {selectedPizza.meat || 'None'}</p>
            <div className="price">Total: ${totalPrice.toFixed(2)}</div>
          </div>
        </div>

        <div className="builder-options">
          {/* Pizza Base Selection */}
          <div className="option-group">
            <h3>Choose Pizza Base (Required)</h3>
            <div className="options-grid">
              {inventory.pizzaBases.map((base) => (
                <button
                  key={base.name}
                  className={`option-btn ${selectedPizza.pizzaBase === base.name ? 'selected' : ''}`}
                  onClick={() => handleSelectionChange('pizzaBase', base.name)}
                  disabled={base.quantity <= 0}
                >
                  {base.name} {base.quantity <= 0 && '(Out of Stock)'}
                </button>
              ))}
            </div>
          </div>

          {/* Sauce Selection */}
          <div className="option-group">
            <h3>Choose Sauce (Required)</h3>
            <div className="options-grid">
              {inventory.sauces.map((sauce) => (
                <button
                  key={sauce.name}
                  className={`option-btn ${selectedPizza.sauce === sauce.name ? 'selected' : ''}`}
                  onClick={() => handleSelectionChange('sauce', sauce.name)}
                  disabled={sauce.quantity <= 0}
                >
                  {sauce.name} {sauce.quantity <= 0 && '(Out of Stock)'}
                </button>
              ))}
            </div>
          </div>

          {/* Cheese Selection */}
          <div className="option-group">
            <h3>Choose Cheese (Required)</h3>
            <div className="options-grid">
              {inventory.cheeses.map((cheese) => (
                <button
                  key={cheese.name}
                  className={`option-btn ${selectedPizza.cheese === cheese.name ? 'selected' : ''}`}
                  onClick={() => handleSelectionChange('cheese', cheese.name)}
                  disabled={cheese.quantity <= 0}
                >
                  {cheese.name} {cheese.quantity <= 0 && '(Out of Stock)'}
                </button>
              ))}
            </div>
          </div>

          {/* Vegetables Selection */}
          <div className="option-group">
            <h3>Add Vegetables (+$1.50 each)</h3>
            <div className="options-grid">
              {inventory.veggies.map((veggie) => (
                <button
                  key={veggie.name}
                  className={`option-btn ${selectedPizza.veggies.includes(veggie.name) ? 'selected' : ''}`}
                  onClick={() => handleSelectionChange('veggies', veggie.name, true)}
                  disabled={veggie.quantity <= 0}
                >
                  {veggie.name} {veggie.quantity <= 0 && '(Out of Stock)'}
                </button>
              ))}
            </div>
          </div>

          {/* Meat Selection */}
          <div className="option-group">
            <h3>Add Meat (+$3.00)</h3>
            <div className="options-grid">
              {inventory.meats.map((meat) => (
                <button
                  key={meat.name}
                  className={`option-btn ${selectedPizza.meat === meat.name ? 'selected' : ''}`}
                  onClick={() => handleSelectionChange('meat', meat.name)}
                  disabled={meat.quantity <= 0}
                >
                  {meat.name} {meat.quantity <= 0 && '(Out of Stock)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="builder-actions">
        <button 
          className="btn btn-primary btn-large"
          onClick={handleOrder}
          disabled={ordering}
        >
          {ordering ? 'Placing Order...' : `Order Now - ${totalPrice.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
};
export default PizzaBuilder;
