
const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");

const router = express.Router();

// Escape special regex characters in user input.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET: View, search, filter and sort students.
// Examples:
// /api/students?search=Rahul
// /api/students?department=CSE
// /api/students?semester=7
// /api/students?department=CSE&semester=7&sortBy=name&order=asc
router.get("/", async (req, res) => {
  try {
    const { search, department, semester, sortBy, order } = req.query;

    const filter = {};

    // Search by student name or USN.
    if (search && search.trim()) {
      const searchPattern = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { name: searchPattern },
        { usn: searchPattern },
      ];
    }

    // Filter by department.
    if (department && department.trim()) {
      filter.department = new RegExp(
        `^${escapeRegex(department.trim())}$`,
        "i"
      );
    }

    // Filter by semester, accepting only integers from 1 to 8.
    if (semester !== undefined) {
      const semesterNumber = Number(semester);

      if (
        semester.trim() === "" ||
        !Number.isInteger(semesterNumber) ||
        semesterNumber < 1 ||
        semesterNumber > 8
      ) {
        return res.status(400).json({
          message: "Semester must be an integer between 1 and 8",
        });
      }

      filter.semester = semesterNumber;
    }

    // Allow sorting only by approved fields.
    const allowedSortFields = [
      "name",
      "usn",
      "department",
      "semester",
      "createdAt",
    ];

    const selectedSortField = sortBy || "name";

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

    const students = await Student.find(filter)
      .sort(sort)
      .lean();

    res.status(200).json(students);
  } catch (error) {
    console.error("Student retrieval failed:", error);

    res.status(500).json({
      message: "Unable to retrieve students",
    });
  }
});

// GET: Search for one student by USN.
router.get("/usn/:usn", async (req, res) => {
  try {
    const student = await Student.findOne({
      usn: req.params.usn.toUpperCase(),
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: View one student by MongoDB ID.
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a student.
router.post("/", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This USN already exists",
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

// PUT: Update a student.
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This USN already exists",
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove a student.
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
