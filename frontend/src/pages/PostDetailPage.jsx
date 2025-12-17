import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { formatDate } from '../utils/formatDate';
import './PostDetailPage.css';

const PostDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchPost();
    }, [id]);

    const fetchPost = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await postsAPI.getById(id);
            setPost(response.data);
        } catch (err) {
            console.error('Error fetching post:', err);
            setError('Failed to load post. It may have been deleted.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await postsAPI.delete(id);
            navigate('/', { replace: true });
        } catch (err) {
            console.error('Error deleting post:', err);
            alert('Failed to delete post. Please try again.');
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    if (loading) {
        return (
            <div className="container">
                <Loader text="Loading post..." />
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="container">
                <div className="error-container">
                    <h2>Post Not Found</h2>
                    <p>{error || 'The post you are looking for does not exist.'}</p>
                    <Button onClick={() => navigate('/')} variant="primary">
                        Back to Home
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="post-detail-page">
            <div className="container container-narrow">
                {/* Back Button */}
                <Button
                    onClick={() => navigate('/')}
                    variant="secondary"
                    className="back-button"
                >
                    ← Back to Posts
                </Button>

                {/* Post Content */}
                <article className="post-article card-glass fade-in">
                    <header className="post-header">
                        <h1 className="post-title-detail">{post.title}</h1>

                        <div className="post-meta-detail">
                            <div className="meta-item">
                                <span className="meta-label">Author:</span>
                                <span className="meta-value">{post.author}</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">Published:</span>
                                <span className="meta-value">{formatDate(post.createdAt)}</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">Views:</span>
                                <span className="meta-value">👁 {post.views}</span>
                            </div>
                            {post.updatedAt !== post.createdAt && (
                                <div className="meta-item">
                                    <span className="meta-label">Updated:</span>
                                    <span className="meta-value">{formatDate(post.updatedAt)}</span>
                                </div>
                            )}
                        </div>

                        {post.tags && post.tags.length > 0 && (
                            <div className="post-tags-detail">
                                {post.tags.map((tag, index) => (
                                    <span key={index} className="tag-detail">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </header>

                    <div className="post-content-detail">
                        {post.content.split('\n').map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="post-actions">
                        <Button
                            onClick={() => navigate(`/edit/${post._id}`)}
                            variant="primary"
                        >
                            Edit Post
                        </Button>
                        <Button
                            onClick={() => setShowDeleteModal(true)}
                            variant="danger"
                        >
                            Delete Post
                        </Button>
                    </div>
                </article>
            </div>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete Post"
                footer={
                    <>
                        <Button
                            onClick={() => setShowDeleteModal(false)}
                            variant="secondary"
                            disabled={deleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDelete}
                            variant="danger"
                            disabled={deleting}
                        >
                            {deleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </>
                }
            >
                <p>Are you sure you want to delete this post? This action cannot be undone.</p>
            </Modal>
        </div>
    );
};

export default PostDetailPage;
