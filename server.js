const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// База данных в памяти для любимых собак
let favoriteDogs = [];

// GET /api/dogs/random - получить одну случайную собаку
app.get('/api/dogs/random', async (req, res) => {
  try {
    const response = await fetch('https://random.dog/woof.json');
    const data = await response.json();
    
    const randomDog = {
      id: Date.now(),
      imageUrl: data.url,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      data: randomDog,
      message: "Случайная собака получена успешно"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Ошибка при получении случайной собаки"
    });
  }
});

// GET /api/dogs/random/:count - получить несколько случайных собак
app.get('/api/dogs/random/:count', async (req, res) => {
  try {
    const count = parseInt(req.params.count) || 3;
    const dogs = [];

    // Получаем несколько собак
    for (let i = 0; i < count; i++) {
      const response = await fetch('https://random.dog/woof.json');
      const data = await response.json();
      
      dogs.push({
        id: Date.now() + i,
        imageUrl: data.url,
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      success: true,
      data: dogs,
      count: dogs.length,
      message: `${count} случайных собак получены успешно`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Ошибка при получении собак"
    });
  }
});

// GET /api/dogs/favorites - получить всех любимых собак
app.get('/api/dogs/favorites', (req, res) => {
  try {
    res.json({
      success: true,
      data: favoriteDogs,
      count: favoriteDogs.length,
      message: "Любимые собаки получены успешно"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Ошибка при получении любимых собак"
    });
  }
});

// POST /api/dogs/favorites - добавить собаку в любимые
app.post('/api/dogs/favorites', (req, res) => {
  try {
    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        error: "URL изображения обязателен"
      });
    }

    const favoriteDog = {
      id: Date.now(),
      imageUrl: imageUrl,
      addedAt: new Date().toISOString()
    };

    favoriteDogs.push(favoriteDog);

    res.status(201).json({
      success: true,
      data: favoriteDog,
      message: "Собака добавлена в любимые"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Ошибка при добавлении в любимые"
    });
  }
});

// DELETE /api/dogs/favorites/:id - удалить собаку из любимых
app.delete('/api/dogs/favorites/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const dogIndex = favoriteDogs.findIndex(dog => dog.id === id);
    
    if (dogIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Собака не найдена в любимых"
      });
    }

    const deletedDog = favoriteDogs.splice(dogIndex, 1)[0];

    res.json({
      success: true,
      data: deletedDog,
      message: "Собака удалена из любимых"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Ошибка при удалении из любимых"
    });
  }
});

// Обслуживание фронтенда
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`🌐 Откройте: http://localhost:${PORT}`);
  console.log('\n📚 API Endpoints:');
  console.log('   GET  /api/dogs/random           - Одна случайная собака');
  console.log('   GET  /api/dogs/random/:count    - Несколько случайных собак');
  console.log('   GET  /api/dogs/favorites        - Все любимые собаки');
  console.log('   POST /api/dogs/favorites        - Добавить в любимые');
  console.log('   DELETE /api/dogs/favorites/:id  - Удалить из любимых');
});