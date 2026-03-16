import { Response } from "express";
import Attendance from "../models/Attendance";
import Student from "../models/Student";
import { AuthRequest } from "../middleware/authMiddleware";


export const scanAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, date } = req.body;

    const teacherId = req.user.id;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Use provided date or default to today (YYYY-MM-DD)
    const attendanceDate = date || new Date().toISOString().split("T")[0];

    const existing = await Attendance.findOne({
      studentId,
      date: attendanceDate,
    });

    if (existing) {
      return res.status(400).json({ message: "Attendance already marked" });
    }

    await Attendance.create({
      studentId,
      class: student.class,
      section: student.section,
      date: attendanceDate,
      status: "Present",
      markedBy: teacherId,
      method: "QR",
    });

    res.json({ message: "Attendance marked Present" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAttendanceReport = async (req: AuthRequest, res: Response) => {
  try {

    const { class: studentClass, section, date } = req.query;

    const students = await Student.find({
      class: studentClass,
      section
    });

    // Use provided date or default to today
    const queryDate = date || new Date().toISOString().split("T")[0];

    const attendance = await Attendance.find({
      class: studentClass,
      section,
      date: queryDate
    });

    const report = students.map(student => {

      const record = attendance.find(
        a => a.studentId.toString() === student._id.toString()
      );

      return {
        name: student.name,
        rollNumber: student.rollNumber,
        status: record ? record.status : "Absent"
      };

    });

    const presentCount = report.filter(r => r.status === "Present").length;
    const absentCount = report.length - presentCount;
    const percentage = report.length > 0 ? Math.round((presentCount / report.length) * 100) : 0;

    res.json({
      totalStudents: report.length,
      present: presentCount,
      absent: absentCount,
      percentage,
      report
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getMonthlyAttendanceReport = async (req: AuthRequest, res: Response) => {
  try {
    const { class: studentClass, section, month, year } = req.query;

    if (!studentClass || !section || !month || !year) {
      return res.status(400).json({ message: "Class, section, month and year are required" });
    }

    // Get all students in the class/section
    const students = await Student.find({
      class: studentClass,
      section
    });

    // Calculate date range for the month
    const startDate = `${year}-${month}-01`;
    const endDate = `${year}-${month}-31`;

    // Get all attendance records for the month
    const attendanceRecords = await Attendance.find({
      class: studentClass,
      section,
      date: { $gte: startDate, $lte: endDate }
    });

    // Count unique school days (days when at least one student was marked present)
    const schoolDaysSet = new Set(attendanceRecords.map(a => a.date));
    const totalSchoolDays = schoolDaysSet.size;

    // Calculate stats for each student
    const studentStats = students.map(student => {
      const studentAttendance = attendanceRecords.filter(
        a => a.studentId.toString() === student._id.toString()
      );

      const daysPresent = studentAttendance.filter(a => a.status === "Present").length;
      const daysAbsent = totalSchoolDays - daysPresent;
      const percentage = totalSchoolDays > 0 ? Math.round((daysPresent / totalSchoolDays) * 100) : 0;

      return {
        studentId: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        daysPresent,
        daysAbsent,
        percentage
      };
    });

    // Sort by roll number
    studentStats.sort((a, b) => parseInt(a.rollNumber) - parseInt(b.rollNumber));

    res.json({
      totalStudents: students.length,
      totalSchoolDays,
      studentStats
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


