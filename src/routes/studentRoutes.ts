import express from "express";
import {
  addStudent,
  getStudentsByClass,
  generateStudentQR,
} from "../controllers/studentController";
import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, addStudent);
router.get("/", protect, getStudentsByClass);
router.get("/:id/qr", protect, generateStudentQR);

export default router;