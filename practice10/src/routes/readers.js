const express = require("express");

function readersRouter(service) {
  const router = express.Router();

  router.get("/:id/fines", (req, res, next) => {
    const readerId = Number(req.params.id);
    if (req.user.role !== "librarian" && (req.user.role !== "reader" || req.user.readerId !== readerId)) {
      return res.status(403).json({ error: "Недостатньо прав" });
    }

    try {
      res.json(service.readerFines(readerId));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { readersRouter };
