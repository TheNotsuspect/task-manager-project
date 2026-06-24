const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());

require('./models/User');
require('./models/Task');

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');



app.post('/api/register', async (req, res, next) => {
    try {
        const { username, email, password } = req.body;


        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Все поля (username, email, password) обязательны' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'Пароль должен быть не менее 6 символов' });
        }

        //email check
        const existingUser = await mongoose.model('User').findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
        }

        const user = new (mongoose.model('User'))({ username, email, password });
        await user.save();

        res.status(201).json({ message: 'Пользователь успешно зарегистрирован!' });
    } catch (err) {
        next(err);
    }
});


app.post('/api/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Пожалуйста, введите email и пароль' });
        }

        const user = await mongoose.model('User').findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }


        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        //jwt creating
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        
        res.json({
            token,
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (err) {
        next(err);
    }
});


app.get('/api/profile', authMiddleware, async (req, res, next) => {
    try {
        const user = await mongoose.model('User').findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        next(err);
    }
});



app.post('/api/resource', authMiddleware, async (req, res, next) => {
    try {
        const { title, description } = req.body;
        if (!title) {
            return res.status(400).json({ error: 'Название задачи обязательно' });
        }

        const task = new (mongoose.model('Task'))({
            title,
            description,
            user: req.user.id
        });

        await task.save();
        res.status(201).json(task);
    } catch (err) {
        next(err);
    }
});


app.get('/api/resource', authMiddleware, async (req, res, next) => {
    try {
        const { search, status, page = 1, limit = 5 } = req.query;
        const query = { user: req.user.id };


        if (search) {
            query.title = { $regex: search, $options: 'i' }; 
        }


        if (status && status !== 'all') {
            query.status = status;
        }


        const skip = (parseInt(page) - 1) * parseInt(limit);

        const tasks = await mongoose.model('Task')
            .find(query)
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const totalTasks = await mongoose.model('Task').countDocuments(query);

        res.json({
            tasks,
            totalPages: Math.ceil(totalTasks / limit),
            currentPage: parseInt(page)
        });
    } catch (err) {
        next(err);
    }
});


app.put('/api/resource/:id', authMiddleware, async (req, res, next) => {
    try {
        const { title, description, status } = req.body;
        

        const task = await mongoose.model('Task').findOne({ _id: req.params.id, user: req.user.id });
        if (!task) {
            return res.status(404).json({ error: 'Задача не найдена или у вас нет прав' });
        }


        if (status && status !== task.status) {
            task.history.push({
                oldStatus: task.status,
                newStatus: status
            });
            task.status = status;
        }

        if (title) task.title = title;
        if (description !== undefined) task.description = description;

        await task.save();
        res.json(task);
    } catch (err) {
        next(err);
    }
});


app.delete('/api/resource/:id', authMiddleware, async (req, res, next) => {
    try {
        const task = await mongoose.model('Task').findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if (!task) {
            return res.status(404).json({ error: 'Задача не найдена или у вас нет прав' });
        }
        res.json({ message: 'Задача успешно удалена' });
    } catch (err) {
        next(err);
    }
});


app.use(errorHandler);


app.use(express.static('public'));


app.get('/test', (req, res) => {
    res.json({ message: "Бэкенд работает!" });
});

const PORT = process.env.PORT || 3000;


const dbUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager';

mongoose.connect(dbUrl, { dbName: 'taskmanager' })
  .then(() => console.log('Успешное подключение к MongoDB!'))
  .catch(err => console.error('Ошибка подключения:', err));

app.listen(PORT, () => {
    console.log(`Сервер успешно запущен на http://localhost:${PORT}`);
});