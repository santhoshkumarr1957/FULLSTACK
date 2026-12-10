import { useCallback, useEffect, useState } from "react";
import API from "../../components/api";

function Admindashboard() {
  const [userdata, setUserdata] = useState([]);

  const getdata = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await API.get("/api/users/getusers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        setUserdata(response.data.data);
      } else {
        console.log("there is no data");
      }
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  }, []);

  useEffect(() => {
    getdata();
  }, [getdata]);

  const handledelete = async (userID) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await API.delete(`/api/users/delete/${userID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        alert("User deleted");
        getdata();
      } else {
        console.log(response.data);
      }
    } catch (error) {
      console.log(error.response?.data || error.message);
      alert(error.response?.data?.message || "Failed to delete user");
    }
  };
    return ( 
        <>
        {userdata.length>0 ?(
          <>
          <h1>welcome to Admin Dashboard</h1>
        <table>
          <thead>
            <tr>
            <th>s.user</th>
            <th>user_id</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            </tr>
          </thead>
          <tbody>
            {userdata.map((user,index)=>(
              <tr key={user._id}>
              <td>{index+1}</td>
              <td>{user._id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.age}</td>
              <td><button onClick={() => handledelete(user._id)}>delete</button></td>
              </tr>
              
            ))}
          </tbody>
        </table>
          </>) : 
          (<div>h1</div>)}</>
      
        
     );
}

export default Admindashboard;