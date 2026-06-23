const mongoose = require('mongoose');


const TaskHistorySchema = new mongoose.Schema({
    oldStatus: String,
    newStatus: String,
    changedAt: { type: Date, default: Date.now }
});


const TaskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    history: [TaskHistorySchema]
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);