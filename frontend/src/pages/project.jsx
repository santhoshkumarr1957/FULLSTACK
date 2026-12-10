import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../components/api";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "active", label: "Active" },
  { value: "on-hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
];

const STATUS_STYLES = {
  planned: "bg-gray-200 text-gray-800",
  active: "bg-blue-100 text-blue-800",
  "on-hold": "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
};

function formatDateInput(dateValue) {
  if (!dateValue) return "";
  return new Date(dateValue).toISOString().split("T")[0];
}

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("active");
  const [editDueDate, setEditDueDate] = useState("");

  const getTokenOrRedirect = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return null;
    }
    return token;
  };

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
        setError(err.response?.data?.message || "Failed to load projects");
      }
    };

    fetchProjects();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = getTokenOrRedirect();
    if (!token) return;

    if (!name.trim()) {
      setError("Please enter a project name");
      return;
    }

    try {
      setLoading(true);
      const response = await API.post(
        "/api/projects/addproject",
        {
          name,
          description,
          status,
          dueDate: dueDate || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success === true) {
        setProjects((prev) => [response.data.data, ...prev]);
        setName("");
        setDescription("");
        setStatus("active");
        setDueDate("");
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to add project");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (projectId) => {
    setError("");
    const token = getTokenOrRedirect();
    if (!token) return;

    try {
      const response = await API.delete(
        `/api/projects/deleteproject/${projectId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success === true) {
        setProjects((prev) =>
          prev.filter((project) => project._id !== projectId)
        );
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to delete project");
    }
  };

  const startEdit = (project) => {
    setError("");
    setEditingId(project._id);
    setEditName(project.name);
    setEditDescription(project.description || "");
    setEditStatus(project.status || "active");
    setEditDueDate(formatDateInput(project.dueDate));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
    setEditStatus("active");
    setEditDueDate("");
  };

  const handleUpdate = async (projectId) => {
    setError("");
    const token = getTokenOrRedirect();
    if (!token) return;

    if (!editName.trim()) {
      setError("Project name cannot be empty");
      return;
    }

    try {
      const response = await API.patch(
        `/api/projects/updateproject/${projectId}`,
        {
          name: editName,
          description: editDescription,
          status: editStatus,
          dueDate: editDueDate || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success === true) {
        setProjects((prev) =>
          prev.map((project) =>
            project._id === projectId ? response.data.data : project
          )
        );
        cancelEdit();
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to update project");
    }
  };

  const handleStatusChange = async (projectId, newStatus) => {
    setError("");
    const token = getTokenOrRedirect();
    if (!token) return;

    try {
      const response = await API.patch(
        `/api/projects/updateproject/${projectId}`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success === true) {
        setProjects((prev) =>
          prev.map((project) =>
            project._id === projectId ? response.data.data : project
          )
        );
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to update status");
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
          onClick={() => navigate("/tasks")}
          className="text-sm text-blue-600 hover:underline cursor-pointer"
        >
          Go to Tasks →
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-10 rounded-xl shadow-lg mb-8"
      >
        <h1 className="block font-bold text-2xl w-full text-center mb-7">
          PROJECTS
        </h1>

        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}

        <label className="block mb-1">Project Name:</label>
        <input
          type="text"
          required
          placeholder="Enter project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <label className="block mb-1">Description (optional):</label>
        <textarea
          rows="3"
          placeholder="Add project details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block mb-1">Status:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1">Due Date:</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-40 mx-auto my-2 rounded-lg flex justify-center bg-green-400 hover:bg-green-500 disabled:opacity-50 p-3 cursor-pointer transition"
        >
          {loading ? "Adding..." : "Add Project"}
        </button>
      </form>

      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <h2 className="font-bold text-xl text-center mb-5">Your Projects</h2>
        {projects.length === 0 ? (
          <p className="text-gray-500 text-center">No projects added yet.</p>
        ) : (
          <ul className="space-y-3">
            {projects.map((project) => (
              <li
                key={project._id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                {editingId === project._id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Project name"
                      className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <textarea
                      rows="2"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description (optional)"
                      className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full border border-gray-300 p-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="w-full border border-gray-300 p-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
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
                        onClick={() => handleUpdate(project._id)}
                        className="bg-green-400 hover:bg-green-500 px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-800 break-words">
                          {project.name}
                        </p>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            STATUS_STYLES[project.status] ||
                            "bg-gray-200 text-gray-800"
                          }`}
                        >
                          {STATUS_OPTIONS.find(
                            (opt) => opt.value === project.status
                          )?.label || project.status}
                        </span>
                      </div>
                      {project.description && (
                        <p className="text-sm mt-1 text-gray-600 break-words">
                          {project.description}
                        </p>
                      )}
                      {project.dueDate && (
                        <p className="text-xs mt-1 text-gray-500">
                          Due: {formatDateInput(project.dueDate)}
                        </p>
                      )}
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <select
                          value={project.status}
                          onChange={(e) =>
                            handleStatusChange(project._id, e.target.value)
                          }
                          aria-label={`Change status for ${project.name}`}
                          className="border border-gray-300 rounded px-2 py-1 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/tasks?projectId=${project._id}`)
                          }
                          className="text-xs text-purple-700 hover:underline cursor-pointer"
                        >
                          View Tasks →
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(project)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm cursor-pointer transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project._id)}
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

export default Projects;
