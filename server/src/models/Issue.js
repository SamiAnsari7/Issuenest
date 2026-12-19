import mongoose from "mongoose";

export const ISSUE_STATUSES = ["Open", "In Progress", "Done"];
export const ISSUE_PRIORITIES = ["Low", "Medium", "High"];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A title is required."],
      trim: true,
      minlength: [3, "Title must be at least 3 characters."],
      maxlength: [120, "Title cannot exceed 120 characters."]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters."],
      default: ""
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: "Open"
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: "Medium"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Issue", issueSchema);