import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    password: String,
    lastLogin: Date,
  },
  {
    timestamps: true,   // ✅ YAHAN SHIFT KARO
  }
);

const User = mongoose.model("User", userSchema);

export default User;