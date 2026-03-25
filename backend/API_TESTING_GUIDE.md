# Hospital Management API - Testing Guide

Complete guide to test all API endpoints using curl commands.

## Prerequisites
- Running backend server: `npm run dev`
- MongoDB running locally or MongoDB Atlas connected
- Postman (optional, for better UI)

## 🔐 Authentication Flow

### 1. Register a New User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "1234567890",
    "role": "patient"
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "user": {
      "id": "60d5ec49c1234567890abc",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "role": "patient"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

**Save this token for authenticated requests!**

### 2. Login User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get Current User Profile

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Update User Profile

```bash
curl -X PUT http://localhost:5000/api/auth/update-profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "phone": "9876543210"
  }'
```

### 5. Change Password

```bash
curl -X PUT http://localhost:5000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "oldPassword": "password123",
    "newPassword": "newpassword123"
  }'
```

---

## 👨‍⚕️ Doctor Management

### Create a doctor user first
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Dr.",
    "lastName": "Smith",
    "email": "doctor@example.com",
    "password": "password123",
    "phone": "5555555555",
    "role": "doctor"
  }'
```

### 1. Create Doctor Profile (Admin only)

```bash
curl -X POST http://localhost:5000/api/doctors \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "DOCTOR_USER_ID",
    "specialization": "cardiology",
    "licenseNumber": "MD123456",
    "yearsOfExperience": 10,
    "qualifications": ["MD", "Board Certified"],
    "availability": [
      {
        "day": "monday",
        "startTime": "09:00",
        "endTime": "17:00"
      },
      {
        "day": "tuesday",
        "startTime": "09:00",
        "endTime": "17:00"
      },
      {
        "day": "wednesday",
        "startTime": "09:00",
        "endTime": "17:00"
      }
    ],
    "consultationFee": 100,
    "bio": "Experienced cardiologist with 10 years of practice"
  }'
```

### 2. Get All Doctors

```bash
curl -X GET "http://localhost:5000/api/doctors?specialization=cardiology&page=1&limit=10"
```

### 3. Get Doctor by ID

```bash
curl -X GET http://localhost:5000/api/doctors/DOCTOR_ID
```

### 4. Get Doctor Availability

```bash
curl -X GET http://localhost:5000/api/doctors/DOCTOR_ID/availability
```

### 5. Add Review to Doctor

```bash
curl -X POST http://localhost:5000/api/doctors/DOCTOR_ID/reviews \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PATIENT_ID",
    "rating": 5,
    "comment": "Excellent doctor, very professional and caring"
  }'
```

### 6. Get Doctor Reviews and Ratings

```bash
curl -X GET http://localhost:5000/api/doctors/DOCTOR_ID/reviews
```

### 7. Update Doctor Profile

```bash
curl -X PUT http://localhost:5000/api/doctors/DOCTOR_ID \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consultationFee": 120,
    "bio": "Updated bio with more experience"
  }'
```

### 8. Delete Doctor (Admin only)

```bash
curl -X DELETE http://localhost:5000/api/doctors/DOCTOR_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 🏥 Patient Management

### Create a patient user first
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "patient@example.com",
    "password": "password123",
    "phone": "4444444444",
    "role": "patient"
  }'
```

### 1. Create Patient Profile

```bash
curl -X POST http://localhost:5000/api/patients \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "PATIENT_USER_ID",
    "age": 30,
    "gender": "female",
    "bloodType": "O+",
    "allergies": ["Penicillin", "Sulfa"],
    "medicalHistory": [
      {
        "condition": "Hypertension",
        "dateOfDiagnosis": "2020-01-15",
        "treatment": "Medication",
        "status": "active"
      }
    ],
    "emergencyContact": {
      "name": "Bob Johnson",
      "phone": "4444444445",
      "relationship": "Brother"
    },
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "insuranceInfo": {
      "provider": "Blue Cross",
      "policyNumber": "BC123456",
      "groupNumber": "GRP789"
    }
  }'
```

### 2. Get All Patients

```bash
curl -X GET "http://localhost:5000/api/patients?page=1&limit=10&search=alice" \
  -H "Authorization: Bearer TOKEN"
```

### 3. Get Patient by ID

```bash
curl -X GET http://localhost:5000/api/patients/PATIENT_ID \
  -H "Authorization: Bearer TOKEN"
```

### 4. Update Patient

```bash
curl -X PUT http://localhost:5000/api/patients/PATIENT_ID \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 31,
    "medications": [
      {
        "name": "Lisinopril",
        "dosage": "10mg",
        "frequency": "Once daily",
        "startDate": "2023-01-01"
      }
    ]
  }'
```

### 5. Get Patient Medical History

```bash
curl -X GET http://localhost:5000/api/patients/PATIENT_ID/medical-history \
  -H "Authorization: Bearer TOKEN"
```

### 6. Delete Patient (Admin only)

```bash
curl -X DELETE http://localhost:5000/api/patients/PATIENT_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 📅 Appointment Management

### 1. Create Appointment

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PATIENT_ID",
    "doctorId": "DOCTOR_ID",
    "appointmentDate": "2024-12-25T10:00:00Z",
    "timeSlot": "10:00",
    "appointmentType": "consultation",
    "reason": "Regular checkup and blood pressure monitoring"
  }'
```

**Note:** `appointmentDate` must be in future and in ISO 8601 format

### 2. Get All Appointments

```bash
curl -X GET "http://localhost:5000/api/appointments?status=scheduled&page=1&limit=10" \
  -H "Authorization: Bearer TOKEN"
