/**
 * Login window from GAME_DESIGN.md.
 *
 * Guest play stores a session in localStorage and sets the name above the
 * avatar. Username login, Google, Outlook, and email codes are the documented
 * screens only: each one stops when it would need a server or a mail service.
 * This file never stores a password and never claims an email was sent.
 */

const STORAGE_KEY = "ptit-campus-session";
const NAME_MAX = 24;

/**
 * Banned words are configurable. The list stays empty until the user supplies
 * words. A name that contains one is refused (the chat filter is a separate,
 * still-open choice).
 */
const BANNED_WORDS: readonly string[] = [];

export interface ClientSession {
  displayName: string;
  role: "guest";
  ageConfirmed16: true;
  remember: boolean;
}

type Panel = "sign-in" | "guest" | "register" | "verify" | "forgot" | "provider";

const PANEL_TITLE: Record<Panel, string> = {
  "sign-in": "Đăng nhập",
  guest: "Chơi với tư cách khách",
  register: "Tạo tài khoản",
  verify: "Xác minh email",
  forgot: "Quên mật khẩu",
  provider: "Đăng nhập",
};

/** null when the name follows the rules in GAME_DESIGN.md. */
export function nameProblem(raw: string): string | null {
  const name = raw.normalize("NFC").trim();
  if (!name) return "Không được để trống hoặc chỉ toàn dấu cách.";
  if ([...name].length > NAME_MAX) return "Tối đa 24 ký tự.";
  if (!/^[\p{L}\p{M}0-9 ]+$/u.test(name)) {
    return "Chỉ dùng chữ, số và dấu cách, không dùng ký tự đặc biệt.";
  }
  const folded = name.toLocaleLowerCase("vi");
  for (const word of BANNED_WORDS) {
    const banned = word.normalize("NFC").trim().toLocaleLowerCase("vi");
    if (banned && folded.includes(banned)) return "Tên chứa từ không được dùng.";
  }
  return null;
}

function passwordProblem(raw: string): string | null {
  if (raw.length < 6) return "Mật khẩu cần ít nhất 6 ký tự.";
  return null;
}

function emailProblem(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Cần nhập email.";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Email chưa đúng định dạng.";
  }
  return null;
}

function isStoredSession(value: unknown): value is ClientSession {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.displayName === "string" &&
    v.role === "guest" &&
    v.ageConfirmed16 === true &&
    typeof v.remember === "boolean"
  );
}

function loadRemembered(): ClientSession | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isStoredSession(data) || !data.remember || nameProblem(data.displayName)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      displayName: data.displayName.normalize("NFC").trim(),
      role: "guest",
      ageConfirmed16: true,
      remember: true,
    };
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Ignore a browser that blocks storage. */
    }
    return null;
  }
}

