# Hospital Management System API

A production-ready RESTful API for hospital management built with Express.js and MongoDB. Features comprehensive crash prevention, automatic recovery, authentication, and role-based access control.

## 📋 Features

### Core Functionality
- ✅ Patient Management (CRUD operations with medical history)
- ✅ Doctor Management (Specialization, availability, ratings)
- ✅ Appointment Scheduling (Booking, confirmation, cancellation)
- ✅ Medical Records Management (Visit history, prescriptions, lab results)
- ✅ User Authentication (JWT-based with role management)
- ✅ Role-Based Access Control (Admin, Doctor, Patient)

### Reliability & Crash Prevention
- ✅ Global Error Handlers (uncaughtException, unhandledRejection)
- ✅ Try-catch blocks in all async functions
- ✅ MongoDB Connection Retry Logic (configurable attempts)
- ✅ Request Timeout Handling (30 seconds)
- ✅ Graceful Shutdown (clean database closure)
- ✅ PM2 Auto-Restart on Crashes
- ✅ Comprehensive Logging System

### Security
- ✅ Helmet.js for HTTP headers protection
- ✅ CORS configuration
- ✅ Password hashing with bcryptjs
- ✅ JWT token validation
- ✅ Input validation with express-validator
- ✅ Authorization middleware
- ✅ Environment variable protection

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud - MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
cp .env.example .env
```

4. **Configure environment variables**
Edit `.env` with your settings:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/hospital
MONGODB_RETRY_ATTEMPTS=5
MONGODB_RETRY_DELAY=5000
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
```

5. **Start MongoDB**
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your connection string
```

6. **Start the server**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Using PM2
npm run pm2:start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

### Health Check
```bash
GET /health
```

### Authentication Endpoints

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "patient"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```bash
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```bash
PUT /api/auth/update-profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Doe",
  "phone": "9876543210"
}
```

#### Change Password
```bash
PUT /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "oldPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

### Patient Endpoints

#### Get All Patients
```bash
GET /api/patients?page=1&limit=10&search=john
Authorization: Bearer <token>
```

#### Create Patient
```bash
POST /api/patients
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "60d5ec49c1234567890abc",
  "age": 30,
  "gender": "male",
  "bloodType": "O+",
  "allergies": ["Penicillin"],
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "9876543210",
    "relationship": "Spouse"
  }
}
```

#### Get Patient by ID
```bash
GET /api/patients/:id
Authorization: Bearer <token>
```

#### Update Patient
```bash
PUT /api/patients/:id
Authorization: Bearer <token>
Content-Type: application/json
```

#### Get Patient Medical History
```bash
GET /api/patients/:id/medical-history
Authorization: Bearer <token>
```

### Doctor Endpoints

#### Get All Doctors
```bash
GET /api/doctors?specialization=cardiology&page=1&limit=10
```

#### Create Doctor
```bash
POST /api/doctors
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "userId": "60d5ec49c1234567890abc",
  "specialization": "cardiology",
  "licenseNumber": "MD123456",
  "yearsOfExperience": 10,
  "qualifications": ["MD", "Board Certified"],
  "consultationFee": 100,
  "availability": [
    {
      "day": "monday",
      "startTime": "09:00",
      "endTime": "17:00"
    }
  ]
}
```

#### Get Doctor by ID
```bash
GET /api/doctors/:id
```

#### Add Review to Doctor
```bash
POST /api/doctors/:id/reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "60d5ec49c1234567890abc",
  "rating": 5,
  "comment": "Excellent doctor, very professional"
}
```

### Appointment Endpoints

#### Create Appointment
```bash
POST /api/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "60d5ec49c1234567890abc",
  "doctorId": "60d5ec49c1234567890def",
  "appointmentDate": "2024-12-25T10:00:00Z",
  "timeSlot": "10:00",
  "appointmentType": "consultation",
  "reason": "Regular checkup"
}
```

#### Get All Appointments
```bash
GET /api/appointments?status=scheduled&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Appointment by ID
```bash
GET /api/appointments/:id
Authorization: Bearer <token>
```

#### Update Appointment
```bash
PUT /api/appointments/:id
Authorization: Bearer <token>
```

#### Cancel Appointment
```bash
PUT /api/appointments/:id/cancel
Authorization: Bearer <token>
```

#### Confirm Appointment
```bash
PUT /api/appointments/:id/confirm
Authorization: Bearer <doctor_token>
```

#### Complete Appointment
```bash
PUT /api/appointments/:id/complete
Authorization: Bearer <doctor_token>
```

