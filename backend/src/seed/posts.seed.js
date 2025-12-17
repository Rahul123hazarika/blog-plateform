const mongoose = require('mongoose');
const Post = require('../models/Post');
require('dotenv').config({ path: '../../.env' });
console.log("Loaded URI:", process.env.MONGODB_URI);


const samplePosts = [
    {
        title: "Getting Started with MongoDB",
        content: "MongoDB is a NoSQL database that provides high performance, high availability, and easy scalability. It works on the concept of collections and documents.",
        author: "John Doe",
        tags: ["mongodb", "database", "nosql"],
        views: 150

    },
    {
        title: "Understanding Express.js Middleware",
        content: "Middleware functions are functions that have access to the request object (req), the response object (res), and the next middleware function in the application’s request-response cycle.",
        author: "Jane Smith",
        tags: ["express", "nodejs", "middleware"],
        views: 89
    },
    {
        title: "React Hooks: useState and useEffect",
        content: "Hooks are a new addition in React 16.8. They let you use state and other React features without writing a class. useState and useEffect are the most commonly used hooks.",
        author: "Alex Johnson",
        tags: ["react", "hooks", "frontend"],
        views: 203,
        isPublished: true
    },
    {
        title: "REST API Best Practices",
        content: "A REST API should be designed with simplicity, consistency, and scalability in mind. Use proper HTTP methods, status codes, and version your API.",
        author: "Sam Wilson",
        tags: ["api", "rest", "backend"],
        views: 120,
        isPublished: true
    },
    {
        title: "Mongoose Schemas and Models",
        content: "Mongoose provides a straight-forward, schema-based solution to model your application data. It includes built-in type casting, validation, query building, and business logic hooks.",
        author: "John Doe",
        tags: ["mongoose", "mongodb", "odm"],
        views: 95,
        isPublished: true
    },
    {
        title: "Authentication with JWT",
        content: "JSON Web Tokens are an open standard for securely transmitting information between parties as a JSON object. They are commonly used for authentication and authorization.",
        author: "Emma Davis",
        tags: ["authentication", "jwt", "security"],
        views: 178,
        isPublished: true
    },
    {
        title: "Draft: Advanced MongoDB Aggregation",
        content: "The MongoDB aggregation pipeline provides a framework for data aggregation modeled on the concept of data processing pipelines.",
        author: "Mike Brown",
        tags: ["mongodb", "aggregation", "advanced"],
        views: 45,
        isPublished: false
    }
];

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Connected to MongoDB');

        // Clear existing posts
        await Post.deleteMany({});
        console.log('Cleared existing posts');

        // Insert sample posts
        await Post.insertMany(samplePosts);
        console.log('Added sample posts');

        // Create text index if it doesn't exist
        await Post.createIndexes();
        console.log('Created indexes');

        // Disconnect from MongoDB
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

// Run seed if this file is executed directly
if (require.main === module) {
    seedDatabase();
}

module.exports = seedDatabase;
