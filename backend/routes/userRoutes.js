const express = require("express");
const router = express.Router();
const { getUsers, getUserbyId, updateuserprofile, getProfilePhoto, uploadProfilePhoto } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware");


router.get("/getusers",authmiddleware,authorizedrole("admin"),getUsers)
router.get("/getuserbyid",authmiddleware,getUserbyId)
router.patch("/updateuserprofile",authmiddleware,authorizedrole("admin"),updateuserprofile)

router.post("/upload-profile-photo",authmiddleware,upload.single("profilePhoto"),uploadProfilePhoto);


router.get("/get-profile-photo",authmiddleware,getProfilePhoto);

module.exports = router