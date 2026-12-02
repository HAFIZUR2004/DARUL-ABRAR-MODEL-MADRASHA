import mongoose, {
  Document,
  Schema,
} from "mongoose";

export interface ILeaveRequest
  extends Document {
  studentId: string;
  studentEmail: string;

  studentNameEn: string;
  studentNameBn: string;
  admissionId: string;

  fromDate: Date;
  toDate: Date;

  leaveType: string;
  reason: string;

  status:
    | "pending"
    | "approved"
    | "rejected";

  adminNote: string;

  createdAt: Date;
  updatedAt: Date;
}

const LeaveRequestSchema =
  new Schema<ILeaveRequest>(
    {
      studentId: {
        type: String,
        required: true,
        index: true,
      },

      studentEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
      },

      studentNameEn: {
        type: String,
        default: "",
        trim: true,
      },

      studentNameBn: {
        type: String,
        default: "",
        trim: true,
      },

      admissionId: {
        type: String,
        default: "",
        trim: true,
      },

      fromDate: {
        type: Date,
        required: true,
      },

      toDate: {
        type: Date,
        required: true,
      },

      leaveType: {
        type: String,
        required: true,
        trim: true,
      },

      reason: {
        type: String,
        required: true,
        trim: true,
      },

      status: {
        type: String,
        enum: [
          "pending",
          "approved",
          "rejected",
        ],
        default: "pending",
        index: true,
      },

      adminNote: {
        type: String,
        default: "",
        trim: true,
      },
    },
    {
      timestamps: true,
    }
  );

export default
  mongoose.models.LeaveRequest ||
  mongoose.model<ILeaveRequest>(
    "LeaveRequest",
    LeaveRequestSchema
  );