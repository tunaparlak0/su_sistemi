const permissionService = require('../services/permission.service');
const { sendError } = require('../utils/errors');

const getPermissions = async (req, res) => {
  try {
    return res.code(200).send(await permissionService.getMatrix());
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const updatePermissions = async (req, res) => {
  try {
    const result = await permissionService.updateMatrix(req.body?.matrix, req.user);
    return res.code(200).send({ message: "Yetkiler başarıyla güncellendi.", data: result });
  } catch (error) {
    return sendError(res, error, 400);
  }
};

module.exports = { getPermissions, updatePermissions };
