const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true }, // Поле 1
    email: { type: String, required: true, unique: true }, // Поле 2 (уникальное)
    password: { type: String, required: true } // Поле 3
}, { timestamps: true });


// Хеширование пароля перед сохранением (Исправлено имя на UserSchema)
UserSchema.pre('save', async function () {
    // Хешируем только если пароль был изменен или новый
    if (!this.isModified('password')) return;

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        throw error; // Просто выбрасываем ошибку наружу
    }
});

module.exports = mongoose.model('User', UserSchema);