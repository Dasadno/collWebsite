import { isEmail, validateRegister, validateLogin, validateLead } from "./validation.js";

test("isEmail", () => {
  expect(isEmail("a@b.com")).toBe(true);
  expect(isEmail("bad")).toBe(false);
});

test("validateRegister ловит короткий пароль и плохой email", () => {
  const e = validateRegister({ name: "", email: "bad", password: "123" });
  expect(e.name).toBeTruthy();
  expect(e.email).toBeTruthy();
  expect(e.password).toBeTruthy();
});

test("validateRegister отклоняет пароль короче 8 символов", () => {
  const e = validateRegister({ name: "Анна", email: "a@b.com", password: "secret1" });
  expect(e.password).toBeTruthy();
});

test("validateRegister пропускает валидные данные", () => {
  const e = validateRegister({ name: "Анна", email: "a@b.com", password: "secret12" });
  expect(Object.keys(e)).toHaveLength(0);
});

test("validateLogin требует email и пароль", () => {
  const e = validateLogin({ email: "bad", password: "" });
  expect(e.email).toBeTruthy();
  expect(e.password).toBeTruthy();
});

test("validateLead требует заведение", () => {
  const e = validateLead({ name: "Иван", email: "i@v.com", restaurant: "" });
  expect(e.restaurant).toBeTruthy();
});
