import mongoose, { Schema, models, model } from "mongoose";

const PaymentSchema = new Schema(
  {
    studentId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    studentName: { type: String, required: true, trim: true },
    studentNameBn: { type: String, default: "" },
    studentPhoto: { type: String, default: "" },
    admissionClass: { type: String, default: "" },
    rollNo: { type: String, default: "" },
    section: { type: String, default: "" },

    month: { type: String, required: true },
    year: { type: Number, required: true },

    tuitionFee: { type: Number, required: true, min: 0, default: 0 },
    examFee: { type: Number, required: true, min: 0, default: 0 },
    otherFee: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },

    paidDate: { type: Date, required: true, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ["Cash", "bKash", "Nagad", "Bank", "Other"],
      default: "Cash",
    },
    transactionId: { type: String, default: "" },
    receiptNo: { type: String, required: true, unique: true },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

const Payment =
  models.Payment || model("Payment", PaymentSchema);

export default Payment;