import express from "express";
import Issue from "../models/Issue.js";
import Staff from "../models/Staff.js";
const router = express.Router();
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import protect from "../middleware/authMiddleware.js";
import pkg from "expo-server-sdk";


const upload = multer({ dest: "uploads/" }); 

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {

    const { description, location, geoLocation, issueType } = req.body;
    const file = req.file;
    const result = await cloudinary.uploader.upload(file.path, {
      folder: "complaints",
      format: "jpg",
    });

    console.log("Uploaded to Cloudinary");
    const parsedGeo = JSON.parse(geoLocation);
    const parsedLoc = JSON.parse(location);

    let issue = await Issue.create({
      user: req.user._id,
      description,
      image: result.secure_url,
      issueType,
      geoLocation: {
        type: "Point",
        coordinates: [
          Number(parsedGeo.coordinates[0]),
          Number(parsedGeo.coordinates[1]),
        ],
      },
      locationDetails: parsedLoc,
    });

    console.log("created the issue");

    const nearestStaff = await Staff.findOne({
      department: issueType,
      geoLocation: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [
              Number(parsedGeo.coordinates[0]),
              Number(parsedGeo.coordinates[1]),
            ],
          },
          $maxDistance: 10000, 
        },
      },
    });
    const { Expo } = pkg;   
    const expo = new Expo();
    console.log("nearestStaff", nearestStaff);

    if (nearestStaff) {
      console.log("Nearest Staff is found");
      issue.assignedTo = nearestStaff._id;
      issue.status = "assigned";
      await issue.save();

      nearestStaff.assignedIssues.push(issue._id);
      await nearestStaff.save();

      let messages = [{
        to: nearestStaff.pushToken,
        sound: "default",
        title: "New Task Assigned",
        body: "You have a new task assigned. Tap to view details.",
        data: { issueId: issue._id },
      }];

      let chunks = expo.chunkPushNotifications(messages);
      (async () => {
        for (let chunk of chunks) {
          try {
            console.log("chunk", chunk);
            await expo.sendPushNotificationsAsync(chunk);
          } catch (error) {
            console.error(error);
          }
        }
      })();
    }

    res.status(201).json({
      message: nearestStaff
        ? `Issue assigned to ${nearestStaff.name}`
        : "No nearby staff found — issue pending assignment",
      issue,
    });
  } catch (err) {
    console.error("Issue creation error:", err);
    res.status(500).json({ message: err.message });
  }
});

router.post("/check-duplicate", protect, async (req, res) => {
  try {
    const { geoLocation, issueType } = req.body;
    const parsedGeo = JSON.parse(geoLocation);

    console.log("Inside the check-duplicate")

    const existingIssue = await Issue.findOne({
      issueType,
      geoLocation: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [
              Number(parsedGeo.coordinates[0]),
              Number(parsedGeo.coordinates[1])
            ],
          },
          $maxDistance: 3, 
        },
      },
    }).populate("user", "name email");

    if (existingIssue) {

      console.log("issue exists", existingIssue);

      return res.json({
        exists: true,
        issue: existingIssue,
      });
    } else {
      console.log("Issue not exists");
      return res.json({ exists: false });
    }
  } catch (error) {
    console.error("Duplicate check error:", error);
    res.status(500).json({ message: "Server error checking duplicate issue" });
  }
});

router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng, issueType } = req.query;

    console.log("lat",lat);
    console.log("lng", lng);
    console.log("issueType", issueType);
    console.log("status");

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ message: "Invalid latitude or longitude" });
    }
    const query = {
      geoLocation: {
        $near: {
          $geometry: { type: "Point", coordinates: [longitude, latitude] },
          $maxDistance: 3000, 
        },
      },
    };

    console.log("query", query);

    if (issueType && issueType !== "All") {
      query.issueType = issueType;
    }

    const issues = await Issue.find(query);

    console.log("issues", issues);
    res.status(200).json(issues);
  } catch (err) {
    console.error("Error fetching nearby issues:", err);
    res.status(500).json({ message: "Server error while fetching nearby issues" });
  }
});


router.post("/:id/like", protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const userId = req.user._id;
    const alreadyLiked = issue.likes.includes(userId);

    if (alreadyLiked) {
      issue.likes.pull(userId);
    } else {
      // Add like
      issue.likes.push(userId);
    }

    await issue.save();
    
    res.json({ 
      likes: issue.likes, 
      likesCount: issue.likes.length 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/:id/unlike", protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const userId = req.user._id;
    
    issue.likes.pull(userId);
    await issue.save();
    
    res.json({ 
      likes: issue.likes, 
      likesCount: issue.likes.length 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get("/my", protect, async (req, res) => {
  try {
    const issues = await Issue.find({ user: req.user }).sort({ date: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


export default router;
