import { useState,useEffect } from "react";
import { useLocation } from "react-router-dom";
import API from  "../../components/api"


function Admindashboard() {
    const location = useLocation();
    const[userdata, setUserdata] = useState("");
    const[count,setCount]=useState(0)
    const[add,setAdd]=useState(0)
    // function displaydata(){
    //     setUserdata(location.state);
    //     console.log(userdata)
    // }  

   
    useEffect(()=>{
        setUserdata(location.state)
          console.log(userdata)
         
    },)

   const checkendpoint = async () => {
  try {
    const response = await API.get("/api/get");
    console.log(response.userdata);
  } catch (error) {
    console.log(error.response?.data || error.message);
  }
};

    return ( 
        <>
        <button onClick={checkendpoint}>count</button>
        </>
     );
}

export default Admindashboard;