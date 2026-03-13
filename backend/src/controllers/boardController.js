const Board = require('../models/Board');
const Project = require('../models/Project');

exports.getBoards = async (req, res, next) => {
  try {
    const boards = await Board.find({ project: req.params.projectId }).populate('tasks');

    res.status(200).json({
      success: true,
      count: boards.length,
      data: boards,
    });
  } catch (err) {
    next(err);
  }
};

exports.getBoard = async (req, res, next) => {
  try {
    const board = await Board.findById(req.params.id).populate('tasks');

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    res.status(200).json({
      success: true,
      data: board,
    });
  } catch (err) {
    next(err);
  }
};

exports.createBoard = async (req, res, next) => {
  try {
    const { name } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to create boards' });
    }

    const board = await Board.create({
      name,
      project: projectId,
    });

    res.status(201).json({
      success: true,
      data: board,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateBoard = async (req, res, next) => {
  try {
    let board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    const project = await Project.findById(board.project);

    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to update boards' });
    }

    board = await Board.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: board,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteBoard = async (req, res, next) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    const project = await Project.findById(board.project);

    if (
      project.owner.toString() !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to delete boards' });
    }

    await board.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};
