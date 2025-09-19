# Devin CMS - Open Source Next-Gen Content Management System

A modern, full-stack Content Management System built with the MERN stack (MongoDB, Express.js, React, Node.js) that combines WordPress-like content management, Webflow/Elementor-style visual page building, and Shopify-level e-commerce capabilities.

## 🚀 Features

- **Content Management**: Rich text editor, media library, SEO optimization
- **Visual Page Builder**: Drag-and-drop interface powered by GrapesJS
- **E-commerce**: Product catalog, inventory management, order processing
- **User Management**: Role-based access control, authentication
- **Modern UI**: Material-UI components with responsive design
- **API-First**: RESTful API with comprehensive documentation

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Cloudinary** - File storage
- **Stripe** - Payment processing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Material-UI** - Component library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **GrapesJS** - Visual page builder

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone <repository-url>
cd devin-cms
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Environment Setup

**Backend (.env)**
```bash
cp backend/.env.example backend/.env
```
Update the backend/.env file with your configuration:
- MongoDB connection string
- JWT secret key
- Cloudinary credentials (optional)
- Stripe keys (optional)

**Frontend (.env)**
```bash
cp frontend/.env.example frontend/.env
```

### 4. Start the development servers
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend application on http://localhost:3000

## 📁 Project Structure

```
devin-cms/
├── backend/                 # Express.js API server
│   ├── config/             # Database and app configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   └── server.js          # Entry point
├── frontend/               # React application
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Redux store
│   │   ├── utils/         # Utility functions
│   │   └── App.jsx        # Main app component
│   └── index.html         # HTML template
└── README.md
```

## 🔧 Available Scripts

### Root Level
- `npm run dev` - Start both backend and frontend in development mode
- `npm run install:all` - Install dependencies for both backend and frontend
- `npm run build` - Build frontend for production
- `npm start` - Start backend in production mode

### Backend
- `npm run dev` - Start backend with nodemon
- `npm start` - Start backend in production
- `npm test` - Run backend tests
- `npm run seed` - Seed database with initial data

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run frontend tests

## 🔐 Default Admin Account

After seeding the database, you can login with:
- **Email**: admin@devincms.com
- **Password**: admin123

## 📚 API Documentation

Once the server is running, visit http://localhost:5000/health to check API status.

Key API endpoints:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/posts` - Get all posts
- `GET /api/products` - Get all products
- `GET /api/pages` - Get all pages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions, please:
1. Check the [Issues](../../issues) page
2. Create a new issue if your problem isn't already reported
3. Provide detailed information about your environment and the issue

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Advanced SEO tools
- [ ] Plugin system
- [ ] Theme marketplace
- [ ] Advanced analytics
- [ ] Mobile app

---

**Built with ❤️ by the Devin CMS Team**