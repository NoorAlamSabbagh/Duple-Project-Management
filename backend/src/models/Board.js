const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a board name'],
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'Boards',
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

boardSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'board',
  justOne: false,
});

boardSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  await this.model('Task').deleteMany({ board: this._id });
  next();
});

module.exports = mongoose.model('Board', boardSchema);
