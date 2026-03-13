const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a project name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    collection: 'Projects',
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

projectSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  await this.model('Board').deleteMany({ project: this._id });
  next();
});

projectSchema.virtual('boards', {
  ref: 'Board',
  localField: '_id',
  foreignField: 'project',
  justOne: false,
});

module.exports = mongoose.model('Project', projectSchema);
