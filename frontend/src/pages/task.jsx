import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../components/api";

function Tasks() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectFilter = searchParams.get("projectId") || "all";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filterProject, setFilterProject] = useState(initialProjectFilter);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState(
    initialProjectFilter !== "all" && initialProjectFilter !== "unassigned"
      ? initialProjectFilter
      : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editProjectId, setEditProjectId] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const fetchProjects = async () => {
      try {
        const response = await API.get("/api/projects/getprojects", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.data.success === true) {
          setProjects(response.data.data);
        }
      } catch (err) {
        console.log(err.response?.data || err.message);
      }
    };

    fetchProjects();
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const fetchTasks = async () => {
      try {
        const params =
          filterProject !== "all" ? { projectId: filterProject } : {};
        const response = await API.get("/api/tasks/gettasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params,
        });
        if (response.data.success === true) {
          setTasks(response.data.data);
        }
      } catch (err) {
        console.log(err.response?.data || err.message);
        setError(err.response?.data?.message || "Failed to load tasks");
      }
    };

    fetchTasks();
  }, [navigate, filterProject]);

  const handleFilterChange = (value) => {
    setFilterProject(value);
    if (value === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ projectId: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a task title");
      return;
    }

    try {
      setLoading(true);
      const response = await API.post(
        "/api/tasks/addtasks",
        {
          title,
          description,
          project: projectId || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success === true) {
        const createdTask = response.data.data;
        const createdProjectId = createdTask.project?._id || null;
        const matchesFilter =
          filterProject === "all" ||
          (filterProject === "unassigned" && !createdProjectId) ||
          filterProject === createdProjectId;

        if (matchesFilter) {
          setTasks((prev) => [createdTask, ...prev]);
        }
        setTitle("");
        setDescription("");
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to add task");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (taskId) => {
    setError("");
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await API.delete(`/api/tasks/deletetask/${taskId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        setTasks((prev) => prev.filter((task) => task._id !== taskId));
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  const startEdit = (task) => {
    setError("");
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditProjectId(task.project?._id || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditProjectId("");
  };

  const handleUpdate = async (taskId) => {
    setError("");
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    if (!editTitle.trim()) {
      setError("Task title cannot be empty");
      return;
    }

    try {
      const response = await API.patch(
        `/api/tasks/updatetask/${taskId}`,
        {
          title: editTitle,
          description: editDescription,
          project: editProjectId || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success === true) {
        const updatedTask = response.data.data;
        const updatedProjectId = updatedTask.project?._id || null;
        const matchesFilter =
          filterProject === "all" ||
          (filterProject === "unassigned" && !updatedProjectId) ||
          filterProject === updatedProjectId;

        setTasks((prev) =>
          matchesFilter
            ? prev.map((task) => (task._id === taskId ? updatedTask : task))
            : prev.filter((task) => task._id !== taskId)
        );
        cancelEdit();
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  const handleToggleComplete = async (task) => {
    setError("");
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await API.patch(
        `/api/tasks/updatetask/${task._id}`,
        { completed: !task.completed },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success === true) {
        setTasks((prev) =>
          prev.map((item) =>
            item._id === task._id ? response.data.data : item
          )
        );
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gray-100 py-10 px-4">
      <div className="w-full max-w-md flex justify-between items-center mb-4">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="text-sm text-blue-600 hover:underline cursor-pointer"
        >
          ← Back to Dashboard
        </button>
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="text-sm text-blue-600 hover:underline cursor-pointer"
        >
          Go to Projects →
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-10 rounded-xl shadow-lg mb-8"
      >
        <h1 className="block font-bold text-2xl w-full text-center mb-7">
          TASKS
        </h1>

        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}

        <label className="block mb-1">Task:</label>
        <input
          type="text"
          required
          placeholder="Enter what you need to do"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <label className="block mb-1">Description (optional):</label>
        <textarea
          rows="3"
          placeholder="Add details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <label className="block mb-1">Project (optional):</label>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">No Project</option>
          {projects.map((proj) => (
            <option key={proj._id} value={proj._id}>
              {proj.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="w-40 mx-auto my-2 rounded-lg flex justify-center bg-green-400 hover:bg-green-500 disabled:opacity-50 p-3 cursor-pointer transition"
        >
          {loading ? "Adding..." : "Add Task"}
        </button>
      </form>

      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-bold text-xl">Your Tasks</h2>
          <select
            value={filterProject}
            onChange={(e) => handleFilterChange(e.target.value)}
            aria-label="Filter tasks by project"
            className="border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Projects</option>
            <option value="unassigned">Unassigned</option>
            {projects.map((proj) => (
              <option key={proj._id} value={proj._id}>
                {proj.name}
              </option>
            ))}
          </select>
        </div>

        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center">No tasks found.</p>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                {editingId === task._id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Task title"
                      className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <textarea
                      rows="2"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description (optional)"
                      className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <select
                      value={editProjectId}
                      onChange={(e) => setEditProjectId(e.target.value)}
                      aria-label="Assign project"
                      className="w-full border border-gray-300 p-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">No Project</option>
                      {projects.map((proj) => (
                        <option key={proj._id} value={proj._id}>
                          {proj.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdate(task._id)}
                        className="bg-green-400 hover:bg-green-500 px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={Boolean(task.completed)}
                        onChange={() => handleToggleComplete(task)}
                        className="mt-1 h-4 w-4 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`font-semibold break-words ${
                            task.completed
                              ? "line-through text-gray-400"
                              : "text-gray-800"
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.project && (
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-medium">
                            {task.project.name}
                          </span>
                        )}
                        {task.description && (
                          <p
                            className={`text-sm mt-1 break-words ${
                              task.completed
                                ? "line-through text-gray-400"
                                : "text-gray-600"
                            }`}
                          >
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Tasks;
