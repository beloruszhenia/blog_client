# Blog Server API

REST API для блог-платформи на Node.js з MongoDB. Підтримує повну функціональність блогу: користувачі, пости, коментарі та лайки.

## 🚀 Особливості

- ✅ Автентифікація та авторизація з JWT
- ✅ Вхід через Google (OAuth з верифікацією ID Token)
- ✅ CRUD операції для користувачів, постів, коментарів
- ✅ Система лайків для постів та коментарів  
- ✅ Пагінація та фільтрація
- ✅ Валідація даних
- ✅ Обробка помилок
- ✅ Ієрархічні коментарі (відповіді на коментарі)
- ✅ Ролі користувачів (user/admin)
- ✅ Пошук по постах
- ✅ Теги для постів

## 📋 Вимоги

- Node.js >= 14.0.0
- MongoDB >= 4.0.0
- npm або yarn

## ⚙️ Встановлення

1. **Клонувати репозиторій**
   ```bash
   git clone <repository-url>
   cd blog_server
   ```

2. **Встановити залежності**
   ```bash
   npm install
   ```

3. **Налаштувати змінні оточення**
   
   Створіть файл `.env` в кореневій директорії:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/blog_db
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRES_IN=7d
   GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   ```

4. **Запустити MongoDB**
   
   Переконайтеся, що MongoDB запущено на вашій системі.

5. **Запустити сервер**
   ```bash
   # Режим розробки
   npm run dev
   
   # Продакшн режим
   npm start
   ```

Сервер буде доступний на `http://localhost:5000`

## 📚 API Документація

Документація доступна у Swagger UI та у форматі OpenAPI JSON після запуску сервера:

- Swagger UI: `http://localhost:5000/docs`
- OpenAPI JSON: `http://localhost:5000/openapi.json`

### Базова URL
```
http://localhost:5000/api
```

### Автентифікація

Для захищених маршрутів додайте заголовок:
```
Authorization: Bearer <your-jwt-token>
```

## 🔐 Користувачі (Users)
### Вхід через Google
```http
POST /api/auth/google
Content-Type: application/json

{
  "idToken": "<Google ID token from client>"
}
```
Як отримати `idToken` на фронтенді (приклад):
```javascript
import { GoogleLogin } from '@react-oauth/google';

<GoogleLogin onSuccess={({ credential }) => {
  fetch('http://localhost:5000/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: credential })
  });
}} />
```


### Реєстрація
```http
POST /api/users/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com", 
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Опис користувача"
}
```

### Вхід
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}
```

### Отримати профіль
```http
GET /api/users/profile
Authorization: Bearer <token>
```

### Оновити профіль
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John Updated",
  "bio": "Новий опис"
}
```

### Отримати користувача за ID
```http
GET /api/users/:id
```

## 📝 Пости (Posts)

### Отримати список постів
```http
GET /api/posts?page=1&limit=10&sort=-createdAt&tags=javascript,react&search=tutorial
```

Параметри запиту:
- `page` - номер сторінки (за замовчуванням: 1)
- `limit` - кількість постів на сторінку (за замовчуванням: 10, макс: 100)
- `sort` - сортування (`createdAt`, `-createdAt`, `likesCount`, `-likesCount`, тощо)
- `author` - ID автора для фільтрації
- `tags` - теги через кому
- `search` - пошук по заголовку та контенту

