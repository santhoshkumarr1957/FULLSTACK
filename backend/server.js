const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoutes")

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api/users", userRoutes);

app.get("/api/get", (req, res) => {
  res.json({ message: "API is working" });
});

app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})