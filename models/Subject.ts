import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubject extends Document {
  subjectName: string;
  subjectNameBn: string;
  admissionClass: string;
  department: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    subjectName: {
      type: String,
      required: true,
      trim: true,
    },
    subjectNameBn: {
      type: String,
      trim: true,
      default: "",
    },
    admissionClass: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

SubjectSchema.index({
  admissionClass: 1,
  department: 1,
  subjectName: 1,
});

const Subject: Model<ISubject> =
  mongoose.models.Subject ||
  mongoose.model<ISubject>("Subject", SubjectSchema);

export default Subject;