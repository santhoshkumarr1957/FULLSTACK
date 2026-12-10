const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const { createTask, getTasks, deleteTask, updateTask } = require("../controller/taskController");

router.get("/gettasks", authmiddleware, getTasks);
router.post("/addtasks", authmiddleware, createTask);
router.delete("/deletetask/:id", authmiddleware, deleteTask);
router.patch("/updatetask/:id", authmiddleware, updateTask);

module.exports = router;
