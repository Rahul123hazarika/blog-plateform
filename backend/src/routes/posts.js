const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// GET /api/posts - Fetch all blog posts with pagination and filtering
router.get('/', async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            sortBy = 'createdAt', 
            sortOrder = 'desc',
            author,
            tag,
            search,
            publishedOnly = true
        } = req.query;

        // Build query
        const query = {};
        
        if (publishedOnly === 'true') {
            query.isPublished = true;
        }
        
        if (author) {
            query.author = author;
        }
        
        if (tag) {
            query.tags = tag;
        }
        
        if (search) {
            query.$text = { $search: search };
        }

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Execute query with pagination
        const posts = await Post.find(query)
            .sort(sort)
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .select('-__v'); // Exclude version field

        // Get total count for pagination info
        const totalPosts = await Post.countDocuments(query);

        res.status(200).json({
            success: true,
            count: posts.length,
            total: totalPosts,
            page: parseInt(page),
            pages: Math.ceil(totalPosts / parseInt(limit)),
            data: posts
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// GET /api/posts/:id - Fetch single blog post by ID
router.get('/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).select('-__v');
        
        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        // Increment view count
        await post.incrementViews();

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                error: 'Invalid post ID'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// POST /api/posts - Create new blog post
router.post('/', async (req, res) => {
    try {
        const { title, content, author, tags } = req.body;

        // Validation
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                error: 'Please provide title and content'
            });
        }

        // Process tags if provided
        let processedTags = [];
        if (tags) {
            if (Array.isArray(tags)) {
                processedTags = tags;
            } else if (typeof tags === 'string') {
                processedTags = tags.split(',').map(tag => tag.trim());
            }
        }

        const post = new Post({
            title,
            content,
            author: author || 'Anonymous',
            tags: processedTags
        });

        await post.save();

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: post
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                error: messages.join(', ')
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// PUT /api/posts/:id - Update blog post by ID
router.put('/:id', async (req, res) => {
    try {
        const { title, content, author, tags, isPublished } = req.body;

        // Check if post exists
        let post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        // Update fields if provided
        if (title) post.title = title;
        if (content) post.content = content;
        if (author) post.author = author;
        if (tags !== undefined) {
            if (Array.isArray(tags)) {
                post.tags = tags;
            } else if (typeof tags === 'string') {
                post.tags = tags.split(',').map(tag => tag.trim());
            }
        }
        if (isPublished !== undefined) post.isPublished = isPublished;

        await post.save();

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: post
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                error: 'Invalid post ID'
            });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                error: messages.join(', ')
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// PATCH /api/posts/:id - Partially update blog post
router.patch('/:id', async (req, res) => {
    try {
        const updates = req.body;
        
        // Remove fields that shouldn't be updated
        delete updates._id;
        delete updates.createdAt;
        delete updates.updatedAt;
        delete updates.__v;

        const post = await Post.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { 
                new: true,
                runValidators: true
            }
        ).select('-__v');

        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: post
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                error: 'Invalid post ID'
            });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                error: messages.join(', ')
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// DELETE /api/posts/:id - Delete blog post by ID
router.delete('/:id', async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                error: 'Invalid post ID'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// GET /api/posts/search/:query - Search posts
router.get('/search/:query', async (req, res) => {
    try {
        const posts = await Post.search(req.params.query);
        
        res.status(200).json({
            success: true,
            count: posts.length,
            data: posts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// GET /api/posts/tag/:tag - Get posts by tag
router.get('/tag/:tag', async (req, res) => {
    try {
        const posts = await Post.findByTag(req.params.tag);
        
        res.status(200).json({
            success: true,
            count: posts.length,
            data: posts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// GET /api/posts/stats - Get blog statistics
router.get('/stats/summary', async (req, res) => {
    try {
        const totalPosts = await Post.countDocuments();
        const publishedPosts = await Post.countDocuments({ isPublished: true });
        const totalViews = await Post.aggregate([
            { $group: { _id: null, totalViews: { $sum: '$views' } } }
        ]);
        
        const tags = await Post.aggregate([
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalPosts,
                publishedPosts,
                draftPosts: totalPosts - publishedPosts,
                totalViews: totalViews[0]?.totalViews || 0,
                popularTags: tags
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

module.exports = router;