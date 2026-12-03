import { useEffect } from "react";
import { useState } from "react"
import API from "../components/api"
function Team(){
    const[databyid,setDatabyid] = useState([])
    useEffect(()=>{
        const getdata = async()=>{
            try{
                const token = localStorage.getItem("token")
                const response = await API.get("/api/users/getuserbyid",{
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                })
                if(response.data.success === true){
                    setDatabyid(response.data.data)
                }
            }catch(error){
                console.log(error.response.data)
            }
        }
        getdata()
    }, [])
    return(
        <>
        <h1>Welcome</h1>
        <table>
            <thead>
                <tr>
                    <th>user_id</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                </tr>
            </thead>
            <tbody>
                {databyid.map((user)=>(
                    <tr key={user._id}>
                        <td>{user._id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.age}</td>
                    </tr>
                ))}
            </tbody>
        </table>
        </>
    );
}
export default Team