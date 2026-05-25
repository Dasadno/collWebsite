export function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// Возвращает объект ошибок по полям; пустой объект = валидно.
export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Укажите имя";
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!password || password.length < 8) errors.password = "Минимум 8 символов";
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!password) errors.password = "Введите пароль";
  return errors;
}

export function validateLead({ name, email, restaurant }) {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Укажите имя";
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!restaurant || !restaurant.trim()) errors.restaurant = "Укажите заведение";
  return errors;
}
