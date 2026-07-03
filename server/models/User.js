import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Clerk se aane wala unique user id (isse hi hum match karenge)
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      default: "",
    },
    lastName: {
      type: String,
      default: "",
    },
    fullName: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true } // createdAt, updatedAt automatically add ho jayega
);

const User = mongoose.model("User", userSchema);

export default User;