### Створити пост
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Мій перший пост",
  "content": "Це приклад тексту поста...",
  "excerpt": "Короткий опис поста",
  "tags": ["javascript", "webdev"],
  "featuredImage": "https://example.com/image.jpg",
  "status": "published"
}
```

### Отримати пост за ID
```http
GET /api/posts/:id
```

### Оновити пост
```http
PUT /api/posts/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Оновлений заголовок",
  "status": "published"
}
```

### Видалити пост
```http
DELETE /api/posts/:id
Authorization: Bearer <token>
```

### Отримати пости користувача
```http
GET /api/posts/user/:userId?page=1&limit=10
```

### Отримати свої чернетки
```http
GET /api/posts/my/drafts
Authorization: Bearer <token>
```

## 💬 Коментарі (Comments)

### Отримати коментарі до поста
```http
GET /api/posts/:postId/comments?page=1&limit=10&sort=createdAt
```

### Додати коментар
```http
POST /api/posts/:postId/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Це мій коментар до поста",
  "parentComment": "optional-parent-comment-id"
}
```

### Отримати коментар за ID
```http
GET /api/comments/:id
```

### Оновити коментар
```http
PUT /api/comments/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Оновлений текст коментаря"
}
```

### Видалити коментар
```http
DELETE /api/comments/:id
Authorization: Bearer <token>
```

### Отримати коментарі користувача
```http
GET /api/comments/user/:userId?page=1&limit=10
```

## ❤️ Лайки (Likes)

### Поставити/зняти лайк з поста
```http
POST /api/posts/:id/like
Authorization: Bearer <token>
```

### Зняти лайк з поста
```http
DELETE /api/posts/:id/like
Authorization: Bearer <token>
```

### Поставити/зняти лайк з коментаря
```http
POST /api/comments/:id/like
Authorization: Bearer <token>
```

### Отримати список лайків поста
```http
GET /api/posts/:id/likes
```

### Перевірити статус лайка поста
```http
GET /api/posts/:id/like-status
Authorization: Bearer <token>
```

### Отримати лайки користувача
```http
GET /api/users/:userId/likes?page=1&limit=10
```

## 📊 Приклади відповідей

### Успішна відповідь
```json
{
  "success": true,
  "message": "Операція виконана успішно",
  "data": {
    // дані
  }
}
```

### Відповідь з пагінацією
```json
{
  "success": true,
  "data": {
    "posts": [...],
    "pagination": {
      "current": 1,
      "total": 5,
      "count": 10,
      "totalPosts": 42
    }
  }
}
```

### Помилка
```json
{
  "success": false,
  "message": "Опис помилки",
  "errors": [
    {
      "field": "email",
      "message": "Email обов'язковий"
    }
  ]
}
```

## 🛠 Структура проекту

```
blog_server/
├── config/
│   ├── config.js          # Конфігурація
│   └── database.js        # Підключення до MongoDB
├── middleware/
│   ├── auth.js            # Автентифікація
│   ├── validation.js      # Валідація
│   └── errorHandler.js    # Обробка помилок
├── models/
│   ├── User.js            # Модель користувача
│   ├── Post.js            # Модель поста
│   ├── Comment.js         # Модель коментаря
│   └── Like.js            # Модель лайка
├── routes/
│   ├── users.js           # Маршрути користувачів
│   ├── posts.js           # Маршрути постів
│   ├── comments.js        # Маршрути коментарів
│   └── likes.js           # Маршрути лайків
├── app.js                 # Основний файл сервера
├── package.json           # Залежності
└── README.md             # Документація
```

## 🔧 Налаштування

### Змінні оточення

| Змінна | Опис | За замовчуванням |
|--------|------|------------------|
| `PORT` | Порт сервера | 5000 |
| `MONGODB_URI` | URI MongoDB | mongodb://localhost:27017/blog_db |
| `JWT_SECRET` | Секретний ключ JWT | - |
| `JWT_EXPIRES_IN` | Час життя токена | 7d |
| `NODE_ENV` | Режим роботи | development |
| `CLIENT_URL` | URL клієнта для CORS (застаріло, використовуйте CLIENT_URLS) | - |
| `CLIENT_URLS` | Список дозволених origin через кому (CORS) | http://localhost:3000,http://localhost:5174 |

### Статуси постів

- `draft` - Чернетка (видима тільки автору та адмінам)
- `published` - Опубліковано (видима всім)
- `archived` - Архівовано (видима тільки автору та адмінам)

### Ролі користувачів

- `user` - Звичайний користувач
- `admin` - Адміністратор (повний доступ)

## 🚦 Коди відповідей

- `200` - Успіх
- `201` - Створено
- `400` - Неправильний запит
- `401` - Не авторизовано
- `403` - Доступ заборонено
- `404` - Не знайдено
- `500` - Помилка сервера

## 🧪 Тестування

```bash
# Встановити залежності для тестування
npm install --save-dev jest supertest

# Запустити тести
npm test
```

## 📈 Продакшн

### Рекомендації для продакшн

1. **Змініть JWT_SECRET** на надійний ключ
2. **Налаштуйте CORS** для вашого домену
3. **Використовуйте HTTPS**
4. **Налаштуйте логування** (Winston, Morgan)
5. **Додайте rate limiting**
6. **Використовуйте PM2** для управління процесами

### Деплой з PM2

```bash
npm install -g pm2

# Запустити
pm2 start app.js --name "blog-api"

# Моніторинг
pm2 monit

# Автозапуск
pm2 startup
pm2 save
```

## 🤝 Внесок

1. Fork проект
2. Створіть feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit зміни (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Відкрийте Pull Request

## 📄 Ліцензія

Цей проект ліцензовано під MIT License.

## 📞 Підтримка

Якщо у вас є питання або проблеми, створіть issue в репозиторії.

---

**Створено з ❤️ для спільноти розробників**
