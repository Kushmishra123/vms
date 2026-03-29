import mongoose, { Schema, Document } from 'mongoose';

export interface IVisitor extends Document {
  name: string;
  phone: string;
  email: string;
  purpose: string;
  personToMeet: string;
  checkInTime: Date;
  checkOutTime?: Date;
  status: 'IN' | 'OUT';
  photo: string;
  idProof: string;
}

const VisitorSchema: Schema = new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: false },
  purpose: { type: String, required: true },
  personToMeet: { type: String, required: true },
  checkInTime: { type: Date, required: true, default: Date.now },
  checkOutTime: { type: Date },
  status: { type: String, enum: ['IN', 'OUT'], default: 'IN' },
  photo: { type: String, required: true },
  idProof: { type: String, required: true },
}, { timestamps: true });

export default mongoose.models.Visitor || mongoose.model<IVisitor>('Visitor', VisitorSchema);
