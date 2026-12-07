const express = require("express");
const router = express.Router();
const { getUsers, getUserbyId, updateuserprofile } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");


router.get("/getusers",authmiddleware,authorizedrole("admin"),getUsers)
router.get("/getuserbyid",authmiddleware,getUserbyId)
router.patch("/updateuserprofile",authmiddleware,authorizedrole("admin"),updateuserprofile)
module.exports = router