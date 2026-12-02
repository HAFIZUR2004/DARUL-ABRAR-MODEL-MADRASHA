import { Schema, model, models } from 'mongoose';

const AttendanceSchema = new Schema({
  // এখানে ফিল্ডের নাম অবশ্যই 'student' হতে হবে
  student:    { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  deviceUid:  { type: String, index: true },
  punchTime:  { type: Date, required: true, index: true },
  verifyType: String,
  status:     String,
  rawPayload: String,
}, { timestamps: true });

AttendanceSchema.index({ student: 1, punchTime: 1 }, { unique: true });

export const Attendance = models.Attendance || model('Attendance', AttendanceSchema);