const express = require("express");
const router = express.Router();
const { authentication } = require("../middleware/auth");
const connectionRequestModel = require("../models/connectionRequest");
const User = require("../models/user");

router.get("/request", authentication, async (req, res) => {
  const loggedInUser = req.user;

  const requests = await connectionRequestModel
    .find({
      toUserId: loggedInUser._id,
      status: "intrested",
    })
    .populate("fromUserId", "firstName lastName photoUrl about");

  res.send(requests);
});

router.get("/connection", authentication, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const connectionRequests = await connectionRequestModel
      .find({
        $or: [
          { toUserId: loggedInUser._id, status: "accepted" },
          { fromUserId: loggedInUser._id, status: "accepted" },
        ],
      })
      .populate("fromUserId", "firstName lastName")
      .populate("toUserId", "firstName lastName");

    const data = connectionRequests.map((row) => {
      if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
        return row.toUserId;
      }
      return row.fromUserId;
    });
    res.send(data);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

router.get("/feed", authentication, async (req, res) => {
  try {
    loggedInUser = req.user;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const connectionRequest = await connectionRequestModel.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    });

    const hideDataOfAlreadySend = new Set();
    connectionRequest.forEach((request) => {
      hideDataOfAlreadySend.add(request.fromUserId.toString());
      hideDataOfAlreadySend.add(request.toUserId.toString());
    });

    if (hideDataOfAlreadySend.size === 0) {
      hideDataOfAlreadySend.add(loggedInUser._id.toString());
    }

    const user = await User.find({
      _id: { $nin: Array.from(hideDataOfAlreadySend) },
    })
      .select("firstName lastName")
      .skip(skip)
      .limit(limit);
    res.send(user);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

module.exports = router;
