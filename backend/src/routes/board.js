const express = require('express');
const {
  getBoards,
  getBoard,
  createBoard,
  updateBoard,
  deleteBoard,
} = require('../controllers/boardController');

const router = express.Router({ mergeParams: true });

const { protect } = require('../middleware/auth');

// Re-route into other resource routers
const taskRouter = require('./task');
router.use('/:boardId/tasks', taskRouter);

router.use(protect);

router.route('/').get(getBoards).post(createBoard);
router.route('/:id').get(getBoard).put(updateBoard).delete(deleteBoard);

module.exports = router;
