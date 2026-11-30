import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ProfileLanguage = 'en' | 'hi' | 'pa' | 'regional';

export interface ILocation {
  state: string;
  district: string;
  village: string;
  coordinates: { lat: number; lng: number };
}

export interface ISoilSnapshot {
  type: 'clay' | 'sandy' | 'loamy' | 'silty';
  ph: number;
  organicMatter: number;
  nutrients: { nitrogen: number; phosphorus: number; potassium: number };
  moisture: number;
}

export interface IFarmerProfile extends Document {
  userId: string;
  name: string;
  email: string;
  phone: string;
  location: ILocation;
  farmSize: number;
  experience: number;
  language: ProfileLanguage;
  soil?: ISoilSnapshot;
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<ILocation>(
  {
    state: { type: String, required: true },
    district: { type: String, required: true },
    village: { type: String, default: '' },
    coordinates: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
  },
  { _id: false }
);

const soilSnapshotSchema = new Schema<ISoilSnapshot>(
  {
    type: { type: String, enum: ['clay', 'sandy', 'loamy', 'silty'], required: true },
    ph: { type: Number, required: true },
    organicMatter: { type: Number, required: true },
    nutrients: {
      nitrogen: { type: Number, required: true },
      phosphorus: { type: Number, required: true },
      potassium: { type: Number, required: true },
    },
    moisture: { type: Number, required: true },
  },
  { _id: false }
);

const farmerProfileSchema = new Schema<IFarmerProfile>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: locationSchema, required: true },
    farmSize: { type: Number, required: true },
    experience: { type: Number, required: true, default: 0 },
    language: {
      type: String,
      enum: ['en', 'hi', 'pa', 'regional'],
      default: 'en',
    },
    soil: { type: soilSnapshotSchema, required: false },
  },
  { timestamps: true }
);

export const FarmerProfile: Model<IFarmerProfile> =
  mongoose.models.FarmerProfile ??
  mongoose.model<IFarmerProfile>('FarmerProfile', farmerProfileSchema);