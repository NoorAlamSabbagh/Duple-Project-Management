const express = require('express');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  inviteMember,
} = require('../controllers/projectController');

const router = express.Router();

const { protect } = require('../middleware/auth');

// Re-route into other resource routers
const boardRouter = require('./board');
router.use('/:projectId/boards', boardRouter);

router.use(protect);

router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProject).put(updateProject).delete(deleteProject);
router.route('/:id/invite').post(inviteMember);

module.exports = router;
