import mongoose, { Document, Model } from "mongoose";

export interface INotice extends Document {
  title: string;
  date: Date;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const NoticeSchema = new mongoose.Schema<INotice>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      default: "General",
    },
  },
  {
    timestamps: true,
  }
);

const Notice: Model<INotice> =
  mongoose.models.Notice ||
  mongoose.model<INotice>("Notice", NoticeSchema);

export default Notice;