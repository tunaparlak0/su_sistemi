const userService = require('../services/user.service');
const { sendError } = require('../utils/errors');

const getUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsersWithSubscriptions();
    return res.code(200).send(users);
  } catch (error) {
    return sendError(res, error, 500);
  }
};

module.exports = { getUsers };