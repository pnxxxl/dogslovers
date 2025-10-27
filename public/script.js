class DogApp {
    constructor() {
        this.baseUrl = '/api';
        this.currentSingleDog = null;
        this.currentModalDog = null;
        this.init();
    }

    init() {
        this.initModal();
        this.getRandomDog();
    }

    initModal() {
        // Закрытие модалки по клику на крестик
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Закрытие модалки по клику вне контента
        document.getElementById('dogModal').addEventListener('click', (e) => {
            if (e.target.id === 'dogModal') {
                this.closeModal();
            }
        });

        // Закрытие по ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // Показать собаку в модалке
    showDogInModal(dog, isFavorite = false) {
        this.currentModalDog = dog;
        this.currentModalDog.isFavorite = isFavorite;
        
        const modal = document.getElementById('dogModal');
        const modalImage = document.getElementById('modalDogImage');
        const removeBtn = document.querySelector('.modal-actions .btn-danger');
        
        modalImage.src = dog.imageUrl;
        modalImage.alt = isFavorite ? 'Любимая собака' : 'Случайная собака';
        modalImage.onerror = () => {
            modalImage.src = 'https://via.placeholder.com/800x600/667eea/ffffff?text=Собака+не+найдена';
        };

        // Показываем/скрываем кнопку удаления в зависимости от контекста
        removeBtn.style.display = isFavorite ? 'flex' : 'none';
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('dogModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentModalDog = null;
    }

    // Удалить текущую собаку из модалки (если она в любимых)
    async removeCurrentModalDog() {
        if (this.currentModalDog && this.currentModalDog.id) {
            await this.removeFromFavorites(this.currentModalDog.id);
            this.closeModal();
        }
    }

    // Функция отображения одной собаки
    displaySingleDog(dog) {
        const img = document.getElementById('singleDogImage');
        img.src = dog.imageUrl;
        img.alt = 'Случайная собака';
        img.onerror = () => {
            img.src = 'https://via.placeholder.com/500x400/667eea/ffffff?text=Собака+не+найдена';
        };
        
        // Делаем только изображение кликабельным
        img.style.cursor = 'pointer';
        img.onclick = () => {
            this.showDogInModal(dog);
        };
        
        this.currentSingleDog = dog;
    }

    // Функция отображения нескольких собак
    displayMultipleDogs(dogs) {
        const grid = document.getElementById('multipleDogsGrid');
        grid.innerHTML = dogs.map(dog => `
            <div class="dog-card">
                <img src="${dog.imageUrl}" alt="Случайная собака" class="dog-image clickable-image"
                     onerror="this.src='https://via.placeholder.com/300x250/667eea/ffffff?text=Собака+не+найдена'"
                     onclick="app.showDogInModal(${this.escapeDogData(dog)})">
                <button class="favorite-overlay" onclick="app.addToFavoritesFromGrid(${dog.id}, '${dog.imageUrl.replace(/'/g, "\\'")}')">
                    <i class="far fa-heart"></i>
                </button>
            </div>
        `).join('');
    }

    // Функция отображения любимых собак
    displayFavoriteDogs(dogs) {
        const grid = document.getElementById('favoriteDogsGrid');
        const emptyState = document.getElementById('emptyFavorites');
        
        if (dogs.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }
        
        grid.style.display = 'grid';
        emptyState.style.display = 'none';
        
        grid.innerHTML = dogs.map(dog => `
            <div class="dog-card">
                <img src="${dog.imageUrl}" alt="Любимая собака" class="dog-image clickable-image"
                     onerror="this.src='https://via.placeholder.com/300x250/667eea/ffffff?text=Собака+не+найдена'"
                     onclick="app.showDogInModal(${this.escapeDogData(dog)}, true)">
                <button class="favorite-overlay favorited" onclick="app.removeFromFavorites(${dog.id})">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        `).join('');
    }

    // Вспомогательная функция для экранирования данных собаки
    escapeDogData(dog) {
        return JSON.stringify(dog).replace(/"/g, '&quot;');
    }

    async getRandomDog() {
        this.showLoading();
        this.hideAllSections();
        
        try {
            const response = await fetch(`${this.baseUrl}/dogs/random`);
            const data = await response.json();
            
            if (data.success) {
                this.currentSingleDog = data.data;
                this.displaySingleDog(data.data);
                document.getElementById('singleDogSection').style.display = 'block';
            } else {
                this.showError('Не удалось загрузить собаку 😢');
            }
        } catch (error) {
            this.showError('Ошибка соединения с сервером');
        } finally {
            this.hideLoading();
        }
    }

    async getMultipleDogs(count = 3) {
        this.showLoading();
        this.hideAllSections();
        
        try {
            const response = await fetch(`${this.baseUrl}/dogs/random/${count}`);
            const data = await response.json();
            
            if (data.success) {
                this.displayMultipleDogs(data.data);
                document.getElementById('multipleDogsSection').style.display = 'block';
            } else {
                this.showError('Не удалось загрузить собак 😢');
            }
        } catch (error) {
            this.showError('Ошибка соединения с сервером');
        } finally {
            this.hideLoading();
        }
    }

    async getFavoriteDogs() {
        this.showLoading();
        this.hideAllSections();
        
        try {
            const response = await fetch(`${this.baseUrl}/dogs/favorites`);
            const data = await response.json();
            
            if (data.success) {
                this.displayFavoriteDogs(data.data);
                document.getElementById('favoriteDogsSection').style.display = 'block';
            } else {
                this.showError('Не удалось загрузить любимых собак');
            }
        } catch (error) {
            this.showError('Ошибка соединения с сервером');
        } finally {
            this.hideLoading();
        }
    }

    async addToFavorites(dog) {
        if (!dog) return;
        
        try {
            const response = await fetch(`${this.baseUrl}/dogs/favorites`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    imageUrl: dog.imageUrl
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showMessage('🐕 Собака добавлена в любимые!', 'success');
            } else {
                this.showError('Не удалось добавить в любимые');
            }
        } catch (error) {
            this.showError('Ошибка при добавлении в любимые');
        }
    }

    async removeFromFavorites(dogId) {
        try {
            const response = await fetch(`${this.baseUrl}/dogs/favorites/${dogId}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showMessage('Собака удалена из любимых', 'success');
                this.getFavoriteDogs();
            } else {
                this.showError('Не удалось удалить из любимых');
            }
        } catch (error) {
            this.showError('Ошибка при удаления из любимых');
        }
    }

    async addToFavoritesFromGrid(dogId, imageUrl) {
        const dog = {
            id: dogId,
            imageUrl: imageUrl
        };
        await this.addToFavorites(dog);
    }

    addCurrentToFavorites() {
        if (this.currentSingleDog) {
            this.addToFavorites(this.currentSingleDog);
        } else {
            this.showError('Нет текущей собаки для добавления');
        }
    }

    hideAllSections() {
        document.getElementById('singleDogSection').style.display = 'none';
        document.getElementById('multipleDogsSection').style.display = 'none';
        document.getElementById('favoriteDogsSection').style.display = 'none';
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
    }

    hideLoading() {
        document.getElementById('loading').style.display = 'none';
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showMessage(message, type = 'info') {
        if (type === 'error') {
            alert(`❌ ${message}`);
        } else {
            alert(`✅ ${message}`);
        }
    }
}

// Инициализация приложения
const app = new DogApp();

// Глобальные функции для HTML
function getRandomDog() { app.getRandomDog(); }
function getMultipleDogs(count) { app.getMultipleDogs(count); }
function getFavoriteDogs() { app.getFavoriteDogs(); }
function addToFavorites(dog) { app.addToFavorites(dog); }
function addCurrentToFavorites() { app.addCurrentToFavorites(); }
function closeModal() { app.closeModal(); }
function removeCurrentModalDog() { app.removeCurrentModalDog(); }