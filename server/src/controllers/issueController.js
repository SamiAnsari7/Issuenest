import mongoose from "mongoose";
import Issue, {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES
} from "../models/Issue.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function invalidId(id) {
  return !mongoose.isValidObjectId(id);
}

export async function listIssues(req, res, next) {
  try {
    const { q = "", status = "", priority = "" } = req.query;
    const filter = {};

    if (status) {
      if (!ISSUE_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter." });
      }
      filter.status = status;
    }

    if (priority) {
      if (!ISSUE_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority filter." });
      }
      filter.priority = priority;
    }

    const searchTerm = String(q).trim().slice(0, 100);

    if (searchTerm) {
      const safeSearch = new RegExp(escapeRegex(searchTerm), "i");
      filter.$or = [
        { title: safeSearch },
        { description: safeSearch }
      ];
    }

    const issues = await Issue.find(filter).sort({ createdAt: -1 });
    res.json(issues);
  } catch (error) {
    next(error);
  }
}

export async function createIssue(req, res, next) {
  try {
    const issue = await Issue.create({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority
    });

    res.status(201).json(issue);
  } catch (error) {
    next(error);
  }
}

export async function updateIssue(req, res, next) {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid issue ID." });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }

    const allowedFields = ["title", "description", "status", "priority"];

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body, field)) {
        issue[field] = req.body[field];
      }
    }

    await issue.save();
    res.json(issue);
  } catch (error) {
    next(error);
  }
}

export async function deleteIssue(req, res, next) {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid issue ID." });
    }

    const issue = await Issue.findByIdAndDelete(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }

    res.json({ message: "Issue deleted." });
  } catch (error) {
    next(error);
  }
}