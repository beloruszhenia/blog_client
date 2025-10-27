# Як авторизуватися в Postman через Google

## Метод 1: Через React додаток (найпростіше)

1. **Запустіть клієнт**: `npm run dev` → відкрийте `http://localhost:5173`
2. **Відкрийте DevTools**: `F12` → вкладка **Console**
3. **Виконайте код**:
   ```javascript
   localStorage.getItem('auth_token')
   ```
4. **Скопіюйте токен** і використовуйте в Postman

## Метод 2: Через Network tab

1. Увійдіть через Google в браузері
2. Відкрийте DevTools → **Network**
3. Знайдіть запит `/api/users/profile`
4. Посібте на заголовок `Authorization: Bearer <token>`
5. Скопіюйте `<token>` і використайте в Postman

## Налаштування Postman

### Для захищених запитів:

1. Відкрийте запит в Postman
2. Перейдіть на вкладку **Authorization**
3. Виберіть **Bearer Token**
4. Вставте скопійований токен
5. Натисніть **Send**

### Приклад запита:
```
GET http://localhost:5000/api/users/profile
Headers:
  Authorization: Bearer <your-token>
```

## Метод 3: Безпосередньо через /api/users/login

Якщо у вас є парольовий акаунт:

1. **POST** `http://localhost:5000/api/users/login`
2. Body (JSON):
   ```json
   {
     "email": "your@email.com",
     "password": "your-password"
   }
   ```
3. Скопіюйте `token` з відповіді
4. Використайте в Postman (Bearer Token)

## Перевірка токена

```bash
# У Postman, або через curl:
curl http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer <your-token>"
```

Якщо отримаєте профіль — токен валідний.

## Важливо

⚠️ **Токени мають строк дії** (зазвичай 7 днів за замовчуванням)
⚠️ Після виходу (`logout`) токен стає невалідним
⚠️ Для продовження роботи потрібно знову увійти

