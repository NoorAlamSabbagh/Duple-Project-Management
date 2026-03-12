const Task = require('../models/Task');
const Board = require('../models/Board');
const Project = require('../models/Project');

// @desc    Get tasks for a board
// @route   GET /api/boards/:boardId/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { boardId } = req.params;
    const { status, assignedUser, priority, search } = req.query;

    const query = { board: boardId };

    if (status) query.status = status;
    if (assignedUser) query.assignedUser = assignedUser;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(query).populate('assignedUser', 'name email');

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedUser', 'name email')
      .populate('activityHistory.user', 'name email')
      .populate('comments.user', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new task
// @route   POST /api/boards/:boardId/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, assignedUser } = req.body;
    const { boardId } = req.params;

    const board = await Board.findById(boardId);

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    const project = await Project.findById(board.project);

    // Check if user is owner or member
    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to create tasks' });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedUser,
      board: boardId,
      project: board.project,
      activityHistory: [
        {
          user: req.user.id,
          action: 'Task created',
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findById(task.project);

    // Check if user is owner or member
    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to update tasks' });
    }

    // Track activity if status changed
    if (req.body.status && req.body.status !== task.status) {
      task.activityHistory.push({
        user: req.user.id,
        action: `Status changed from ${task.status} to ${req.body.status}`,
      });
    }

    // Track activity if board changed (for drag & drop)
    if (req.body.board && req.body.board.toString() !== task.board.toString()) {
      task.activityHistory.push({
        user: req.user.id,
        action: 'Task moved to another board',
      });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findById(task.project);

    // Check if user is owner or member
    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to delete tasks' });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.comments.push({
      user: req.user.id,
      text,
    });

    await task.save();

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
};
