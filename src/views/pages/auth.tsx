import type { FC } from 'hono/jsx';
import { getDict, type Lang } from '../../i18n';
import { Icon } from '../icons';
import { Logo } from '../components';

interface AuthAsideProps {
  lang: Lang;
  title: string;
  text: string;
}

const AuthAside: FC<AuthAsideProps> = ({ lang, title, text }) => {
  const d = getDict(lang);
  return (
    <aside class="auth-aside">
      <Logo lang={lang} />
      <div class="auth-aside__content">
        <h2>{title}</h2>
        <p>{text}</p>
        <ul class="auth-aside__list">
          {d.auth.asideList.map((item) => (
            <li>{item}</li>
          ))}
        </ul>
      </div>
      <p class="auth-aside__note">{d.auth.asideNote}</p>
    </aside>
  );
};

interface LoginPageProps {
  lang: Lang;
  error?: string | null;
  email?: string;
  next?: string;
}

export const LoginPage: FC<LoginPageProps> = ({ lang, error = null, email = '', next = '' }) => {
  const d = getDict(lang);
  return (
    <div class="auth-wrap">
      <div class="container auth-grid">
        <AuthAside lang={lang} title={d.auth.loginAsideTitle} text={d.auth.loginAsideText} />
        <section class="auth-card" aria-labelledby="login-title">
          <h1 id="login-title">{d.auth.loginTitle}</h1>
          <p class="auth-card__sub">
            {d.auth.loginNoAccount}
            <a href="/register">{d.auth.loginRegisterLink}</a>
          </p>
          {error ? (
            <div class="alert alert--error" role="alert">
              <div>{error}</div>
            </div>
          ) : null}
          <form
            method="post"
            action="/login"
            class="auth-form"
            data-validate
            data-auth-form
            novalidate
          >
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <label class="field">
              <span>{d.forms.emailLabel}</span>
              <input
                type="email"
                name="email"
                value={email}
                autocomplete="email"
                placeholder={d.forms.emailPlaceholder}
                required
              />
            </label>
            <label class="field">
              <span>{d.forms.passwordLabel}</span>
              <div class="password-wrap">
                <input
                  type="password"
                  name="password"
                  autocomplete="current-password"
                  placeholder={d.forms.passwordPlaceholderLogin}
                  required
                />
                <button
                  type="button"
                  class="password-toggle"
                  data-password-toggle
                  aria-label={d.common.showPassword}
                >
                  <Icon name="eye" size={19} class="eye-on" />
                  <Icon name="eyeOff" size={19} class="eye-off" />
                </button>
              </div>
            </label>
            <div class="auth-form__row">
              <label class="checkbox">
                <input type="checkbox" name="remember" value="on" checked />
                <span class="checkbox__box" aria-hidden="true"></span>
                <span class="checkbox__label">{d.forms.rememberMe}</span>
              </label>
              <a class="auth-form__link" href="/support">
                {d.auth.loginCantSignIn}
              </a>
            </div>
            <p class="form-status" data-form-status role="alert" aria-live="polite"></p>
            <button type="submit" class="btn btn--primary btn--block btn--lg">
              {d.auth.loginSubmit}
            </button>
          </form>
          <p class="auth-card__foot">{d.auth.loginFoot}</p>
        </section>
      </div>
    </div>
  );
};

interface RegisterPageProps {
  lang: Lang;
  error?: string | null;
  name?: string;
  email?: string;
  phone?: string;
  next?: string;
}

export const RegisterPage: FC<RegisterPageProps> = ({
  lang,
  error = null,
  name = '',
  email = '',
  phone = '',
  next = '',
}) => {
  const d = getDict(lang);
  return (
    <div class="auth-wrap">
      <div class="container auth-grid">
        <AuthAside lang={lang} title={d.auth.registerAsideTitle} text={d.auth.registerAsideText} />
        <section class="auth-card" aria-labelledby="register-title">
          <h1 id="register-title">{d.auth.registerTitle}</h1>
          <p class="auth-card__sub">
            {d.auth.registerHasAccount}
            <a href="/login">{d.auth.registerLoginLink}</a>
          </p>
          {error ? (
            <div class="alert alert--error" role="alert">
              <div>{error}</div>
            </div>
          ) : null}
          <form
            method="post"
            action="/register"
            class="auth-form"
            data-validate
            data-auth-form
            data-register-form
            novalidate
          >
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <label class="field">
              <span>{d.forms.nameLabel}</span>
              <input
                type="text"
                name="name"
                value={name}
                autocomplete="name"
                placeholder={d.forms.fullNamePlaceholder}
                required
                minlength={2}
                maxlength={80}
              />
            </label>
            <div class="form-row">
              <label class="field">
                <span>{d.forms.emailLabel}</span>
                <input
                  type="email"
                  name="email"
                  value={email}
                  autocomplete="email"
                  placeholder={d.forms.emailPlaceholder}
                  required
                />
              </label>
              <label class="field">
                <span>
                  {d.forms.phoneLabel} <small>{d.common.optional}</small>
                </span>
                <input
                  type="tel"
                  name="phone"
                  value={phone}
                  autocomplete="tel"
                  placeholder={d.forms.phonePlaceholder}
                  maxlength={20}
                />
              </label>
            </div>
            <label class="field">
              <span>{d.forms.passwordLabel}</span>
              <div class="password-wrap">
                <input
                  type="password"
                  name="password"
                  autocomplete="new-password"
                  placeholder={d.forms.passwordPlaceholderRegister}
                  required
                  minlength={8}
                  maxlength={128}
                />
                <button
                  type="button"
                  class="password-toggle"
                  data-password-toggle
                  aria-label={d.common.showPassword}
                >
                  <Icon name="eye" size={19} class="eye-on" />
                  <Icon name="eyeOff" size={19} class="eye-off" />
                </button>
              </div>
            </label>
            <label class="field">
              <span>{d.forms.passwordConfirmLabel}</span>
              <div class="password-wrap">
                <input
                  type="password"
                  name="password_confirm"
                  autocomplete="new-password"
                  placeholder={d.forms.passwordConfirmPlaceholder}
                  required
                  minlength={8}
                  maxlength={128}
                />
                <button
                  type="button"
                  class="password-toggle"
                  data-password-toggle
                  aria-label={d.common.showPassword}
                >
                  <Icon name="eye" size={19} class="eye-on" />
                  <Icon name="eyeOff" size={19} class="eye-off" />
                </button>
              </div>
            </label>
            <p class="form-status" data-register-status role="alert" aria-live="polite"></p>
            <div class="checkbox-group">
              <label class="checkbox">
                <input type="checkbox" name="consent" value="on" required />
                <span class="checkbox__box" aria-hidden="true"></span>
                <span class="checkbox__label">
                  {d.forms.consentPrefix}
                  <a href="/privacy">{d.forms.consentPrivacyLink}</a>
                  {d.forms.consentOfferMiddle}
                  <a href="/offer">{d.forms.consentOfferLink}</a>
                </span>
              </label>
            </div>
            <button type="submit" class="btn btn--primary btn--block btn--lg">
              {d.auth.registerSubmit}
            </button>
          </form>
          <p class="auth-card__foot">
            {d.auth.registerFoot}
            <a href="/support">{d.auth.registerHelpLink}</a>
          </p>
        </section>
      </div>
    </div>
  );
};
