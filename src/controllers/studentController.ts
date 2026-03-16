import { Request, Response } from "express";
import Student from "../models/Student";
import QRCode from "qrcode";

// Add Student
export const addStudent = async (req: Request, res: Response) => {
  try {
    const { name, rollNumber, class: studentClass, section, parentPhone } =
      req.body;

    const student = await Student.create({
      name,
      rollNumber,
      class: studentClass,
      section,
      parentPhone,
    });

    res.status(201).json({
      message: "Student added successfully",
      student,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get Students by Class
export const getStudentsByClass = async (req: Request, res: Response) => {
  try {
    const { class: studentClass, section } = req.query;

    const students = await Student.find({
      class: studentClass,
      section,
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Generate QR for Student
export const generateStudentQR = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // QR will contain only student ID (simple for now)
    const qrData = student._id.toString();

    const qrImage = await QRCode.toDataURL(qrData);

    res.json({
      student: {
        name: student.name,
        rollNumber: student.rollNumber,
      },
      qr: qrImage,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};