const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const app = express()

const errorhandling = require("./middleware/errorhandlingmiddleware")
const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const taskRoutes = require("./routes/taskRoutes")
const projectRoutes = require("./routes/projectRoutes")
const limiter = require("./middleware/ratelimitmiddleware")

const allowedorigins = [
  "http://localhost:5173",
  "https://fullstack-liart-five.vercel.app"
]

const corsOptions = {
  origin:function(origin,callback){
    if(!origin){
      return callback(null,true)
    }
    if(allowedorigins.includes(origin)){
      callback(null,true)
    }else{
      callback(new Error("Not allowed by CORS"))
    }
  },
  methods : ["GET","POST","PUT","DELETE","PATCH"],
  allowedHeaders : ["Content-type", "Authorization"]
} 


app.use(cors(corsOptions))
app.use(express.json())


app.use("/api/users",limiter, userRoutes)
app.use("/api/auth",limiter, authRoutes)
app.use("/api/tasks", taskRoutes)
app.use("/api/projects", projectRoutes)
app.use(errorhandling)


app.get("/api/get", (req, res) => {
  res.json({ message: "API is working" });
});

app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})