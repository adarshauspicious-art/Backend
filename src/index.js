import express from "express";
import bcrypt from "bcryptjs";

const app = express();
const port = 4000;
import dotenv from "dotenv";
import dbConnect from "./config/db.js";
import { userModels } from "./models/user-schema.js";
dotenv.config();
app.use(express.json());

dbConnect();

app.get("/", (req, res) => {
  res.send("Welcome to the Registration API");
});

app.get("/users", async (req, res) => {
  const users = await userModels.find({ isDeleted: false });
  res
    .status(200)
    .json({ success: true, message: "user fetched successfully", users });
});

app.post("/register", async (req, res) => {
  const { firstName, lastName, email, password, phone, gender, countryCode } =
    req.body;

  if (
    !firstName ||
    !lastName ||
    !email ||
    !password ||
    !phone ||
    !gender ||
    !countryCode
  ) {
    return res.status(400).send({
      success: false,
      message: "All fields are required",
    });
  }

  const checkExist = await userModels.findOne({ $or: [{ email }, { phone }] });

  if (checkExist) {
    return res.status(409).send({
      success: false,
      message: "User with this email or phone number already exists",
    });
  }

  if (!["male", "female", "other"].includes(gender.toLowerCase())) {
    return res.status(400).send({
      success: false,
      message: "Gender must be male, female, or other",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const fullName = `${firstName} ${lastName}`;

  const newUser = await userModels.create({

    firstName,
    lastName,
    fullName,
    email,
    password: hashedPassword,
    phone,
    gender,
    countryCode,
  });

  res.status(201).send({
    sucess: true,
    message: "user created successfully",
    newUser,
  });
});

app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  const deletedUser = await userModels.findByIdAndUpdate(
    id,
    { isDeleted: true },
    { new: true }
  );
  if (!deletedUser) {
    return res.status(404).send({
      success: false,
      message: "User not found",
    });
  }

  res.status(200).send({
    sucess:true,
    message: "user deleted successfully",
    deletedUser,
  })
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
