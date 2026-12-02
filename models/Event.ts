import mongoose, { Document, Model } from "mongoose";

export interface IEvent extends Document {
  tag: string;
  dateBn: string;
  dateEn: string;
  titleBn: string;
  titleEn: string;
  timeBn: string;
  timeEn: string;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new mongoose.Schema<IEvent>(
  {
    tag: {
      type: String,
      required: true,
      trim: true,
      default: "📅",
    },

    dateBn: {
      type: String,
      required: true,
      trim: true,
    },

    dateEn: {
      type: String,
      required: true,
      trim: true,
    },

    titleBn: {
      type: String,
      required: true,
      trim: true,
    },

    titleEn: {
      type: String,
      required: true,
      trim: true,
    },

    timeBn: {
      type: String,
      required: true,
      trim: true,
    },

    timeEn: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Event: Model<IEvent> =
  mongoose.models.Event ||
  mongoose.model<IEvent>("Event", EventSchema);

export default Event;