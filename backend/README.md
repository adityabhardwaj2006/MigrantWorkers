# HealthLinK Backend API

A comprehensive backend API for the HealthLinK migrant health record management system, built with Node.js, Express, and MongoDB.

## Features

- **User Authentication & Authorization**: JWT-based authentication with role-based access control
- **Multi-language Support**: Supports 8 Indian languages (English, Hindi, Malayalam, Tamil, Kannada, Telugu, Bengali, Odia)
- **User Management**: Separate user types for workers (patients) and doctors
- **Health Records**: Comprehensive health record management with attachments
- **Appointment System**: Full appointment booking and management system
- **Consultation Management**: Detailed consultation records with prescriptions
- **File Upload**: Support for medical documents and images
- **Security**: Rate limiting, CORS, helmet security headers
- **Data Validation**: Comprehensive input validation and sanitization

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcryptjs
- **Validation**: express-validator
- **File Upload**: Multer
- **Logging**: Morgan

## Project Structure

```
backend/
├── controllers/          # Route controllers
├── middleware/          # Custom middleware
│   ├── auth.js         # Authentication middleware
│   └── validation.js   # Input validation middleware
├── models/             # MongoDB models
│   ├── User.js         # User model (workers & doctors)
│   ├── HealthRecord.js # Health record model
│   ├── Appointment.js  # Appointment model
│   └── Consultation.js # Consultation model
├── routes/             # API routes
│   ├── auth.js         # Authentication routes
│   ├── users.js        # User management routes
│   ├── doctors.js      # Doctor-specific routes
│   ├── appointments.js # Appointment routes
│   ├── healthRecords.js # Health record routes
│   └── consultations.js # Consultation routes
├── utils/              # Utility functions
├── uploads/            # File upload directory
├── server.js           # Main server file
├── package.json        # Dependencies and scripts
└── config.env.example  # Environment variables template
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp config.env.example .env
   ```
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb:///healthlink
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/forgotpassword` - Forgot password
- `PUT /api/auth/resetpassword/:token` - Reset password

### Users
- `GET /api/users` - Get all users (Doctor only)
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (soft delete)

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get single doctor
- `PUT /api/doctors/:id` - Update doctor profile
- `GET /api/doctors/:id/patients` - Get doctor's patients

### Appointments
- `GET /api/appointments` - Get user's appointments
- `GET /api/appointments/:id` - Get single appointment
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `PUT /api/appointments/:id/cancel` - Cancel appointment
- `PUT /api/appointments/:id/accept` - Accept appointment (Doctor)
- `PUT /api/appointments/:id/reject` - Reject appointment (Doctor)
- `PUT /api/appointments/:id/complete` - Complete appointment (Doctor)

### Health Records
- `GET /api/health-records` - Get user's health records
- `GET /api/health-records/patient/:patientId` - Get patient's records
- `GET /api/health-records/:id` - Get single health record
- `POST /api/health-records` - Create health record
- `PUT /api/health-records/:id` - Update health record
- `DELETE /api/health-records/:id` - Delete health record
- `POST /api/health-records/:id/share` - Share health record
- `DELETE /api/health-records/:id/share/:userId` - Remove sharing
- `GET /api/health-records/stats/:patientId` - Get health statistics

### Consultations
- `GET /api/consultations` - Get user's consultations
- `GET /api/consultations/patient/:patientId` - Get patient's consultations
- `GET /api/consultations/:id` - Get single consultation
- `POST /api/consultations` - Create consultation
- `PUT /api/consultations/:id` - Update consultation
- `PUT /api/consultations/:id/complete` - Complete consultation (Doctor)
- `PUT /api/consultations/:id/cancel` - Cancel consultation
- `POST /api/consultations/:id/prescription` - Add prescription
- `GET /api/consultations/:id/summary` - Get consultation summary

## Data Models

### User Model
- Basic information (name, email, phone, password)
- Personal details (DOB, gender, address)
- Emergency contact information
- User type (worker/doctor)
- Worker-specific fields (occupation, employer)
- Doctor-specific fields (license, specialization, experience)
- Language preference

### Health Record Model
- Record type and metadata
- Healthcare provider information
- Medical data (vital signs, lab results, diagnosis, medications)
- Attachments and follow-up information
- Privacy and sharing settings

### Appointment Model
- Patient and doctor references
- Appointment scheduling details
- Status management (scheduled, confirmed, completed, cancelled)
- Location and facility information
- Payment and reminder settings

### Consultation Model
- Patient and doctor references
- Consultation details (type, chief complaint, history)
- Physical examination findings
- Assessment and diagnosis
- Treatment plan and prescriptions
- Follow-up planning

## Authentication & Authorization

- **JWT Tokens**: Secure token-based authentication
- **Role-based Access**: Different permissions for workers and doctors
- **Password Security**: bcrypt hashing with salt rounds
- **Token Expiration**: Configurable token expiry
- **Protected Routes**: Middleware protection for sensitive endpoints

## Security Features

- **Rate Limiting**: Prevents API abuse
- **CORS Configuration**: Controlled cross-origin requests
- **Helmet**: Security headers
- **Input Validation**: Comprehensive request validation
- **Password Hashing**: Secure password storage
- **Token-based Auth**: Stateless authentication

## Error Handling

- **Global Error Handler**: Centralized error processing
- **Validation Errors**: Detailed validation feedback
- **HTTP Status Codes**: Appropriate status code responses
- **Error Logging**: Server-side error logging

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Environment Variables
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRE` - JWT expiration time
- `MAX_FILE_SIZE` - Maximum file upload size
- `UPLOAD_PATH` - File upload directory

## Deployment

1. **Set production environment variables**
2. **Install dependencies**: `npm install --production`
3. **Start server**: `npm start`
4. **Configure reverse proxy** (nginx/Apache)
5. **Set up SSL certificate**
6. **Configure MongoDB** for production

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit pull request

## License

MIT License - see LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.
