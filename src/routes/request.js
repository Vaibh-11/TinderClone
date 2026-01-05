const express = require("express");
const router = express.Router();

const { authentication } = require("../middleware/auth");
const connectionRequestModel = require("../models/connectionRequest");
const User = require("../models/user");

router.post("/send/:status/:toUserId", authentication, async (req, res) => {
  try {
    const fromUserId = req.id;
    const toUserId = req.params.toUserId;
    const status = req.params.status;
    const allowedStatus = ["intrested", "ignored"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).send("Bad request");
    }

    //toUserId and fromUserId should not be equal
    if (fromUserId === toUserId) {
      return res.status(400).send("You cannot send the request to yourself");
    }

    //if the toUserId is fake
    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(400).send("User not exisit to send connection req");
    }

    //Logic for aviod duplicate connection request
    const existingConnectionRequest = await connectionRequestModel.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });

    if (existingConnectionRequest) {
      return res.status(400).send("Connection Request Already Send");
    }

    const connectionRequest = new connectionRequestModel({
      fromUserId,
      toUserId,
      status,
    });

    const request = await connectionRequest.save();
    res.send(request);
  } catch (err) {
    res.status(400).send("Error");
  }
});

router.post("/review/:status/:requestId", authentication, async (req, res) => {
  const loggedInUser = req.user;
  const { status, requestId } = req.params;

  const allowedStatus = ["accepted", "rejected"];
  if (!allowedStatus.includes(status)) {
    return res.status(400).send("Please Enter Valid Api");
  }

  const request = await connectionRequestModel.findOne({
    _id: requestId,
    toUserId: loggedInUser._id,
    status: "intrested",
  });

  if (!request) {
    return res.status(400).send("Connection Request not found");
  }
  request.status = status;

  const data = await request.save();
  res.send(data);
});

module.exports = router;
