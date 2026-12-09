import axios from "axios"
const API = axios.create({
    baseURL:"https://fullstack-trdu.vercel.app"
})
export default API;