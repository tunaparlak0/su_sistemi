const meterService = require('../services/meter.service');
const { sendError } = require('../utils/errors');

const createMeter = async (req, res) => {
  try {
    const { address } = req.body;
    if (!address) {
      return res.code(400).send({ error: "Adres alanı zorunludur." });
    }

    const newMeter = await meterService.createMeter({ address }, req.user.id);
    return res.code(201).send({
      message: "Sayaç ve bağlı abonelik başarıyla oluşturuldu.",
      data: newMeter
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const getAllMeters = async (req, res) => {
  try {
    const meters = await meterService.getAllMeters();
    return res.code(200).send(meters);
  } catch (error) {
    return sendError(res, error, 500);
  }
};

module.exports = { createMeter, getAllMeters };