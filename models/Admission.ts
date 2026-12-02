import { Schema, model, models, Document } from "mongoose";

export interface IAdmission extends Document {
  // =========================
  // PERSONAL INFORMATION
  // =========================
  studentId?: string;

  studentNameEn: string;
  studentNameBn: string;
  email: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  birthRegNo?: string;

  // =========================
  // GUARDIAN INFORMATION
  // =========================
  fatherName: string;
  motherName: string;
  guardianPhone: string;

  // =========================
  // EDUCATIONAL INFORMATION
  // =========================
  admissionClass: string;
  department: string;
  previousSchool?: string;

  // =========================
  // ADDRESS
  // =========================
  presentAddress: string;
  permanentAddress: string;

  // =========================
  // DOCUMENTS
  // =========================
  studentPhoto?: string;

  // =========================
  // SYSTEM INFORMATION
  // =========================
  admissionId?: string;

  admissionDate: Date;

  status: "pending" | "approved" | "rejected";

  paymentStatus: "unpaid" | "paid" | "partial";

  adminNote?: string;

  createdAt: Date;
  updatedAt: Date;
}

const AdmissionSchema = new Schema<IAdmission>(
  {
    // =========================
    // STUDENT ID
    // =========================
    studentId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      index: true,
    },

    // =========================
    // PERSONAL INFORMATION
    // =========================
    studentNameEn: {
      type: String,
      required: true,
      trim: true,
    },

    studentNameBn: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    dob: {
      type: String,
      required: true,
    },

    gender: {
      type: String,
      required: true,
    },

    bloodGroup: {
      type: String,
      trim: true,
    },

    birthRegNo: {
      type: String,
      trim: true,
    },

    // =========================
    // GUARDIAN INFORMATION
    // =========================
    fatherName: {
      type: String,
      required: true,
      trim: true,
    },

    motherName: {
      type: String,
      required: true,
      trim: true,
    },

    guardianPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================
    // EDUCATIONAL INFORMATION
    // =========================
    admissionClass: {
      type: String,
      required: true,
      trim: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    previousSchool: {
      type: String,
      trim: true,
    },

    // =========================
    // ADDRESS
    // =========================
    presentAddress: {
      type: String,
      required: true,
      trim: true,
    },

    permanentAddress: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================
    // STUDENT PHOTO
    // =========================
    studentPhoto: {
      type: String,
    },

    // =========================
    // ADMISSION ID
    // =========================
    admissionId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    // =========================
    // ADMISSION DATE
    // =========================
    admissionDate: {
      type: Date,
      default: Date.now,
    },

    // =========================
    // ADMISSION STATUS
    // =========================
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // =========================
    // PAYMENT STATUS
    // =========================
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "partial"],
      default: "unpaid",
    },

    // =========================
    // ADMIN NOTE
    // =========================
    adminNote: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Admission =
  models.Admission ||
  model<IAdmission>("Admission", AdmissionSchema);

export default Admission;