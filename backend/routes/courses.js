
const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");

const router = express.Router();

// Escape special regex characters in user input.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET: Search, filter, sort and retrieve courses.
// Examples:
// /api/courses?search=NoSQL
// /api/courses?department=CSE
// /api/courses?credits=4
// /api/courses?department=CSE&credits=4&sortBy=courseName&order=asc
router.get("/", async (req, res) => {
  try {
    const { search, department, credits, sortBy, order } = req.query;

    const filter = {};

    // Search by course code or course name.
    if (search && search.trim()) {
      const searchPattern = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { courseCode: searchPattern },
        { courseName: searchPattern },
      ];
    }

    // Filter by department.
    if (department && department.trim()) {
      filter.department = new RegExp(
        `^${escapeRegex(department.trim())}$`,
        "i"
      );
    }

    // Filter by credits, accepting integers from 1 to 10.
    if (credits !== undefined) {
      const creditNumber = Number(credits);

      if (
        credits.trim() === "" ||
        !Number.isInteger(creditNumber) ||
        creditNumber < 1 ||
        creditNumber > 10
      ) {
        return res.status(400).json({
          message: "Credits must be an integer between 1 and 10",
        });
      }

      filter.credits = creditNumber;
    }

    // Allow sorting only by approved fields.
    const allowedSortFields = [
      "courseCode",
      "courseName",
      "department",
      "credits",
      "createdAt",
    ];

    const selectedSortField = sortBy || "courseCode";

    if (!allowedSortFields.includes(selectedSortField)) {
      return res.status(400).json({
        message: `sortBy must be one of: ${allowedSortFields.join(", ")}`,
      });
    }

    const selectedOrder = (order || "asc").toLowerCase();

    if (!["asc", "desc"].includes(selectedOrder)) {
      return res.status(400).json({
        message: "order must be either asc or desc",
      });
    }

    const sort = {
      [selectedSortField]: selectedOrder === "asc" ? 1 : -1,
    };

    const courses = await Course.find(filter)
      .sort(sort)
      .lean();

    res.status(200).json(courses);
  } catch (error) {
    console.error("Course retrieval failed:", error);

    res.status(500).json({
      message: "Unable to retrieve courses",
    });
  }
});

// GET: Retrieve a course by ID.
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a course.
router.post("/", async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This course code already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// PUT: Update a course.
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json(course);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This course code already exists",
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// DELETE: Delete a course.
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
