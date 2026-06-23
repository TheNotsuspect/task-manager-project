module.exports = (err, req, res, next) => {
    console.error(err.stack); // Выводим ошибку в консоль бэкенда для отладки

    // Если у ошибки уже есть статус-код, берем его, иначе ставим 500 (Внутренняя ошибка сервера)
    const statusCode = err.statusCode || 500;
    
    res.status(statusCode).json({
        error: err.message || 'Внутренняя ошибка сервера'
    });
};