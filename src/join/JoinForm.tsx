import { useId, useRef, useState, type FormEvent } from "react";
import { externalLinkProps } from "@/english/lib/externalLink";
import { siteLinks } from "@/english/content/site";
import { CountryOptions } from "@/member-survey/CountryOptions";
import { isEmail } from "@/member-survey/schema";
import { sendSignup } from "./api";
import { joinContent, type JoinLocale } from "./content";

interface JoinFormProps {
  locale: JoinLocale;
  onJoined: (confirm: boolean) => void;
}

type Errors = { email?: string; consent?: string };

export function JoinForm({ locale, onJoined }: JoinFormProps) {
  const t = joinContent[locale];
  const uid = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFailed(false);

    const found: Errors = {};
    if (!isEmail(email.trim())) found.email = t.errors.email;
    if (!consent) found.consent = t.errors.consent;
    setErrors(found);
    if (found.email) return emailRef.current?.focus();
    if (found.consent) return consentRef.current?.focus();

    setSending(true);
    try {
      const signup = { email: email.trim(), country: country || null, locale, consent, website };
      onJoined(await sendSignup(signup));
    } catch {
      setFailed(true);
      setSending(false);
    }
  }

  return (
    <form className="ti-survey__form" onSubmit={submit} noValidate>
      <div className="ti-survey__group">
        <div className="ti-field">
          <label className="ti-field__label" htmlFor={`${uid}-email`}>
            {t.email}
          </label>
          <input
            className="ti-input"
            id={`${uid}-email`}
            ref={emailRef}
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
          />
          {errors.email ? (
            <p className="ti-field__error" id={`${uid}-email-error`}>
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="ti-field">
          <label className="ti-field__label" htmlFor={`${uid}-country`}>
            {t.country}
            <small>{t.optional}</small>
          </label>
          <select
            className="ti-input"
            id={`${uid}-country`}
            name="country"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          >
            <option value="">{t.countryPlaceholder}</option>
            <CountryOptions locale={locale} common={t.commonCountries} all={t.allCountries} />
          </select>
        </div>

        <div className="ti-field">
          <label className="ti-consent">
            <input
              ref={consentRef}
              type="checkbox"
              name="consent"
              required
              checked={consent}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? `${uid}-consent-error` : undefined}
              onChange={(event) => {
                setConsent(event.target.checked);
                setErrors((current) => ({ ...current, consent: undefined }));
              }}
            />
            <span>{t.consent}</span>
          </label>
          {errors.consent ? (
            <p className="ti-field__error" id={`${uid}-consent-error`}>
              {errors.consent}
            </p>
          ) : null}
        </div>

        <div className="ti-survey__trap" aria-hidden="true">
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div className="ti-survey__send">
          <div role="alert">
            {failed ? <p className="ti-field__error">{t.errors.failed}</p> : null}
          </div>
          <button className="ti-button ti-button--primary" type="submit" disabled={sending}>
            {sending ? t.submitting : t.submit}
          </button>
          <p>
            {t.privacy}{" "}
            <a href={siteLinks.linkedin} {...externalLinkProps(siteLinks.linkedin)}>
              {t.linkedin}
            </a>
          </p>
        </div>
      </div>
    </form>
  );
}
