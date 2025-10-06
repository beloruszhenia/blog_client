# Blog Client (Vite + React)

SPA клієнт для Blog API. Використано React 19, Vite 7, Tailwind CSS v4.

## 🚀 Запуск

1) Встановити залежності
```bash
npm i
```

2) Налаштувати середовище (за потреби)
Створіть файл `.env` у корені:
```env
VITE_API_URL=http://localhost:5000
```
Якщо змінну не вказати, за замовчуванням буде `http://localhost:5000`.

3) Запустити дев-сервер
```bash
npm run dev
```

## 📦 Скрипти
- `npm run dev` – дев-сервер Vite
- `npm run build` – продакшн збірка
- `npm run preview` – прев’ю продакшн збірки
- `npm run lint` – лінтинг

## 🧩 Технології
- React 19 + React Router
- Vite 7
- Tailwind CSS v4 (+ `@tailwindcss/postcss`)

## 🗂 Структура
```
src/
  pages/        # Сторінки: Home, Post, Login, Register
  services/     # api.js (fetch-хелпер, токен у localStorage)
  index.css     # Tailwind + iOS-стиль компоненти (ios-*)
  App.jsx       # Лейаут + навігація
  main.jsx      # Маршрути
```

## 🔑 Аутентифікація
- Після успішного логіну токен зберігається у `localStorage` (`auth_token`).
- Захищені дії (коментарі, лайки) потребують валідного JWT.

## 🔗 Маршрути
- `/` – список постів (пошук, пагінація, сортування `-createdAt` за замовч.)
- `/post/:id` – сторінка поста, коментарі, лайк поста
- `/login` – вхід
- `/register` – реєстрація

## 🌈 Стилі (iOS-флейвор)
У `src/index.css` визначено утиліти-компоненти:
- `ios-card`, `ios-btn`, `ios-btn-ghost`, `ios-input`, `ios-nav`, `ios-link`

Tailwind v4 налаштовано через PostCSS-плагін:
```js
// postcss.config.js
export default { plugins: { '@tailwindcss/postcss': {} } }
```

## ⚙️ Налаштування API
Базовий URL береться з `VITE_API_URL`. Відповіді сервера розпаковуються з форми `{ success, data }` (див. `src/services/api.js`).

## 🧪 Перевірка інтеграції з сервером
Переконайтесь, що бекенд запущено на `http://localhost:5000` (див. `srv_docs/README.md`).

## 🛠 Усунення проблем
- Стилі не застосовуються: перевірте `postcss.config.js` (має бути `@tailwindcss/postcss`) і перезапустіть `npm run dev`.
- Помилки валідації реєстрації: повідомлення з сервера відображається на формі (агрегація `errors[].message`).
- `posts.map is not a function`: відповіді з різними формами приводяться до масиву, перезавантажте сторінку.

## 📄 Ліцензія
MIT

