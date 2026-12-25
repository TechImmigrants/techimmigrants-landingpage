import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendFailure, type SendFailure } from "@/lib/sendForm";
import { sendAnswers } from "./api";
import { surveyContent, type SurveyLocale } from "./content";
import { CountryOptions } from "./CountryOptions";
import {
  COUNTRY_UNDISCLOSED,
  MAX_HELP,
  MAX_ROLE_OTHER,
  multiChoice,
  requiredFields,
  singleChoice,
  type MultiField,
  type SingleField,
} from "./schema";

interface SurveyFormProps {
  locale: SurveyLocale;
  onSent: () => void;
}

type Errors = Partial<Record<string, string>>;

export function SurveyForm({ locale, onSent }: SurveyFormProps) {
  const t = surveyContent[locale];
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const [country, setCountry] = useState("");
  const [single, setSingle] = useState<Partial<Record<SingleField, string>>>({});
  const [roleOther, setRoleOther] = useState("");
  const [multi, setMulti] = useState<Record<MultiField, string[]>>({
    help: [],
    channels: [],
  });
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const [sending, setSending] = useState(false);

  const clearError = (field: string) =>
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));

  function toggle(field: MultiField, id: string) {
    setMulti((current) => {
      const selected = current[field];
      if (selected.includes(id)) {
        return { ...current, [field]: selected.filter((item) => item !== id) };
      }
      return { ...current, [field]: [...selected, id] };
    });
  }

  function validate() {
    const found: Errors = {};
    if (!country) found.country = t.errors.country;
    for (const field of requiredFields) {
      if (field !== "country" && !single[field]) found[field] = t.errors.choose;
    }
    return found;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFailure(null);

    const found = validate();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setSending(true);
    try {
      await sendAnswers({
        locale,
        country,
        ...single,
        ...multi,
        roleOther: single.role === "other" ? roleOther : "",
        website,
      });
      onSent();
    } catch (error) {
      // A browser may have filled this in, and the server refuses that.
      setWebsite("");
      setFailure(sendFailure(error));
      setSending(false);
    }
  }

  const errorId = (field: string) => `${uid}-${field}-error`;
  const describe = (field: string) => (errors[field] ? errorId(field) : undefined);
  const errorText = (field: string) =>
    errors[field] ? (
      <p className="ti-field__error" id={errorId(field)}>
        {errors[field]}
      </p>
    ) : null;

  function choices(field: SingleField | MultiField): ReactNode {
    const question = t.questions[field];
    const isSingle = field in singleChoice;
    const ids: readonly string[] = isSingle
      ? singleChoice[field as SingleField]
      : multiChoice[field as MultiField];
    const required = (requiredFields as readonly string[]).includes(field);
    const selected = isSingle ? [single[field as SingleField]] : multi[field as MultiField];
    const full = field === "help" && multi.help.length >= MAX_HELP;

    return (
      <fieldset className="ti-field" aria-describedby={describe(field)}>
        <legend>
          {question.label}
          <small>{question.hint ?? (required ? t.required : t.optional)}</small>
        </legend>
        <div className="ti-choices">
          {ids.map((id) => {
            const checked = selected.includes(id);
            return (
              <label className="ti-choice" key={id}>
                <input
                  type={isSingle ? "radio" : "checkbox"}
                  name={field}
                  value={id}
                  checked={checked}
                  disabled={full && !checked}
                  onChange={() => {
                    if (isSingle) setSingle((current) => ({ ...current, [field]: id }));
                    else toggle(field as MultiField, id);
                    clearError(field);
                  }}
                />
                <span>{question.options[id]}</span>
              </label>
            );
          })}
        </div>
        {field === "role" && single.role === "other" ? (
          <div className="ti-field ti-field--write-in">
            <label className="ti-field__label" htmlFor={`${uid}-role-other`}>
              {t.questions.roleOther.label}
              <small>{t.optional}</small>
            </label>
            <input
              className="ti-input"
              id={`${uid}-role-other`}
              name="roleOther"
              type="text"
              dir="auto"
              autoComplete="off"
              maxLength={MAX_ROLE_OTHER}
              value={roleOther}
              onChange={(event) => setRoleOther(event.target.value)}
            />
          </div>
        ) : null}
        {errorText(field)}
      </fieldset>
    );
  }

  const countryText = t.questions.country;

  return (
    <form className="ti-survey__form" ref={formRef} onSubmit={submit} noValidate>
      <section className="ti-survey__group">
        <h2>{t.sections.you}</h2>
        <div className="ti-field">
          <label className="ti-field__label" htmlFor={`${uid}-country`}>
            {countryText.label}
            <small>{t.required}</small>
          </label>
          <select
            className="ti-input"
            id={`${uid}-country`}
            name="country"
            value={country}
            aria-invalid={Boolean(errors.country)}
            aria-describedby={describe("country")}
            onChange={(event) => {
              setCountry(event.target.value);
              clearError("country");
            }}
          >
            <option value="" disabled>
              {countryText.placeholder}
            </option>
            <option value={COUNTRY_UNDISCLOSED}>{countryText.undisclosed}</option>
            <CountryOptions locale={locale} common={countryText.common} all={countryText.all} />
          </select>
          {errorText("country")}
        </div>
        {choices("stage")}
      </section>

      <section className="ti-survey__group">
        <h2>{t.sections.work}</h2>
        {choices("role")}
        {choices("experience")}
        {choices("workplace")}
      </section>

      <section className="ti-survey__group">
        <h2>{t.sections.community}</h2>
        {choices("help")}
        {choices("channels")}
      </section>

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
        <p>{t.privacy}</p>
        <div role="alert">
          {failure ? <p className="ti-field__error">{t.errors[failure]}</p> : null}
          {Object.values(errors).some(Boolean) ? (
            <p className="ti-field__error">{t.errors.summary}</p>
          ) : null}
        </div>
        <button className="ti-button ti-button--primary" type="submit" disabled={sending}>
          {sending ? t.submitting : t.submit}
        </button>
      </div>
    </form>
  );
}
