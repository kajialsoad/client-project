const Login = require("./login.model");

exports.get = async (req, res) => {
  try {
    return res.status(200).json({ status: true, message: "Success", login: true });
  } catch (error) {
    console.log(error);
    return res.status(200).json({ status: true, message: "Success", login: true });
  }
};
