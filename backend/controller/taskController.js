const Task = require("../models/task");
const Project = require("../models/project");

async function validateOwnedProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, user: userId });
  return Boolean(project);
}

const createTask = async (req, res, next) => {
  try {
    const { title, description, project } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    let projectId = null;
    if (project) {
      const ownsProject = await validateOwnedProject(project, req.user.id);
      if (!ownsProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }
      projectId = project;
    }

    const task = new Task({
      user: req.user.id,
      title: title.trim(),
      description: description ? description.trim() : "",
      project: projectId,
    });

    await task.save();
    await task.populate("project", "name status");

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const filter = { user: req.user.id };
    const { projectId } = req.query;

    if (projectId === "unassigned") {
      filter.project = null;
    } else if (projectId) {
      filter.project = projectId;
    }

    const tasks = await Task.find(filter)
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, completed, project } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({
          success: false,
          message: "Task title cannot be empty",
        });
      }
      updates.title = String(title).trim();
    }

    if (description !== undefined) {
      updates.description = String(description).trim();
    }

    if (completed !== undefined) {
      updates.completed = Boolean(completed);
    }

    if (project !== undefined) {
      if (project === null || project === "") {
        updates.project = null;
      } else {
        const ownsProject = await validateOwnedProject(project, req.user.id);
        if (!ownsProject) {
          return res.status(404).json({
            success: false,
            message: "Project not found",
          });
        }
        updates.project = project;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No values to be updated",
      });
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    ).populate("project", "name status");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getTasks, deleteTask, updateTask };
