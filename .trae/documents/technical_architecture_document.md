# Open Source Next-Gen CMS - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Express.js Backend API]
    C --> D[MongoDB Database]
    C --> E[Redis Cache]
    C --> F[File Storage Service]
    C --> G[Payment Gateway APIs]
    C --> H[Email Service]
    
    subgraph "Frontend Layer"
        B
        I[Redux Store]
        J[Material-UI Components]
        K[Visual Page Builder]
        B --> I
        B --> J
        B --> K
    end
    
    subgraph "Backend Layer"
        C
        L[Authentication Middleware]
        M[API Routes]
        N[Business Logic]
        C --> L
        C --> M
        C --> N
    end
    
    subgraph "Data Layer"
        D
        E
    end
    
    subgraph "External Services"
        F
        G
        H
    end
```

## 2. Technology Description

* **Frontend**: React\@18 + Redux Toolkit + Material-UI\@5 + Vite

* **Backend**: Node.js\@18 + Express\@4 + Mongoose\@7

* **Database**: MongoDB Atlas (Primary) + Redis (Caching)

* **Visual Builder**: GrapesJS integration with React wrapper

* **Authentication**: JWT + bcrypt for password hashing

* **File Storage**: Cloudinary or AWS S3 for media assets

* **Payment Processing**: Stripe API integration

## 3. Route Definitions

| Route               | Purpose                                     |
| ------------------- | ------------------------------------------- |
| /                   | Landing page with CMS overview and features |
| /login              | User authentication and login               |
| /register           | New user registration                       |
| /dashboard          | Main admin dashboard with analytics         |
| /content            | Content management interface                |
| /content/editor/:id | Rich text editor for articles/posts         |
| /builder            | Visual page builder interface               |
| /builder/:pageId    | Edit specific page in visual builder        |
| /ecommerce          | E-commerce management dashboard             |
| /ecommerce/products | Product catalog management                  |
| /ecommerce/orders   | Order processing and management             |
| /users              | User management and roles                   |
| /settings           | System configuration and settings           |
| /api-docs           | API documentation interface                 |

## 4. API Definitions

### 4.1 Core API

**Authentication APIs**

```
POST /api/auth/register
```

Request:

| Param Name | Param Type | isRequired | Description                 |
| ---------- | ---------- | ---------- | --------------------------- |
| email      | string     | true       | User email address          |
| password   | string     | true       | Password (min 8 characters) |
| name       | string     | true       | Full name                   |
| role       | string     | false      | User role (default: editor) |

Response:

| Param Name | Param Type | Description              |
| ---------- | ---------- | ------------------------ |
| success    | boolean    | Registration status      |
| token      | string     | JWT authentication token |
| user       | object     | User profile data        |

```
POST /api/auth/login
```

Request:

| Param Name | Param Type | isRequired | Description   |
| ---------- | ---------- | ---------- | ------------- |
| email      | string     | true       | User email    |
| password   | string     | true       | User password |

Response:

| Param Name | Param Type | Description  |
| ---------- | ---------- | ------------ |
| success    | boolean    | Login status |
| token      | string     | JWT token    |
| user       | object     | User data    |

**Content Management APIs**

```
GET /api/content/posts
POST /api/content/posts
PUT /api/content/posts/:id
DELETE /api/content/posts/:id
```

**E-commerce APIs**

```
GET /api/ecommerce/products
POST /api/ecommerce/products
PUT /api/ecommerce/products/:id
POST /api/ecommerce/orders
GET /api/ecommerce/orders/:userId
```

**Page Builder APIs**

```
GET /api/pages
POST /api/pages
PUT /api/pages/:id
GET /api/pages/:id/components
```

### 4.2 GraphQL Schema

```graphql
type User {
  id: ID!
  email: String!
  name: String!
  role: UserRole!
  createdAt: DateTime!
}

type Post {
  id: ID!
  title: String!
  content: String!
  author: User!
  status: PostStatus!
  createdAt: DateTime!
}

type Product {
  id: ID!
  name: String!
  description: String!
  price: Float!
  inventory: Int!
  images: [String!]!
}

type Query {
  posts: [Post!]!
  products: [Product!]!
  users: [User!]!
}

