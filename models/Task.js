const mongoose = require('mongoose');

// Сущность 3: Вложенная схема логирования изменений статуса (для выполнения критерия связанных сущностей)
const TaskHistorySchema = new mongoose.Schema({
    oldStatus: String,
    newStatus: String,
    changedAt: { type: Date, default: Date.now }
});

// Сущность 2: Основная схема Задачи (Ресурса)
const TaskSchema = new mongoose.Schema({
    title: { type: String, required: true }, // Поле 1
    description: { type: String }, // Поле 2
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' }, // Поле 3
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Связь с сущностью User
    history: [TaskHistorySchema] // Связь со вложенной сущностью истории
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);