import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Google's stable account id. Email can change, so it is not the key.
    googleId: { type: String, required: true, unique: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, default: "" },
    picture: { type: String, default: "" },
    lastLoginAt: { type: Date, default: Date.now },
    // Browser ids (anonId) this player used, so play from before signing in can be linked to the account.
    anonIds: { type: [String], default: [] },
  },
  { timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return { id: this.id, email: this.email, name: this.name, picture: this.picture };
};

userSchema.index({ anonIds: 1 });

export const User = mongoose.model("User", userSchema);
