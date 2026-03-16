import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    rollNumber: {
      type: String,
      required: true,
    },
    class: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    parentPhone: {
      type: String,
    },
  },
  { timestamps: true }
);

// Prevent duplicate roll number in same class + section
studentSchema.index({ rollNumber: 1, class: 1, section: 1 }, { unique: true });

export default mongoose.model("Student", studentSchema);