function persist(session: ClientSession): boolean {
  try {
    if (session.remember) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function clearStored(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* The in-memory session is cleared either way. */
  }
}

/**
 * Mounts the login window and the logout control.
 * Calls `onSession` immediately, then again when the player enters or leaves.
 */
export function mountLogin(onSession: (session: ClientSession | null) => void): void {
  const root = document.createElement("div");
  root.innerHTML = `
    <div class="login-backdrop" role="dialog" aria-modal="true" aria-labelledby="login-heading">
      <div class="login-window">
        <h1 id="login-heading">Đăng nhập</h1>
        <p class="login-help">Khuôn viên PTIT Hà Đông. Chơi khách để vào ngay. Tài khoản, Google, Outlook và email cần máy chủ, chưa nối.</p>

        <section class="login-panel" data-panel="sign-in">
          <form novalidate>
            <label class="login-field">Tên đăng nhập
              <input type="text" name="username" maxlength="24" autocomplete="username" spellcheck="false" />
            </label>
            <label class="login-field">Mật khẩu
              <input type="password" name="password" autocomplete="current-password" />
            </label>
            <label class="login-check">
              <input type="checkbox" name="remember" />
              <span>Ghi nhớ đăng nhập</span>
            </label>
            <button class="login-primary" type="submit">Đăng nhập</button>
            <p class="login-note" role="status"></p>
          </form>
          <button class="login-secondary" type="button" data-provider="google">Đăng nhập bằng Google</button>
          <button class="login-secondary" type="button" data-provider="outlook">Đăng nhập bằng Outlook</button>
          <button class="login-guest" type="button" data-go="guest">Chơi với tư cách khách<small>Vào ngay. Tên bạn nhập hiện trên đầu nhân vật.</small></button>
          <button class="login-secondary" type="button" data-go="register">Tạo tài khoản</button>
          <button class="login-text" type="button" data-go="forgot">Quên mật khẩu</button>
        </section>

        <section class="login-panel" data-panel="guest" hidden>
          <p class="login-help" data-guest-hint></p>
          <form novalidate>
            <label class="login-field">Tên hiển thị
              <input type="text" name="displayName" maxlength="24" autocomplete="nickname" spellcheck="false" />
            </label>
            <p class="login-help">Tối đa 24 ký tự. Chữ (kể cả tiếng Việt có dấu), số và dấu cách.</p>
            <label class="login-check">
              <input type="checkbox" name="age" value="yes" />
              <span>Tôi đủ 16 tuổi</span>
            </label>
            <button class="login-primary" type="submit">Vào chơi</button>
            <p class="login-note" role="status"></p>
          </form>
          <button class="login-text" type="button" data-go="sign-in">Quay lại</button>
        </section>

        <section class="login-panel" data-panel="register" hidden>
          <p class="login-help">Tên đăng nhập không được trùng, nhưng việc kiểm tra trùng cần máy chủ. Bước này chưa tạo tài khoản và chưa gửi email.</p>
          <form novalidate>
            <label class="login-field">Tên đăng nhập
              <input type="text" name="username" maxlength="24" autocomplete="username" spellcheck="false" />
            </label>
            <label class="login-field">Mật khẩu
              <input type="password" name="password" autocomplete="new-password" />
            </label>
            <p class="login-help">Ít nhất 6 ký tự. Mật khẩu không được lưu trên máy.</p>
            <label class="login-field">Email
              <input type="email" name="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" />
            </label>
            <p class="login-help">Nhà cung cấp nào cũng được. Email dùng để khôi phục mật khẩu khi đã có dịch vụ gửi thư.</p>
            <label class="login-check">
              <input type="checkbox" name="age" value="yes" />
              <span>Tôi đủ 16 tuổi</span>
            </label>
            <button class="login-primary" type="submit">Tiếp tục</button>
            <p class="login-note" role="status"></p>
          </form>
          <button class="login-text" type="button" data-go="sign-in">Quay lại</button>
        </section>

        <section class="login-panel" data-panel="verify" hidden>
          <p class="login-warn" data-verify-warn></p>
          <p class="login-help">Email trên form: <strong data-verify-email></strong></p>
          <form novalidate>
            <label class="login-field">Mã xác minh
              <input type="text" name="code" inputmode="numeric" autocomplete="one-time-code" spellcheck="false" />
            </label>
            <button class="login-primary" type="submit">Xác nhận mã</button>
            <p class="login-note" role="status"></p>
          </form>
          <button class="login-text" type="button" data-go="register">Quay lại</button>
        </section>

        <section class="login-panel" data-panel="forgot" hidden>
          <p class="login-help">Nhập email của tài khoản. Khôi phục mật khẩu cần dịch vụ gửi email.</p>
          <form novalidate>
            <label class="login-field">Email
              <input type="email" name="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" />
            </label>
            <button class="login-primary" type="submit">Gửi hướng dẫn</button>
            <p class="login-note" role="status"></p>
          </form>
          <button class="login-text" type="button" data-go="sign-in">Quay lại</button>
        </section>

        <section class="login-panel" data-panel="provider" hidden>
          <p class="login-warn" data-provider-body></p>
          <button class="login-text" type="button" data-go="sign-in">Quay lại</button>
        </section>
      </div>
    </div>
    <button class="session-logout" type="button" hidden>Đăng xuất</button>
  `;
  document.body.appendChild(root);

  const backdrop = root.querySelector<HTMLElement>(".login-backdrop")!;
  const heading = root.querySelector<HTMLElement>("#login-heading")!;
  const logoutButton = root.querySelector<HTMLButtonElement>(".session-logout")!;
  const panels = root.querySelectorAll<HTMLElement>(".login-panel");
  const rememberInput = root.querySelector<HTMLInputElement>('section[data-panel="sign-in"] input[name="remember"]')!;
  const guestHint = root.querySelector<HTMLElement>("[data-guest-hint]")!;
  const verifyWarn = root.querySelector<HTMLElement>("[data-verify-warn]")!;
  const verifyEmail = root.querySelector<HTMLElement>("[data-verify-email]")!;
  const providerBody = root.querySelector<HTMLElement>("[data-provider-body]")!;

  function noteOf(panel: Panel): HTMLElement {
    return root.querySelector<HTMLElement>(`section[data-panel="${panel}"] .login-note`)!;
  }

  function show(panel: Panel, title?: string): void {
    heading.textContent = title ?? PANEL_TITLE[panel];
    for (const el of panels) {
      const on = el.dataset.panel === panel;
      el.hidden = !on;
      if (!on) continue;
      const note = el.querySelector<HTMLElement>(".login-note");
      if (note) note.textContent = "";
      el.querySelector<HTMLElement>("input, button")?.focus();
    }
  }

  function apply(session: ClientSession | null): void {
    backdrop.hidden = session !== null;
    logoutButton.hidden = session === null;
    onSession(session);
    if (!session) show("sign-in");
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  root.querySelector<HTMLFormElement>('section[data-panel="sign-in"] form')!.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const username = String(new FormData(form).get("username") ?? "");
    const password = String(new FormData(form).get("password") ?? "");
    const problems = [nameProblem(username), passwordProblem(password)].filter((item): item is string => item !== null);
    if (problems.length > 0) {
      noteOf("sign-in").textContent = problems.join(" ");
      return;
    }
    noteOf("sign-in").textContent =
      "Chưa đăng nhập được. Game chưa có máy chủ tài khoản, nên mật khẩu không được kiểm tra và không được lưu. Hãy chơi với tư cách khách.";
  });

  root.querySelectorAll<HTMLButtonElement>("[data-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.dataset.provider;
      if (kind === "google") {
        providerBody.textContent =
          "Đây là màn hình theo tài liệu. Đăng nhập Google cần nhà cung cấp xác thực (dự kiến Supabase). Bước này chưa nối, nên bạn chưa được đăng nhập.";
        show("provider", "Đăng nhập bằng Google");
        return;
      }
      providerBody.textContent =
        "Đây là màn hình theo tài liệu. Đăng nhập Outlook (Microsoft) cần nhà cung cấp xác thực (dự kiến Supabase). Bước này chưa nối, nên bạn chưa được đăng nhập. Tài khoản @stu.ptit.edu.vn cũng chưa được nhận là sinh viên PTIT.";
      show("provider", "Đăng nhập bằng Outlook");
    });
  });

  root.querySelectorAll<HTMLButtonElement>("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = button.dataset.go as Panel;
      if (panel === "guest") {
        guestHint.textContent = rememberInput.checked
          ? "Ô Ghi nhớ đăng nhập đang bật. Tên sẽ được giữ trên trình duyệt này, lần mở sau vào thẳng game."
          : "Ô Ghi nhớ đăng nhập đang tắt. Lần mở trang sau sẽ hỏi lại. Bạn có thể quay lại để tích ô đó.";
      }
      show(panel);
    });
  });

  root.querySelector<HTMLFormElement>('section[data-panel="guest"] form')!.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const rawName = String(data.get("displayName") ?? "");
    const problems = [
      nameProblem(rawName),
      data.get("age") === "yes" ? null : "Hãy tích ô xác nhận đủ 16 tuổi.",
    ].filter((item): item is string => item !== null);
    if (problems.length > 0) {
      noteOf("guest").textContent = problems.join(" ");
      return;
    }
    const session: ClientSession = {
      displayName: rawName.normalize("NFC").trim(),
      role: "guest",
      ageConfirmed16: true,
      remember: rememberInput.checked,
    };
    const saved = persist(session);
    if (session.remember && !saved) {
      noteOf("guest").textContent = "Trình duyệt không cho lưu phiên. Bạn chưa vào game.";
      return;
    }
    apply(session);
  });

  root.querySelector<HTMLFormElement>('section[data-panel="register"] form')!.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(data.get("email") ?? "").trim();
    const problems = [
      nameProblem(String(data.get("username") ?? "")),
      passwordProblem(String(data.get("password") ?? "")),
      emailProblem(email),
      data.get("age") === "yes" ? null : "Hãy tích ô xác nhận đủ 16 tuổi.",
    ].filter((item): item is string => item !== null);
    if (problems.length > 0) {
      noteOf("register").textContent = problems.join(" ");
      return;
    }
    verifyEmail.textContent = email;
    const school = email.toLowerCase().endsWith("@stu.ptit.edu.vn");
    verifyWarn.textContent = school
      ? "Chưa gửi mã xác minh. Game chưa có dịch vụ gửi email, nên không có mã trong hộp thư. Tài khoản chưa được tạo. Email trường cũng chưa được xác minh, nên đây chưa phải sinh viên PTIT."
      : "Chưa gửi mã xác minh. Game chưa có dịch vụ gửi email, nên không có mã trong hộp thư. Tài khoản chưa được tạo.";
    const code = root.querySelector<HTMLInputElement>('section[data-panel="verify"] input[name="code"]');
    if (code) code.value = "";
    show("verify");
  });

  root.querySelector<HTMLFormElement>('section[data-panel="verify"] form')!.addEventListener("submit", (e) => {
    e.preventDefault();
    noteOf("verify").textContent = "Không xác minh được vì mã chưa được gửi. Tài khoản chưa được tạo và bạn chưa vào game.";
  });

  root.querySelector<HTMLFormElement>('section[data-panel="forgot"] form')!.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget as HTMLFormElement).get("email") ?? "");
    const problem = emailProblem(email);
    noteOf("forgot").textContent = problem
      ? problem
      : "Chưa gửi email khôi phục mật khẩu. Cần dịch vụ gửi email. Mật khẩu không đổi.";
  });

  logoutButton.addEventListener("click", () => {
    clearStored();
    apply(null);
  });

  apply(loadRemembered());
}
