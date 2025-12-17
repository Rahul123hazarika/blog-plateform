import './Loader.css';

const Loader = ({ size = 'md', text = '' }) => {
  const sizeClass = `spinner-${size}`;
  
  return (
    <div className="loader-container">
      <div className={`spinner ${sizeClass}`}></div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
};

export default Loader;
