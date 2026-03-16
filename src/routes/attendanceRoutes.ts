import express from "express";
import { protect } from "../middleware/authMiddleware";
import { scanAttendance, getAttendanceReport, getMonthlyAttendanceReport } from "../controllers/attendanceController";

const router = express.Router();

router.get("/report", protect, getAttendanceReport);

router.get("/monthly", protect, getMonthlyAttendanceReport);

router.post("/scan", protect, scanAttendance);


export default router;