```

### 3. Get Appointment by ID

```bash
curl -X GET http://localhost:5000/api/appointments/APPOINTMENT_ID \
  -H "Authorization: Bearer TOKEN"
```

### 4. Update Appointment

```bash
curl -X PUT http://localhost:5000/api/appointments/APPOINTMENT_ID \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "timeSlot": "14:00",
    "reason": "Updated reason for visit"
  }'
```

### 5. Cancel Appointment

```bash
curl -X PUT http://localhost:5000/api/appointments/APPOINTMENT_ID/cancel \
  -H "Authorization: Bearer PATIENT_TOKEN"
```

### 6. Confirm Appointment (Doctor only)

```bash
curl -X PUT http://localhost:5000/api/appointments/APPOINTMENT_ID/confirm \
  -H "Authorization: Bearer DOCTOR_TOKEN"
```

### 7. Complete Appointment (Doctor only)

```bash
curl -X PUT http://localhost:5000/api/appointments/APPOINTMENT_ID/complete \
  -H "Authorization: Bearer DOCTOR_TOKEN"
```

### 8. Delete Appointment (Admin only)

```bash
curl -X DELETE http://localhost:5000/api/appointments/APPOINTMENT_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 📋 Medical Records Management

### 1. Create Medical Record (Doctor only)

```bash
curl -X POST http://localhost:5000/api/medical-records \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PATIENT_ID",
    "doctorId": "DOCTOR_ID",
    "appointmentId": "APPOINTMENT_ID",
    "vitals": {
      "bloodPressure": "120/80",
      "temperature": 98.6,
      "heartRate": 72,
      "respiratoryRate": 16,
      "weight": 70,
      "height": 180
    },
    "symptoms": ["fever", "cough", "fatigue"],
    "diagnosis": {
      "primary": "Common Cold",
      "secondary": ["Mild Throat Irritation"]
    },
    "treatmentPlan": "Rest for 3 days, drink plenty of fluids, take over-the-counter pain relievers",
    "medications": [
      {
        "name": "Acetaminophen",
        "dosage": "500mg",
        "frequency": "Every 6 hours as needed",
        "duration": "3 days"
      }
    ],
    "labResults": [
      {
        "testName": "Complete Blood Count",
        "result": "Normal",
        "referenceRange": "WBC: 4.5-11.0",
        "notes": "No abnormalities detected"
      }
    ],
    "followUpDate": "2024-12-28",
    "notes": "Patient to follow up if symptoms persist"
  }'
```

### 2. Get All Medical Records

```bash
curl -X GET "http://localhost:5000/api/medical-records?page=1&limit=10" \
  -H "Authorization: Bearer TOKEN"
```

### 3. Get Medical Record by ID

```bash
curl -X GET http://localhost:5000/api/medical-records/RECORD_ID \
  -H "Authorization: Bearer TOKEN"
```

### 4. Get Patient Medical Records

```bash
curl -X GET "http://localhost:5000/api/medical-records/patient/PATIENT_ID?page=1&limit=10" \
  -H "Authorization: Bearer TOKEN"
```

### 5. Update Medical Record (Doctor only)

```bash
curl -X PUT http://localhost:5000/api/medical-records/RECORD_ID \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "treatmentPlan": "Updated treatment plan",
    "medications": [
      {
        "name": "Ibuprofen",
        "dosage": "400mg",
        "frequency": "Every 8 hours",
        "duration": "5 days"
      }
    ]
  }'
```

### 6. Delete Medical Record (Admin only)

```bash
curl -X DELETE http://localhost:5000/api/medical-records/RECORD_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 🔍 System Endpoints

### 1. Health Check

```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-12-20T10:30:00.000Z"
}
```

### 2. API Information

```bash
curl http://localhost:5000/api
```

**Response:**
```json
{
  "success": true,
  "message": "Hospital Management API v1.0",
  "endpoints": {
    "auth": "/api/auth",
    "patients": "/api/patients",
    "doctors": "/api/doctors",
    "appointments": "/api/appointments",
    "medicalRecords": "/api/medical-records"
  }
}
```

---

## 🧪 Complete Workflow Test

Follow this complete workflow to test all functionality:

### Step 1: Register Users
1. Register Admin
2. Register Doctor
3. Register Patient

### Step 2: Create Profiles
1. Create Doctor Profile
2. Create Patient Profile

### Step 3: Book Appointment
1. Patient creates appointment with doctor
2. Doctor confirms appointment

### Step 4: Create Medical Record
1. Doctor creates medical record after appointment
2. Patient views their medical records

### Step 5: Add Review
1. Patient leaves review for doctor
2. View doctor's reviews and ratings

---

## 💡 Tips

- Always save the JWT token from login/register responses
- Use token in `Authorization: Bearer <token>` header for authenticated requests
- Check HTTP status codes for debugging:
  - 200/201 = Success
  - 400 = Bad request (check your data)
  - 401 = Unauthorized (check token)
  - 403 = Forbidden (insufficient permissions)
  - 404 = Not found (check ID)
  - 500 = Server error (check logs)

---

## 🐛 Debugging

Enable detailed logging:
```bash
# Terminal 1: Run server in debug mode
NODE_ENV=development npm run dev

# Terminal 2: Watch logs
tail -f logs/app-*.log
```

---

**Happy Testing! 🚀**
