import { Router } from "express";
import {
  createIssue,
  deleteIssue,
  listIssues,
  updateIssue
} from "../controllers/issueController.js";

const router = Router();

router.route("/")
  .get(listIssues)
  .post(createIssue);

router.route("/:id")
  .patch(updateIssue)
  .delete(deleteIssue);

export default router;