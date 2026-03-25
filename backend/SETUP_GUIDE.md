# Hospital Management System - Backend Setup Guide

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js           # MongoDB connection with retry logic
├── models/
│   ├── User.js              # User schema (admin, doctor, patient)
│   ├── Patient.js           # Patient profile and medical history
│   ├── Doctor.js            # Doctor profile and specialization
│   ├── Appointment.js       # Appointment scheduling
│   └── MedicalRecord.js     # Medical records and visit history
├── controllers/
│   ├── authController.js         # Authentication & authorization
│   ├── patientController.js      # Patient CRUD operations
│   ├── doctorController.js       # Doctor CRUD operations
│   ├── appointmentController.js  # Appointment management
│   └── medicalRecordController.js # Medical record management
├── routes/
│   ├── authRoutes.js         # Auth endpoints
│   ├── patientRoutes.js      # Patient endpoints
│   ├── doctorRoutes.js       # Doctor endpoints
│   ├── appointmentRoutes.js  # Appointment endpoints
│   └── medicalRecordRoutes.js # Medical record endpoints
├── middleware/
│   ├── auth.js              # JWT authentication
│   ├── authorize.js         # Role-based access control
│   └── errorHandler.js      # Global error handling
├── utils/
│   ├── logger.js            # Logging system
│   ├── validators.js        # Request validation
│   └── apiResponse.js       # Consistent API responses
├── server.js                 # Main application file
├── package.json              # Dependencies
├── ecosystem.config.js        # PM2 configuration
├── .env                       # Environment variables
├── .env.example               # Example environment file
├── .gitignore                 # Git ignore rules
└── README.md                  # Documentation
```

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/hospital
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

### Step 3: Setup MongoDB

**Option A: Local MongoDB**
```bash
# macOS
brew services start mongodb-community

# Windows (if installed)
net start MongoDB

# Linux
sudo systemctl start mongod
```

**Option B: Cloud MongoDB (Recommended)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string
5. Update MONGODB_URI in .env

### Step 4: Start Server

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

**Using PM2** (recommended for production):
```bash
npm run pm2:start

# Monitor
npm run pm2:monit

# View logs
npm run pm2:logs

# Stop
npm run pm2:stop

# Restart
npm run pm2:restart
```

### Step 5: Test API

```bash
# Health check
curl http://localhost:5000/health

# API info
curl http://localhost:5000/api

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "1234567890"
  }'
```

## 🔐 Architecture Highlights

### Error Handling & Crash Prevention
```javascript
// 1. Global uncaught exception handler
process.on('uncaughtException', (error) => {
  logger.error('UNCAUGHT EXCEPTION!', error);
  process.exit(1);
});

// 2. Global unhandled rejection handler
process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION!', reason);
  process.exit(1);
});

// 3. Try-catch in all async functions with asyncHandler
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 4. Database connection retry logic
const connect = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
  } catch (error) {
    if (attempts < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      return connect(); // Retry
    }
  }
};

// 5. Graceful shutdown
process.on('SIGTERM', gracefulShutdown);
```

### Security Features
```javascript
// 1. Helmet.js for headers
app.use(helmet());

// 2. CORS enabled
app.use(cors());

// 3. JWT validation
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);
};

// 4. Role-based access control
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError('Access denied', 403);
    }
  };
};

// 5. Password hashing
userSchema.pre('save', async function(next) {
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```

### Logging System
```javascript
// Automatic daily log rotation
// Logs are stored in /logs directory
// Format: [timestamp] [LEVEL] message

logger.error('Error message', data);
logger.warn('Warning message', data);
logger.info('Info message', data);
logger.debug('Debug message', data); // Dev only
```

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "statusCode": 200,
  "data": { /* data */ },
  "message": "Request successful"
}
```

### Error Response
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## 🧪 Database Test

Create test user:
```javascript
// POST /api/auth/register
{
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com",
  "password": "test123",
  "phone": "1234567890"
}
```

Response includes JWT token for authenticated requests.

## 🚨 Common Issues & Solutions

### Issue: "EADDRINUSE: address already in use :::5000"
**Solution**: Port 5000 is in use
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Issue: "MongooseError: Cannot connect to MongoDB"
**Solution**: 
- Ensure MongoDB is running
- Check connection string in MONGODB_URI
- Verify network access (if using Atlas)

### Issue: "JWT token expired"
**Solution**: User needs to login again. Token expires based on JWT_EXPIRE setting.

### Issue: "Cast to ObjectId failed"
**Solution**: Invalid MongoDB ID format. Verify the ID is a valid ObjectId.

## 📈 Monitoring & Scaling

### Using PM2
```bash
# Start with clustering (use all CPU cores)
pm2 start ecosystem.config.js

# Monitor CPU and memory
pm2 monit

# Set max memory for auto-restart
max_memory_restart: '1G'

# Auto-restart on file changes
watch: ['server.js', 'routes', 'controllers']
```

### Log Analysis
```bash
# View all logs
npm run pm2:logs

# Or check files
tail -f logs/app-YYYY-MM-DD.log
```

## 🔄 Deployment Checklist

- [ ] Create `.env` file with all required variables
- [ ] Update `JWT_SECRET` to a strong, random string
- [ ] Set `NODE_ENV=production`
- [ ] Configure MongoDB URI (use MongoDB Atlas for cloud)
- [ ] Test all endpoints with Postman/curl
- [ ] Set up PM2 for auto-restart
- [ ] Configure logs directory
- [ ] Enable CORS for frontend domain
- [ ] Set up SSL/TLS certificate
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerts
- [ ] Create backup strategy for database

## 📞 Support & Resources

- MongoDB: https://docs.mongodb.com
- Express: https://expressjs.com
- Mongoose: https://mongoosejs.com
- JWT: https://jwt.io
- PM2: https://pm2.keymetrics.io

---

**Happy coding! 🎉**