### Medical Records Endpoints

#### Create Medical Record
```bash
POST /api/medical-records
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "patientId": "60d5ec49c1234567890abc",
  "doctorId": "60d5ec49c1234567890def",
  "vitals": {
    "bloodPressure": "120/80",
    "temperature": 98.6,
    "heartRate": 72
  },
  "symptoms": ["fever", "cough"],
  "diagnosis": {
    "primary": "Common Cold"
  },
  "treatmentPlan": "Rest and fluids"
}
```

#### Get All Medical Records
```bash
GET /api/medical-records?page=1&limit=10
Authorization: Bearer <token>
```

#### Get Medical Record by ID
```bash
GET /api/medical-records/:id
Authorization: Bearer <token>
```

#### Get Patient Medical Records
```bash
GET /api/medical-records/patient/:patientId
Authorization: Bearer <token>
```

## 🔐 Roles & Permissions

### Admin
- Manage all users, doctors, patients
- Create/update/delete any records
- Access all appointments and medical records
- System configuration

### Doctor
- View assigned appointments
- Create and update medical records
- View patient information
- Update own profile
- Receive and confirm appointments

### Patient
- Book appointments
- View own appointments and medical records
- Update own profile
- Leave reviews for doctors

## 🛠️ Production Deployment

### Using PM2

1. **Install PM2 globally**
```bash
npm install -g pm2
```

2. **Start with PM2**
```bash
npm run pm2:start
```

3. **Monitor applications**
```bash
npm run pm2:monit
```

4. **View logs**
```bash
npm run pm2:logs
```

5. **Auto-restart on reboot**
```bash
pm2 startup
pm2 save
```

## 📊 Database Schema

### User
- firstName, lastName, email, password (hashed)
- phone, role (admin/doctor/patient)
- avatar, isActive, timestamps

### Patient
- userId (reference to User)
- age, gender, bloodType, allergies
- medicalHistory, medications
- emergencyContact, address, insuranceInfo
- timestamps

### Doctor
- userId (reference to User)
- specialization, licenseNumber
- yearsOfExperience, qualifications
- availability, consultationFee
- ratings, reviews
- isActive, timestamps

### Appointment
- patientId, doctorId (references)
- appointmentDate, timeSlot
- status (scheduled/confirmed/completed/cancelled/no-show)
- appointmentType, reason
- prescriptions, medicalRecordId
- timestamps

### MedicalRecord
- patientId, doctorId, appointmentId (references)
- visitDate, vitals, symptoms
- diagnosis, treatmentPlan
- medications, procedures, labResults
- attachments, followUpDate
- timestamps

## 🔍 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

### Common Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request (Validation error)
- `401` - Unauthorized (Missing/invalid token)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `409` - Conflict (Duplicate record)
- `500` - Server Error

## 📝 Logging

Logs are stored in the `/logs` directory with automatic daily rotation.

### Log Levels
- ERROR: Critical errors and exceptions
- WARN: Warnings and unusual conditions
- INFO: General information and successful operations
- DEBUG: Detailed debug information (development only)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Express | ^4.18.2 | Web framework |
| Mongoose | ^7.0.0 | MongoDB ODM |
| dotenv | ^16.0.3 | Environment variables |
| bcryptjs | ^2.4.3 | Password hashing |
| jsonwebtoken | ^9.0.0 | JWT authentication |
| express-validator | ^7.0.0 | Input validation |
| cors | ^2.8.5 | CORS handling |
| helmet | ^7.0.0 | Security headers |
| morgan | ^1.10.0 | HTTP logging |
| pm2 | ^5.3.0 | Process management |
| nodemon | ^2.0.20 | Development auto-reload |

## 🐛 Troubleshooting

### "MongoDB connection failed"
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify network connectivity

### "Port already in use"
- Change PORT in .env
- Or kill the process: `lsof -i :5000` (Unix) / `netstat -ano | findstr :5000` (Windows)

### "JWT token expired"
- User needs to login again
- Token validity is set by JWT_EXPIRE in .env

### "Cannot find module"
- Run `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## 📞 Support

For issues and questions, please create an issue in the repository.

## 📄 License

MIT License - See LICENSE file for details

## 🎯 Future Enhancements

- [ ] Payment integration
- [ ] SMS/Email notifications
- [ ] Video consultation feature
- [ ] Mobile app
- [ ] Advanced analytics dashboard
- [ ] Prescription management
- [ ] Insurance claim processing
- [ ] Multi-language support

---

**Built with ❤️ for better healthcare management**
