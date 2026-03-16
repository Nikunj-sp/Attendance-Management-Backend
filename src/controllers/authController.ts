import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Teacher from "../models/Teacher";

export const registerTeacher = async (req: Request, res: Response) => {
  try {
    const { name, email, password, assignedClass } = req.body;

    const existingTeacher = await Teacher.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({ message: "Teacher already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await Teacher.create({
      name,
      email,
      password: hashedPassword,
      assignedClass,
    });

    res.status(201).json({
      message: "Teacher registered successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const loginTeacher = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const teacher = await Teacher.findOne({ email });
    if (!teacher) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: teacher._id, assignedClass: teacher.assignedClass },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        assignedClass: teacher.assignedClass,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};