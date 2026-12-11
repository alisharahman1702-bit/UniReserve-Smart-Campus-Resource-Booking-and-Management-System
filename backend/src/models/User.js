import mongoose from "mongoose";
import { USER_ROLES } from "../utils/constants.js";

// A registered person. Students and teachers register themselves.
// The single admin is created only by the create-admin setup script.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two accounts can share an email
      lowercase: true,
      trim: true,
    },
    // We store ONLY the bcrypt hash here, never the real password.
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "student",
    },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

// Never leak the password hash when a user object is turned into JSON.
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

const User = mongoose.model("User", userSchema);
export default User;
