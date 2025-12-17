import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import './NotFoundPage.css';

const NotFoundPage = () => {
    const navigate = useNavigate();

    return (
        <div className="not-found-page">
            <div className="container">
                <div className="not-found-content">
                    <div className="not-found-icon">404</div>
                    <h1 className="not-found-title">Page Not Found</h1>
                    <p className="not-found-text">
                        Oops! The page you're looking for doesn't exist.
                    </p>
                    <div className="not-found-actions">
                        <Button onClick={() => navigate('/')} variant="primary" size="lg">
                            Go to Home
                        </Button>
                        <Button onClick={() => navigate(-1)} variant="secondary" size="lg">
                            Go Back
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;
