import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';
import { formatDate } from '../utils/formatDate';
import { truncate } from '../utils/truncate';
import './HomePage.css';

const HomePage = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        fetchPosts();
    }, [currentPage, sortBy, sortOrder]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = {
                page: currentPage,
                limit: 9,
                sortBy,
                sortOrder,
                publishedOnly: true,
            };

            const response = await postsAPI.getAll(params);
            setPosts(response.data || []);
            setTotalPages(response.pages || 1);
        } catch (err) {
            console.error('Error fetching posts:', err);
            setError('Failed to load posts. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            fetchPosts();
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const response = await postsAPI.search(searchQuery);
            setPosts(response.data || []);
            setTotalPages(1);
            setCurrentPage(1);
        } catch (err) {
            console.error('Error searching posts:', err);
            setError('Search failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setCurrentPage(1);
        fetchPosts();
    };

    const handlePostClick = (postId) => {
        navigate(`/posts/${postId}`);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <div className="hero-section">
                <div className="container">
                    <h1 className="hero-title">Welcome to Our Blog</h1>
                    <p className="hero-subtitle">
                        Discover amazing stories, insights, and ideas from our community
                    </p>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="search-form">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search posts..."
                            className="search-input"
                        />
                        <Button type="submit" variant="primary">
                            Search
                        </Button>
                        {searchQuery && (
                            <Button type="button" variant="secondary" onClick={handleClearSearch}>
                                Clear
                            </Button>
                        )}
                    </form>
                </div>
            </div>

            {/* Main Content */}
            <div className="container">
                {/* Controls */}
                <div className="controls-section">
                    <div className="sort-controls">
                        <label htmlFor="sortBy">Sort by:</label>
                        <select
                            id="sortBy"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="sort-select"
                        >
                            <option value="createdAt">Date</option>
                            <option value="views">Views</option>
                            <option value="title">Title</option>
                        </select>

                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="sort-select"
                        >
                            <option value="desc">Descending</option>
                            <option value="asc">Ascending</option>
                        </select>
                    </div>

                    <Button onClick={() => navigate('/create')} variant="primary">
                        + Create Post
                    </Button>
                </div>

                {/* Posts Grid */}
                {loading ? (
                    <Loader text="Loading posts..." />
                ) : error ? (
                    <div className="error-message">
                        <p>{error}</p>
                        <Button onClick={fetchPosts} variant="primary">
                            Retry
                        </Button>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="empty-state">
                        <h3>No posts found</h3>
                        <p>Be the first to create a post!</p>
                        <Button onClick={() => navigate('/create')} variant="primary">
                            Create Post
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="posts-grid">
                            {posts.map((post) => (
                                <Card
                                    key={post._id}
                                    className="post-card fade-in"
                                    onClick={() => handlePostClick(post._id)}
                                >
                                    <div className="post-card-header">
                                        <h3 className="post-title">{post.title}</h3>
                                    </div>
                                    <p className="post-content">{truncate(post.content, 150)}</p>
                                    <div className="post-meta">
                                        <span className="post-author">By {post.author}</span>
                                        <span className="post-date">{formatDate(post.createdAt)}</span>
                                    </div>
                                    <div className="post-footer">
                                        {post.tags && post.tags.length > 0 && (
                                            <div className="post-tags">
                                                {post.tags.slice(0, 3).map((tag, index) => (
                                                    <span key={index} className="tag">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        <span className="post-views">👁 {post.views} views</span>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default HomePage;
