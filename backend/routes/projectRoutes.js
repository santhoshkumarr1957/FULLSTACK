const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controller/projectController");

router.get("/getprojects", authmiddleware, getProjects);
router.get("/getproject/:id", authmiddleware, getProjectById);
router.post("/addproject", authmiddleware, createProject);
router.patch("/updateproject/:id", authmiddleware, updateProject);
router.delete("/deleteproject/:id", authmiddleware, deleteProject);

module.exports = router;
