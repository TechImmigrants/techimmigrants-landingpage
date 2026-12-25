import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { externalLinkProps } from "@/english/lib/externalLink";
import { siteLinks } from "@/english/content/site";
import { sendFailure, type SendFailure } from "@/lib/sendForm";
import { CountryOptions } from "@/member-survey/CountryOptions";
import { sendGuestRequest } from "./api";
import { guestContent, type GuestLocale } from "./content";
import { limits, parseGuestRequest, type GuestField } from "./schema";

interface GuestFormProps {
  locale: GuestLocale;
  onSent: () => void;
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const empty: Record<GuestField | "website", string> = {
  name: "",
  email: "",
  role: "",
  country: "",
  link: "",
  topic: "",
  website: "",
};

export function GuestForm({ locale, onSent }: GuestFormProps) {
  const t = guestContent[locale];
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(empty);
  const [wrong, setWrong] = useState<GuestField | null>(null);
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const [sending, setSending] = useState(false);

  function change({ target }: ChangeEvent<Control>) {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    if (target.name === wrong) setWrong(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFailure(null);

    const parsed = parseGuestRequest({ ...values, country: values.country || null, locale });
    if (parsed.ok === false) {
      if (parsed.field === "body") return setFailure("failed");
      setWrong(parsed.field);
      formRef.current?.querySelector<Control>(`[name="${parsed.field}"]`)?.focus();
      return;
    }
    setWrong(null);

    setSending(true);
    try {
      await sendGuestRequest({ ...parsed.request, website: values.website });
      onSent();
    } catch (error) {
      // A browser may have filled this in, and the server refuses that.
      setValues((current) => ({ ...current, website: "" }));
      setFailure(sendFailure(error));
      setSending(false);
    }
  }

  /** What every control needs, including the ids that connect it to its hint and error. */
  const control = (name: GuestField, hint = false) => ({
    className: "ti-input",
    id: `${uid}-${name}`,
    name,
    value: values[name],
    "aria-invalid": wrong === name,
    "aria-describedby":
      [hint && `${uid}-${name}-hint`, wrong === name && `${uid}-${name}-error`]
        .filter(Boolean)
        .join(" ") || undefined,
    onChange: change,
  });

  const label = (name: GuestField, optional = false) => (
    <label className="ti-field__label" htmlFor={`${uid}-${name}`}>
      {t[name]}
      {optional ? <small>{t.optional}</small> : null}
    </label>
  );

  const hint = (name: "role" | "topic") => (
    <p className="ti-guest__hint" id={`${uid}-${name}-hint`}>
      {t[`${name}Hint`]}
    </p>
  );

  const error = (name: GuestField) =>
    wrong === name ? (
      <p className="ti-field__error" id={`${uid}-${name}-error`}>
        {t.errors[name]}
      </p>
    ) : null;

  const latin: InputHTMLAttributes<HTMLInputElement> = {
    dir: "ltr",
    autoCapitalize: "none",
    spellCheck: false,
  };

  return (
    <form className="ti-survey__form" ref={formRef} onSubmit={submit} noValidate>
      <div className="ti-survey__group">
        <div className="ti-field">
          {label("name")}
          <input {...control("name")} type="text" autoComplete="name" maxLength={limits.name} required />
          {error("name")}
        </div>

        <div className="ti-field">
          {label("email")}
          <input
            {...control("email")}
            {...latin}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
          {error("email")}
        </div>

        <div className="ti-field">
          {label("role")}
          {hint("role")}
          <input {...control("role", true)} type="text" maxLength={limits.role} required />
          {error("role")}
        </div>

        <div className="ti-field">
          {label("country", true)}
          <select {...control("country")}>
            <option value="">{t.countryPlaceholder}</option>
            <CountryOptions locale={locale} common={t.commonCountries} all={t.allCountries} />
          </select>
          {error("country")}
        </div>

        <div className="ti-field">
          {label("link", true)}
          <input
            {...control("link")}
            {...latin}
            type="text"
            inputMode="url"
            autoComplete="url"
            maxLength={limits.link}
          />
          {error("link")}
        </div>

        <div className="ti-field">
          {label("topic")}
          {hint("topic")}
          <textarea {...control("topic", true)} rows={5} maxLength={limits.topic} required />
          {error("topic")}
        </div>

        <div className="ti-survey__trap" aria-hidden="true">
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={change}
          />
        </div>

        <div className="ti-survey__send">
          <div role="alert">
            {failure ? <p className="ti-field__error">{t.errors[failure]}</p> : null}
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
