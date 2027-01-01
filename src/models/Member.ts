import mongoose, { Schema, Document } from 'mongoose';

export interface IMember extends Document {
    fullNameArabic: string;
    fullNameFrench: string;
    cni: string;
    age?: number;
    address: string;
    city: string;
    educationLevel: string;
    specialization: string;
    employed: boolean;
    sector?: string;
    photoUrl: string;
    cinPdfUrl: string;
    phone: string;
    email: string;
    birthDate: Date;
    status: 'pending' | 'approved' | 'rejected';
    archived: boolean;
    year?: number;
    team?: string;
    requestLetterUrl?: string;
    cvUrl?: string;
    diplomaUrl?: string;
    resultCode?: string;
    commitmentAcceptedAt?: Date;
    createdAt: Date;
}

const MemberSchema: Schema = new Schema({
    fullNameArabic: { type: String, required: true },
    fullNameFrench: { type: String, required: true },
    cni: { type: String, required: true, unique: true },
    age: { type: Number, default: null },
    address: { type: String, required: true },
    city: { type: String, required: true },
    educationLevel: { type: String, required: true },
    specialization: { type: String, required: true },
    employed: { type: Boolean, required: true },
    sector: { type: String, default: null },
    photoUrl: { type: String, required: true },
    cinPdfUrl: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    birthDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    archived: { type: Boolean, default: false },
    year: { type: Number },
    // Optional because records from before 2027 do not have them
    team: { type: String },
    requestLetterUrl: { type: String },
    cvUrl: { type: String },
    diplomaUrl: { type: String },
    // Given to the candidate to look up the decision; no default, so that the unique index skips old records
    resultCode: { type: String, unique: true, sparse: true },
    commitmentAcceptedAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
    // Earlier applications of a candidate who registered again, never returned by default
    history: { type: [Schema.Types.Mixed], default: [], select: false },
});

export default mongoose.models.Member || mongoose.model<IMember>('Member', MemberSchema);
