import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExamRoutine {
  _id?: mongoose.Types.ObjectId;
  admissionClass: string;
  subject: string;
  subjectBn?: string;
  examDate: Date;
  startTime: string;
  endTime: string;
  room?: string;
  note?: string;
}

export interface IExam extends Document {
  examName: string;
  examNameBn?: string;
  session: string;
  startDate?: Date;
  endDate?: Date;
  status: "active" | "inactive";
  instructions?: string[];
  routine: IExamRoutine[];
  createdAt: Date;
  updatedAt: Date;
}

const ExamRoutineSchema = new Schema<IExamRoutine>(
  {
    admissionClass: {
      type: String,
      required: true,
      trim: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    subjectBn: {
      type: String,
      trim: true,
      default: "",
    },

    examDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
      trim: true,
    },

    endTime: {
      type: String,
      required: true,
      trim: true,
    },

    room: {
      type: String,
      trim: true,
      default: "",
    },

    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: true,
  }
);

const ExamSchema = new Schema<IExam>(
  {
    examName: {
      type: String,
      required: true,
      trim: true,
    },

    examNameBn: {
      type: String,
      trim: true,
      default: "",
    },

    session: {
      type: String,
      required: true,
      trim: true,
    },

    startDate: {
      type: Date,
    },

    endDate: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    instructions: {
      type: [String],
      default: [],
    },

    routine: {
      type: [ExamRoutineSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Exam: Model<IExam> =
  mongoose.models.Exam ||
  mongoose.model<IExam>("Exam", ExamSchema);

export default Exam;