import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import Loader from '../components/Loader';
import './EditPostPage.css';

const EditPostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: '',
    tags: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getById(id);
      const post = response.data;
      
      setFormData({
        title: post.title,
        content: post.content,
        author: post.author,
        tags: post.tags ? post.tags.join(', ') : '',
      });
    } catch (err) {
      console.error('Error fetching post:', err);
      alert('Failed to load post. Redirecting to home...');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title cannot exceed 200 characters';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    } else if (formData.content.length < 10) {
      newErrors.content = 'Content must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    try {
      setSubmitting(true);
      
      const postData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        author: formData.author.trim() || 'Anonymous',
        tags: formData.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      };

      await postsAPI.update(id, postData);
      navigate(`/posts/${id}`);
    } catch (err) {
      console.error('Error updating post:', err);
      const errorMessage = err.response?.data?.error || 'Failed to update post. Please try again.';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <Loader text="Loading post..." />
      </div>
    );
  }

  return (
    <div className="edit-post-page">
      <div className="container container-narrow">
        <Button
          onClick={() => navigate(`/posts/${id}`)}
          variant="secondary"
          className="back-button"
        >
          ← Back to Post
        </Button>

        <div className="form-container card-glass fade-in">
          <h1 className="form-title">Edit Post</h1>
          <p className="form-subtitle">Update your post content</p>

          <form onSubmit={handleSubmit}>
            <Input
              label="Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter post title..."
              error={errors.title}
              required
            />

            <Textarea
              label="Content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your post content..."
              error={errors.content}
              rows={12}
              required
            />

            <Input
              label="Author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Your name"
            />

            <Input
              label="Tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="Enter tags separated by commas"
            />

            <div className="form-actions">
              <Button
                type="button"
                onClick={() => navigate(`/posts/${id}`)}
                variant="secondary"
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
              >
                {submitting ? 'Updating...' : 'Update Post'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPostPage;
