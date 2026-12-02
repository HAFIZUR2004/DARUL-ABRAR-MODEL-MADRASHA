import { Schema, model, models, Document } from "mongoose";

export interface ISubjectMark {
  subjectName: string;
  fullMarks: number;
  obtainedMarks: number;
  grade?: string;
}

export interface IResult extends Document {
  studentId: string;
  studentNameEn: string;
  studentNameBn: string;
  fatherName: string;
  motherName: string;
  studentPhoto?: string;

  examName: string;
  examYear: string;
  admissionClass: string;
  section?: string;
  rollNo?: string;

  subjects: ISubjectMark[];

  totalMarks: number;
  obtainedTotal: number;
  percentage: number;
  grade: string;
  status: "pass" | "fail";

  publishedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const SubjectMarkSchema = new Schema<ISubjectMark>(
  {
    subjectName: { type: String, required: true, trim: true },
    fullMarks: { type: Number, required: true, min: 0 },
    obtainedMarks: { type: Number, required: true, min: 0 },
    grade: { type: String, trim: true },
  },
  { _id: false }
);

const ResultSchema = new Schema<IResult>(
  {
    studentId: { type: String, required: true, index: true },
    studentNameEn: { type: String, required: true, trim: true },
    studentNameBn: { type: String, required: true, trim: true },
    fatherName: { type: String, required: true, trim: true },
    motherName: { type: String, required: true, trim: true },
    studentPhoto: { type: String, trim: true },

    examName: { type: String, required: true, trim: true },
    examYear: { type: String, required: true, trim: true },
    admissionClass: { type: String, required: true, trim: true },
    section: { type: String, trim: true },
    rollNo: { type: String, trim: true },

    subjects: {
      type: [SubjectMarkSchema],
      required: true,
      validate: {
        validator: (v: ISubjectMark[]) => v.length > 0,
        message: "At least one subject required",
      },
    },

    totalMarks: { type: Number, default: 0 },
    obtainedTotal: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    grade: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pass", "fail"],
      default: "pass",
      index: true,
    },

    publishedAt: { type: Date },
  },
  { timestamps: true }
);

ResultSchema.index(
  { studentId: 1, examName: 1, examYear: 1 },
  { unique: true }
);

const Result =
  models.Result || model<IResult>("Result", ResultSchema);

export default Result;