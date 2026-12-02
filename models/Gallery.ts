import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGallery extends Document {
  title: string;
  url: string;
  category: string;

  mediaType: "image" | "video";

  thumbnail?: string;

  publicId?: string;

  resourceType?: "image" | "video";

  createdAt: Date;
  updatedAt: Date;
}

const GallerySchema = new Schema<IGallery>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    mediaType: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },

    thumbnail: {
      type: String,
      default: "",
    },

    publicId: {
      type: String,
      default: "",
    },

    resourceType: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },
  },
  {
    timestamps: true,
  }
);

const Gallery: Model<IGallery> =
  mongoose.models.Gallery ||
  mongoose.model<IGallery>("Gallery", GallerySchema);

export default Gallery;