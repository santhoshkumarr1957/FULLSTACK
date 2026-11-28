import { useState , useEffect } from "react";
import { useLocation } from "react-router-dom";
import API from "../components/api";
function App() {
    const location = useLocation();
    const [userdata,setUserdata] = useState("")
    function displayData(){
        setUserdata(location.state)
        console.log(userdata)
    }
    const checkendpoint =async () =>{
        const response = await API.get("/api/get")
        console.log(response.data)
    }
    const [count,setCount] = useState(0)
    useEffect(()=>{
    setUserdata(location.state)
    console.log(userdata)
    }, )
    return ( 
        
        <button onClick={checkendpoint}>Test Backend</button>
     );
}

export default App