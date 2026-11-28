import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";

const salt = 10;

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    chats: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chat",
    }],
});

// Hash password before saving
userSchema.pre('save', async function () {  
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;