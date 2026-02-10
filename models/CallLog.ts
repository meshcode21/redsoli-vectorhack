import mongoose, { Schema, Document } from "mongoose";

export interface ICallLog extends Document {
  callSessionId: string;
  callerIp: string;
  donorId: string;
  donorPhone: string;
  twilioCallSid: string;
  status: string;
  duration: number;
  createdAt: Date;
  updatedAt: Date;
}

const callLogSchema = new Schema<ICallLog>(
  {
    callSessionId: {
      type: String,
      required: true,
      unique: true,
    },
    callerIp: {
      type: String,
      required: true,
    },
    donorId: {
      type: String,
      required: true,
    },
    donorPhone: {
      type: String,
      required: true,
    },
    twilioCallSid: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["initiated", "ringing", "in-progress", "completed", "failed"],
      default: "initiated",
    },
    duration: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for finding recent calls per IP
callLogSchema.index({ callerIp: 1, createdAt: -1 });
callLogSchema.index({ twilioCallSid: 1 });

export const CallLog = mongoose.models.CallLog || mongoose.model<ICallLog>("CallLog", callLogSchema);
