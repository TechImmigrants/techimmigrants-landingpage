import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { sendFailure, type SendFailure } from "@/lib/sendForm";
import "@/guest/guest.css";
import { sendPartnerRequest } from "./api";
import { partnersContent, partnersEmail, type PartnersLocale } from "./content";
import {
  kindChoices,
  limits,
  parsePartnerRequest,
  type KindChoice,
  type PartnerField,
} from "./schema";

type TextField = Exclude<PartnerField, "kinds">;
type Control = HTMLInputElement | HTMLTextAreaElement;

const empty: Record<TextField | "website", string> = {
  company: "",
  name: "",
  email: "",
  link: "",
  message: "",
  website: "",
};

const latin = { dir: "ltr", autoCapitalize: "none", spellCheck: false } as const;

export function PartnerForm({ locale }: { locale: PartnersLocale }) {
  const { form: t, ideas, emailSubject } = partnersContent[locale];
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [kinds, setKinds] = useState<KindChoice[]>([]);
  const [values, setValues] = useState(empty);
  const [wrong, setWrong] = useState<PartnerField | null>(null);
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function change({ target }: ChangeEvent<Control>) {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    if (target.name === wrong) setWrong(null);
  }

  function toggle(kind: KindChoice) {
    setKinds((current) =>
      current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind],
    );
    // Whether a message is needed depends on the choice too.
    if (wrong === "kinds" || wrong === "message") setWrong(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFailure(null);

    const parsed = parsePartnerRequest({ ...values, kinds, locale });
    if (parsed.ok === false) {
      if (parsed.field === "body") return setFailure("failed");
      setWrong(parsed.field);
      formRef.current?.querySelector<Control>(`[name="${parsed.field}"]`)?.focus();
      return;
    }
    setWrong(null);

    setSending(true);
    try {
      await sendPartnerRequest({ ...parsed.request, website: values.website });
      setSent(true);
    } catch (error) {
      // A browser may have filled this in, and the server refuses that.
      setValues((current) => ({ ...current, website: "" }));
      setFailure(sendFailure(error));
      setSending(false);
    }
  }

  if (sent) return <Thanks locale={locale} />;

  const describedBy = (name: PartnerField, hint = false) =>
    [hint && `${uid}-${name}-hint`, wrong === name && `${uid}-${name}-error`]
      .filter(Boolean)
      .join(" ") || undefined;

  /** What every text control needs, including the ids that connect it to its hint and error. */
  const control = (name: TextField, hint = false) => ({
    className: "ti-input",
    id: `${uid}-${name}`,
    name,
    value: values[name],
    "aria-invalid": wrong === name,
    "aria-describedby": describedBy(name, hint),
    onChange: change,
  });

  const label = (name: TextField, optional = false) => (
    <label className="ti-field__label" htmlFor={`${uid}-${name}`}>
      {t.labels[name]}
      {optional ? <small>{t.optional}</small> : null}
    </label>
  );

  const error = (name: PartnerField) =>
    wrong === name ? (
      <p className="ti-field__error" id={`${uid}-${name}-error`}>
        {t.errors[name]}
      </p>
    ) : null;

  return (
    <>
      <h2 id="partners-form">{t.title}</h2>
      <p>{t.lead}</p>
      <form className="ti-survey__group" ref={formRef} onSubmit={submit} noValidate>
        <fieldset className="ti-field" aria-describedby={describedBy("kinds")}>
          <legend>
            {t.labels.kinds}
            <small>{t.kindsHint}</small>
          </legend>
          <div className="ti-choices">
            {kindChoices.map((kind) => (
              <label className="ti-choice" key={kind}>
                <input
                  type="checkbox"
                  name="kinds"
                  value={kind}
                  checked={kinds.includes(kind)}
                  onChange={() => toggle(kind)}
                />
                <span>{kind === "other" ? t.other : ideas.items[kind].title}</span>
              </label>
            ))}
          </div>
          {error("kinds")}
        </fieldset>

        <div className="ti-partners__pair">
          <div className="ti-field">
            {label("company")}
            <input
              {...control("company")}
              type="text"
              autoComplete="organization"
              maxLength={limits.company}
              required
            />
            {error("company")}
          </div>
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
        </div>

        <div className="ti-field">
          {label("message", !kinds.includes("other"))}
          <p className="ti-guest__hint" id={`${uid}-message-hint`}>
            {t.messageHint}
          </p>
          <textarea
            {...control("message", true)}
            rows={4}
            maxLength={limits.message}
            required={kinds.includes("other")}
          />
          {error("message")}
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
          <p>{t.privacy}</p>
        </div>
      </form>
      <p className="ti-partners__note">
        {t.byEmail}{" "}
        <a
          className="ti-partners__address"
          href={`mailto:${partnersEmail}?subject=${encodeURIComponent(emailSubject)}`}
          dir="ltr"
        >
          {partnersEmail}
        </a>
      </p>
    </>
  );
}

function Thanks({ locale }: { locale: PartnersLocale }) {
  const { thanks: t } = partnersContent[locale].form;
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form was taller than this, so bring the answer into view and read it out.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="ti-partners__thanks">
      <h2 id="partners-form" ref={headingRef} tabIndex={-1}>
        {t.title}
      </h2>
      <p>{t.body}</p>
    </div>
  );
}
