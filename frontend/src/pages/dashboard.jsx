import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../components/api";

function App() {
    const location = useLocation();
    const navigate = useNavigate();
    const [userdata, setUserdata] = useState("");

    useEffect(() => {
        setUserdata(location.state);
        console.log(userdata);
    }, [location.state]);

    const checkendpoint = async () => {
        try {
            const response = await API.get("/api/get");
            console.log(response.data.message);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-10 rounded-xl shadow-lg flex flex-col items-center gap-4">
                <h1 className="font-bold text-2xl text-center mb-2">DASHBOARD</h1>
                <button
                    type="button"
                    onClick={() => navigate("/tasks")}
                    className="w-48 rounded-lg bg-green-400 hover:bg-green-500 p-3 cursor-pointer transition"
                >
                    Go to Tasks
                </button>
                <button
                    type="button"
                    onClick={() => navigate("/projects")}
                    className="w-48 rounded-lg bg-purple-500 hover:bg-purple-600 text-white p-3 cursor-pointer transition"
                >
                    Go to Projects
                </button>
                <button
                    type="button"
                    onClick={checkendpoint}
                    className="w-48 rounded-lg bg-blue-500 hover:bg-blue-600 text-white p-3 cursor-pointer transition"
                >
                    Test Backend
                </button>
            </div>
        </div>
    );
}

export default App