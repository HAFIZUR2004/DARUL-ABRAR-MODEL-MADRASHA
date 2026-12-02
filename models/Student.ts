// import { Schema, model, models, Document } from "mongoose";

// export interface IStudent extends Document {
//   studentId: string;
//   admissionId?: string;

//   studentNameEn: string;
//   studentNameBn: string;

//   email: string;
//   dob: string;
//   gender: string;

//   bloodGroup?: string;
//   birthRegNo?: string;

//   fatherName: string;
//   motherName: string;
//   guardianPhone: string;

//   admissionClass: string;
//   department: string;
//   shift: string;                 // <-- NEW
//   previousSchool?: string;

//   presentAddress: string;
//   permanentAddress: string;

//   studentPhoto?: string;

//   rollNo?: string;
//   section?: string;

//   status: "active" | "inactive";

//   createdAt: Date;
//   updatedAt: Date;
// }

// const StudentSchema = new Schema<IStudent>(
//   {
//     studentId: {
//       type: String,
//       required: true,
//       unique: true,
//       trim: true,
//       index: true,
//     },

//     admissionId: {
//       type: String,
//       unique: true,
//       sparse: true,
//       trim: true,
//       index: true,
//     },

//     studentNameEn: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     studentNameBn: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     email: {
//       type: String,
//       required: true,
//       trim: true,
//       lowercase: true,
//     },

//     dob: {
//       type: String,
//       required: true,
//     },

//     gender: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     bloodGroup: {
//       type: String,
//       trim: true,
//     },

//     birthRegNo: {
//       type: String,
//       trim: true,
//     },

//     fatherName: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     motherName: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     guardianPhone: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     admissionClass: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     department: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     // NEW: Shift — 1st Shift / 2nd Shift
//     shift: {
//       type: String,
//       required: true,
//       enum: ["1st Shift", "2nd Shift"],
//       default: "1st Shift",
//       trim: true,
//       index: true,
//     },

//     previousSchool: {
//       type: String,
//       trim: true,
//     },

//     presentAddress: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     permanentAddress: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     studentPhoto: {
//       type: String,
//       trim: true,
//     },

//     rollNo: {
//       type: String,
//       trim: true,
//     },

//     section: {
//       type: String,
//       trim: true,
//     },

//     status: {
//       type: String,
//       enum: ["active", "inactive"],
//       default: "active",
//       index: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Student =
//   models.Student ||
//   model<IStudent>("Student", StudentSchema);

// export default Student;


import { Schema, model, models, Document } from "mongoose";

export interface IStudent extends Document {
  studentId: string;
  admissionId?: string;
  studentNameEn: string;
  studentNameBn: string;
  email: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  birthRegNo?: string;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  admissionClass: string;
  department: string;
  shift: string;
  previousSchool?: string;
  presentAddress: string;
  permanentAddress: string;
  studentPhoto?: string;
  rollNo?: string;
  section?: string;
  status: "active" | "inactive";
  deviceUid?: string; // 👈 নতুন ফিল্ড যোগ করা হলো
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    studentId: { type: String, required: true, unique: true, trim: true, index: true },
    admissionId: { type: String, unique: true, sparse: true, trim: true, index: true },
    studentNameEn: { type: String, required: true, trim: true },
    studentNameBn: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    dob: { type: String, required: true },
    gender: { type: String, required: true, trim: true },
    bloodGroup: { type: String, trim: true },
    birthRegNo: { type: String, trim: true },
    fatherName: { type: String, required: true, trim: true },
    motherName: { type: String, required: true, trim: true },
    guardianPhone: { type: String, required: true, trim: true },
    admissionClass: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    shift: { type: String, required: true, enum: ["1st Shift", "2nd Shift"], default: "1st Shift", trim: true, index: true },
    previousSchool: { type: String, trim: true },
    presentAddress: { type: String, required: true, trim: true },
    permanentAddress: { type: String, required: true, trim: true },
    studentPhoto: { type: String, trim: true },
    rollNo: { type: String, trim: true },
    section: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true },
    
    // 👈 ডিভাইসের ID ম্যাপ করার জন্য নতুন ফিল্ড
    deviceUid: { type: String, unique: true, sparse: true, trim: true, index: true },
  },
  { timestamps: true }
);

const Student = models.Student || model<IStudent>("Student", StudentSchema);
export default Student;