const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required'],
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    visitDate: {
      type: Date,
      required: [true, 'Visit date is required'],
      default: Date.now,
    },
    vitals: {
      bloodPressure: String,
      temperature: Number,
      heartRate: Number,
      respiratoryRate: Number,
      weight: Number,
      height: Number,
    },
    symptoms: [String],
    diagnosis: {
      primary: String,
      secondary: [String],
    },
    treatmentPlan: String,
    medications: [
      {
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
      },
    ],
    procedures: [
      {
        name: String,
        date: Date,
        notes: String,
      },
    ],
    labResults: [
      {
        testName: String,
        result: String,
        referenceRange: String,
        date: Date,
        notes: String,
      },
    ],
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    followUpDate: Date,
    notes: String,
    isConfidential: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
