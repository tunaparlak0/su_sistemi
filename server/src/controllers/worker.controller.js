const workerService = require('../services/worker.service');
const { sendError } = require('../utils/errors');

const createWorker = async (req, res) => {
  try {
    // Token'dan gelen admin bilgisi (id ve güncel rol adminAuth'ta veritabanından alınır)
    const result = await workerService.createWorker(req.body || {}, req.user);

    return res.code(201).send({
      message: "Personel başarıyla oluşturuldu.",
      data: result
    });
  } catch (error) {
    return sendError(res, error, 400);
  }
};

const getAllWorkers = async (req, res) => {
  try {
    // Token zaten adminAuth middleware'inden geçti, doğrudan servisi çağırıyoruz
    const workers = await workerService.getAllWorkers();

    return res.code(200).send(workers);
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const updateWorker = async (req, res) => {
  try {
    const result = await workerService.updateWorker(req.params.id, req.body || {}, req.user);
    return res.code(200).send(result);
  } catch (error) {
    return sendError(res, error, 400);
  }
};
const getWorkerLogs = async (req, res) => {
  try {
    const logs = await workerService.getWorkerLogs();
    return res.code(200).send(logs);
  } catch (error) {
    return sendError(res, error, 500);
  }
};
module.exports = { createWorker, getAllWorkers, updateWorker, getWorkerLogs };
