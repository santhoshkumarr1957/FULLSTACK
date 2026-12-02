import { useState,useEffect } from "react";
import { useLocation } from "react-router-dom";
import API from  "../components/api"
function App() {
    const location = useLocation();
    const[userdata, setUserdata] = useState("");
     

   
    useEffect(()=>{
        setUserdata(location.state)
          console.log(userdata)
         
    },)

    const checkendpoint = async () => {
    try {
    const response = await API.get("/api/get");
    console.log(response.data.message);
    }catch(error){
    console.log(error.response?.data || error.message);
    }
};
    return ( 
        
        <button onClick={checkendpoint}>Test Backend</button>
     );
}

export default App