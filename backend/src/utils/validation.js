const validator = require("validator");

const validateSignup = (req) => {
  const { firstName, emailId, password } = req.body;
  if (!firstName) {
    throw new Error("Please Enter Firstname");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("Email id is not in a proper format");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error(
      "Please enter 1 uppercase 1 lowercase 1 number and 1 symbol and atlease 8 char in password"
    );
  }
};

module.exports = validateSignup;
