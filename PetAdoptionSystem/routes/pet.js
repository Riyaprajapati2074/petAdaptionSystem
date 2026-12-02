const { Router } = require("express");
const multer = require("multer");
const path = require("path");
const Pet = require("../models/pet");
const Comment = require("../models/comment");
const router = Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/uploads/`));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });

router.get("/add-new", (req, res) => {
  return res.render("addPet", {
    user: req.user,
    currentPage :'Add Pet'
  });
});

router.get("/:id", async (req, res) => {
  const pet = await Pet.findById(req.params.id).populate("createdBy");
  const comments = await Comment.find({ petId: req.params.id }).populate("createdBy").populate("petId");

  return res.render("pet", {
    user: req.user,
    pet,
    comments,
    currentPage: 'View Pet'
  });
});

router.post("/comment/:petId", async (req, res) => {
  // Check if the comment content is null or empty
  if (!req.body.content || req.body.content.trim() === '') {
    // Send a message if the comment is null or empty
    return res.status(400).send('Please enter a valid comment.');
  }

  // If the comment content is not null or empty, create the comment
  await Comment.create({
    content: req.body.content,
    petId: req.params.petId,
    createdBy: req.user._id,
  });

  // Redirect to the pet page
  return res.redirect(`/pet/${req.params.petId}`);
});


router.post("/", upload.single("coverImage"), async (req, res) => {
  const { petName, petType, petAge, petMedicalHis, petAddress, petContactNo, additionalInfo } = req.body;

  // Check if any of the required fields are null or empty
  if (!petName || !petType || !petAge || !petMedicalHis || !petAddress || !petContactNo || !additionalInfo) {
    // Send a message if any of the required fields are null or empty
    return res.status(400).send('Please enter full details.');
  }

  try {
    const pet = await Pet.create({
      petName,
      petType,
      petAge,
      petMedicalHis,
      petAddress,
      petContactNo,
      additionalInfo,
      createdBy: req.user._id,
      coverImageURL: `/uploads/${req.file.filename}`,
    });
    return res.redirect(`/pet/${pet._id}`);
  } catch (error) {
    console.error("Error creating pet:", error);
    return res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
