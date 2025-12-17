import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import './CreatePostPage.css';

const CreatePostPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: '',
    tags: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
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

      const response = await postsAPI.create(postData);
      
      // Navigate to the newly created post
      if (response.data && response.data._id) {
        navigate(`/posts/${response.data._id}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Error creating post:', err);
      const errorMessage = err.response?.data?.error || 'Failed to create post. Please try again.';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-post-page">
      <div className="container container-narrow">
        <Button
          onClick={() => navigate('/')}
          variant="secondary"
          className="back-button"
        >
          ← Back
        </Button>

        <div className="form-container card-glass fade-in">
          <h1 className="form-title">Create New Post</h1>
          <p className="form-subtitle">Share your thoughts with the community</p>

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
              placeholder="Your name (optional, defaults to Anonymous)"
            />

            <Input
              label="Tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="Enter tags separated by commas (e.g., tech, tutorial, news)"
            />

            <div className="form-actions">
              <Button
                type="button"
                onClick={() => navigate('/')}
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
                {submitting ? 'Creating...' : 'Create Post'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPage;
