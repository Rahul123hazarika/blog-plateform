import './Card.css';

const Card = ({ children, className = '', onClick, hover = true }) => {
  const cardClass = `card ${hover ? 'card-hover' : ''} ${className}`.trim();
  
  return (
    <div className={cardClass} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card;