type Mutation {
  createPost(input: CreatePostInput!): Post!
  createProduct(input: CreateProductInput!): Product!
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client Request] --> B[Express Router]
    B --> C[Authentication Middleware]
    C --> D[Route Controllers]
    D --> E[Service Layer]
    E --> F[Data Access Layer]
    F --> G[(MongoDB)]
    
    D --> H[Validation Layer]
    E --> I[Business Logic]
    E --> J[External API Integration]
    
    subgraph "Middleware Stack"
        C
        K[CORS]
        L[Rate Limiting]
        M[Error Handling]
    end
    
    subgraph "Service Layer"
        E
        N[User Service]
        O[Content Service]
        P[E-commerce Service]
        Q[Page Builder Service]
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USER ||--o{ POST : creates
    USER ||--o{ ORDER : places
    USER ||--o{ PAGE : builds
    POST ||--o{ COMMENT : has
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--|{ ORDER_ITEM : includes
    PAGE ||--o{ COMPONENT : contains
    CATEGORY ||--o{ POST : categorizes
    CATEGORY ||--o{ PRODUCT : categorizes
    
    USER {
        string id PK
        string email UK
        string password_hash
        string name
        enum role
        datetime created_at
        datetime updated_at
    }
    
    POST {
        string id PK
        string title
        text content
        string author_id FK
        enum status
        string category_id FK
        json seo_data
        datetime created_at
        datetime updated_at
    }
    
    PRODUCT {
        string id PK
        string name
        text description
        decimal price
        integer inventory
        array images
        string category_id FK
        json attributes
        datetime created_at
    }
    
    ORDER {
        string id PK
        string user_id FK
        decimal total_amount
        enum status
        json shipping_address
        datetime created_at
    }
    
    ORDER_ITEM {
        string id PK
        string order_id FK
        string product_id FK
        integer quantity
        decimal unit_price
    }
    
    PAGE {
        string id PK
        string title
        string slug UK
        json components
        string created_by FK
        boolean published
        datetime created_at
    }
    
    COMPONENT {
        string id PK
        string page_id FK
        string type
        json properties
        json styles
        integer order_index
    }
```

### 6.2 Data Definition Language

**Users Collection**

```javascript
// MongoDB Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  name: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin', 'content_manager', 'editor', 'viewer'], 
    default: 'editor' 
  },
  profile: {
    avatar: String,
    bio: String,
    social_links: [String]
  },
  settings: {
    notifications: { type: Boolean, default: true },
    theme: { type: String, default: 'light' }
  }
}, { timestamps: true });

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
```

**Posts Collection**

```javascript
const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  excerpt: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['draft', 'published', 'archived'], 
    default: 'draft' 
  },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  tags: [String],
  featured_image: String,
  seo: {
    meta_title: String,
    meta_description: String,
    keywords: [String]
  },
  view_count: { type: Number, default: 0 }
}, { timestamps: true });

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ author: 1 });
postSchema.index({ slug: 1 });
```

**Products Collection**

```javascript
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  compare_price: Number,
  inventory: { type: Number, required: true, min: 0 },
  sku: { type: String, unique: true },
  images: [String],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  attributes: {
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    color: String,
    size: String
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'out_of_stock'], 
    default: 'active' 
  }
}, { timestamps: true });

productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
```

**Pages Collection**

```javascript
const pageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  components: [{
    id: String,
    type: String,
    properties: mongoose.Schema.Types.Mixed,
    styles: mongoose.Schema.Types.Mixed,
    children: [mongoose.Schema.Types.Mixed]
  }],
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  published: { type: Boolean, default: false },
  seo: {
    meta_title: String,
    meta_description: String,
    og_image: String
  }
}, { timestamps: true });

pageSchema.index({ slug: 1 });
pageSchema.index({ published: 1, createdAt: -1 });
```

**Initial Data**

```javascript
// Default admin user
db.users.insertOne({
  email: "admin@opencms.com",
  password_hash: "$2b$10$...", // bcrypt hash
  name: "System Administrator",
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date()
});

// Default categories
db.categories.insertMany([
  { name: "Blog", slug: "blog", type: "post" },
  { name: "Electronics", slug: "electronics", type: "product" },
  { name: "Clothing", slug: "clothing", type: "product" }
]);

// Sample page templates
db.pages.insertOne({
  title: "Homepage",
  slug: "home",
  components: [
    {
      id: "hero-1",
      type: "hero",
      properties: { title: "Welcome to OpenCMS", subtitle: "Build amazing websites" },
      styles: { backgroundColor: "#1976D2", color: "white" }
    }
  ],
  published: true,
  createdAt: new Date()
});
```

