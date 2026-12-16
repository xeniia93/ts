export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

const AUTH_URL = "http://localhost:3001/api/auth";

async function authRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${AUTH_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Ошибка авторизации.");
  }
  return data as T;
}

export async function registerUser(
  name: string, email: string, password: string
): Promise<AuthUser> {
  const data = await authRequest<{ user: AuthUser }>("/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password })
  });
  return data.user;
}

export async function loginUser(
  email: string, password: string
): Promise<AuthUser> {
  const data = await authRequest<{ user: AuthUser }>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  return data.user;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await authRequest<{ user: AuthUser }>("/me");
    return data.user;
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  await authRequest<{ message: string }>("/logout", {
    method: "POST"
  });
}

const $ = <T extends Element>(selector: string) =>
  document.querySelector<T>(selector)!;

export function initAuth(onAuthenticated: () => void): void {
  const authSection = $<HTMLElement>("#auth-section");
  const appContent = $<HTMLElement>("#app-content");
  const userBar = $<HTMLElement>("#user-bar");
  const loginForm = $<HTMLFormElement>("#login-form");
  const registerForm = $<HTMLFormElement>("#register-form");

  const setAuthenticated = (user: AuthUser | null): void => {
    const loggedIn = Boolean(user);
    authSection.hidden = loggedIn;
    appContent.hidden = !loggedIn;
    userBar.hidden = !loggedIn;
    if (!user) return;
    $<HTMLElement>("#current-user").textContent = `Вы вошли как: ${user.name}`;
    onAuthenticated();
  };

  const bindAuthForm = (
    form: HTMLFormElement,
    messageSelector: string,
    pendingText: string,
    fallbackError: string,
    action: (fields: Record<string, string>) => Promise<AuthUser>
  ): void => {
    const message = $<HTMLElement>(messageSelector);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      message.textContent = pendingText;
      const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
      try {
        const user = await action(fields);
        form.reset();
        message.textContent = "";
        setAuthenticated(user);
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : fallbackError;
      }
    });
  };

  $("#show-login").addEventListener("click", () => {
    loginForm.hidden = false;
    registerForm.hidden = true;
  });
  $("#show-register").addEventListener("click", () => {
    loginForm.hidden = true;
    registerForm.hidden = false;
  });

  bindAuthForm(loginForm, "#login-message", "Проверяем данные…", "Не удалось войти.", (f) =>
    loginUser(f.email, f.password)
  );
  bindAuthForm(registerForm, "#register-message", "Создаём аккаунт…", "Не удалось зарегистрироваться.", (f) =>
    registerUser(f.name, f.email, f.password)
  );

  $("#logout-button").addEventListener("click", async () => {
    try {
      await logoutUser();
      window.location.reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Не удалось выйти.");
    }
  });

  void getCurrentUser()
    .then(setAuthenticated)
    .catch(() => setAuthenticated(null));
}
