# 🩸 BloodNest – Every Drop Builds Hope

## 📌 Project Name
**BloodNest**

## 🌐 Live Website
https://blood-nest-client-nafisa-ali.vercel.app

## 📖 Project Purpose

BloodNest is an online blood donation platform designed to connect blood donors with people who urgently need blood. The platform makes it easier to find suitable donors based on blood group and location.

Our goal is to create a community where donors, volunteers, and administrators work together to save lives through blood donation.

## ✨ Key Features

### 👤 Authentication & User Management
- User registration and login.
- Secure authentication using Better Auth.
- Role based access control (Donor, Volunteer, Admin).
- User profile management.
- Blocked user restrictions.

### 🩸 Blood Donation
- Create blood donation requests.
- View available blood donation requests.
- Search donors by blood group.
- Filter donors by district and upazila.
- View donation request details.
- Update and manage donation requests.
- Track donation status (Pending, In Progress, Done, Canceled).

### 📊 Dashboard
- Separate dashboard functionality for different user roles.
- Donor dashboard.
- Volunteer dashboard.
- Admin dashboard.
- Manage donation requests and user activities.

### 💰 Funding
- Funding management system.
- View funding information.
- Payment gateway integration (planned/in progress).

### 🔐 Security
- JWT based authentication and authorization.
- Role based route protection.
- Backend API protection.
- MongoDB database integration.

### 🎨 Animations & UI Effects
- Smooth entrance animations using Framer Motion.
- Reusable animation variants for consistent UI effects.
- Scroll triggered animations using `whileInView` and viewport settings.
- Smooth fade in and slide up effects.
- Animated Hero, Statistics, Featured, CTA, and Footer sections.
- Subtle hover and transition effects using Tailwind CSS.
- Accessibility support with `prefers-reduced-motion`.
- Fully responsive animations for mobile, tablet, and desktop.

## 🛠️ Technologies Used

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Better Auth Client

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Better Auth
- JSON Web Token (JWT)
- JOSE
- CORS
- dotenv

## 📦 NPM Packages Used

### Frontend Packages

| Package | Purpose |
|---|---|
| next | React framework |
| react | UI development |
| react-dom | React DOM rendering |
| typescript | Type safety |
| tailwindcss | Styling |
| better-auth | Authentication |
| lucide-react | Icons |
|framer-motion |Smooth animations, scroll effects, and interactive UI transitions|

### Backend Packages

| Package | Purpose |
|---|---|
| express | Backend API development |
| mongoose | MongoDB object modeling |
| mongodb | MongoDB native driver |
| better-auth | Authentication |
| @better-auth/mongo-adapter | MongoDB adapter for Better Auth |
| better-auth/plugins | JWT authentication plugin |
| jsonwebtoken | JWT handling |
| jose | JWT verification |
| cors | Cross-origin resource sharing |
| dotenv | Environment variables |
| nodemon | Development server auto-restart |

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nafisaalicodes/BloodNest-Client.git
```

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

Create a `.env.local` file inside the client folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
```

### 3. Backend Setup

```bash
cd server
npm install
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Create a `.env` file inside the server folder:

```env
MONGODB_URI=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000
ADMIN_API_KEY=your_admin_api_key
```

**Note:** Never upload `.env` or `.env.local` files containing secret credentials to GitHub.

## 👥 User Roles

| Role | Permissions |
|---|---|
| Donor | Search donors, create and manage own donation requests, update profile |
| Volunteer | Manage donation requests and update donation status |
| Admin | Manage users, donation requests, roles, and platform activities |

## 🎯 Project Goal

BloodNest aims to make blood donation faster, easier, and more accessible by connecting donors and recipients through a simple and user friendly platform.

**Every Drop Builds Hope. ❤️**