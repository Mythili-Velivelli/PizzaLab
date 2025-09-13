// components/PizzaCard.js
import React from 'react';

const PizzaCard = ({ pizza, onSelect }) => {
  return (
    <div className="pizza-card" onClick={() => onSelect(pizza)}>
      <div className="pizza-image">
        🍕
      </div>
      <h3>{pizza.name}</h3>
      <p>{pizza.description}</p>
      <span className="price">${pizza.basePrice}</span>
      <button className="btn btn-primary">Customize</button>
    </div>
  );
};
export default PizzaCard;