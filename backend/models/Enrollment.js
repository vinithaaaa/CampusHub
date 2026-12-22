
const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },
    academicYear: {
      type: String,
      required: true,
      trim: true
    },
    marks: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    }
  },
  { timestamps: true }
);

// A student can enroll in a course only once per academic year.
enrollmentSchema.index(
  { studentId: 1, courseId: 1, academicYear: 1 },
  { unique: true }
);

module.exports = mongoose.model("Enrollment", enrollmentSchema);
