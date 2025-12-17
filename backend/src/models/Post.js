const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        minlength: [10, 'Content must be at least 10 characters']
    },
    author: {
        type: String,
        default: 'Anonymous',
        trim: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    isPublished: {
        type: Boolean,
        default: true
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Create text index for search functionality
postSchema.index({ title: 'text', content: 'text' });

// Instance method to increment views
postSchema.methods.incrementViews = async function () {
    this.views += 1;
    await this.save();
};

// Static method to search posts
postSchema.statics.search = async function (query) {
    return this.find({
        $text: { $search: query },
        isPublished: true
    });
};

// Static method to get posts by tag
postSchema.statics.findByTag = async function (tag) {
    return this.find({
        tags: tag,
        isPublished: true
    });
};

const Post = mongoose.model('Post', postSchema);

module.exports = Post;