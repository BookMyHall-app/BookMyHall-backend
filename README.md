# BookMyHall Backend

A production-ready NestJS backend for a wedding hall booking platform.

## Features

- **Authentication**: Signup, Login, JWT-based authentication.
- **RBAC**: Role-based access control (User, Owner, Admin).
- **Hall Management**: Create, Update, Delete, and List halls with filters (city, price, capacity).
- **Booking System**: Create bookings, check availability, and manage status.
- **Review System**: Add reviews for booked users.
- **Owner Verification**: Document upload and admin approval process.
- **Admin Panel**: Manage users, halls, bookings, and verifications.
- **Image Uploads**: Integrated with Cloudinary via Multer.

## Tech Stack

- **Framework**: NestJS
- **Database**: MySQL
- **ORM**: Prisma
- **Auth**: Passport-JWT
- **Storage**: Cloudinary
- **Documentation**: Swagger/OpenAPI

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd book-my-hall-backend
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Create a `.env` file in the root directory and add the following:
    ```env
    DATABASE_URL="mysql://root:password@localhost:3306/bookmyhall"
    JWT_SECRET="your_very_secret_key_here"
    CLOUDINARY_CLOUD_NAME="your_cloud_name"
    CLOUDINARY_API_KEY="your_api_key"
    CLOUDINARY_API_SECRET="your_api_secret"
    PORT=3000
    ```

4.  **Database Migration**:
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Run the application**:
    ```bash
    # development
    npm run start:dev

    # production
    npm run start:prod
    ```

6.  **API Documentation**:
    Once the application is running, access Swagger UI at:
    `http://localhost:3000/api/docs`

## API Endpoints

### Auth
- `POST /auth/signup`: Create a new account
- `POST /auth/login`: Login and get JWT token

### Users
- `GET /users/me`: Get current user profile

### Halls
- `GET /halls`: List approved halls (filters: city, minPrice, maxPrice, minCapacity)
- `POST /halls`: Create a new hall (Owners only, requires verification)
- `GET /halls/:id`: Get hall details and reviews
- `PATCH /halls/:id`: Update hall (Owner/Admin only)
- `DELETE /halls/:id`: Delete hall (Owner/Admin only)

### Bookings
- `POST /bookings`: Create a booking
- `GET /bookings/my-bookings`: Get user's bookings
- `GET /bookings/owner-bookings`: Get bookings for owner's halls
- `PATCH /bookings/:id/cancel`: Cancel a booking
- `PATCH /bookings/:id/confirm`: Confirm a booking (Owner only)

### Reviews
- `POST /reviews`: Add a review (Booked users only)
- `GET /reviews/hall/:hallId`: Get reviews for a hall

### Verification
- `POST /verification/upload`: Upload ID proof (Owners only)
- `GET /verification/status`: Check verification status

### Admin
- `GET /admin/users`: List all users
- `GET /admin/halls`: List all halls
- `PATCH /admin/halls/:id/status`: Approve/Reject hall
- `GET /admin/verifications`: List verification requests
- `PATCH /admin/verifications/:id/status`: Approve/Reject owner verification
- `GET /admin/bookings`: List all bookings
