import { forwardRef, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { commonCountries } from "@/member-survey/countries";
import { countryFromText, countryList, searchCountries, type Country } from "./countrySearch";
import { joinContent, type JoinLocale } from "./content";

interface CountryFieldProps {
  id: string;
  locale: JoinLocale;
  /** The chosen country code, or "" while there is none. */
  value: string;
  onChange: (code: string) => void;
  error?: string;
}

/** Type a few letters of a country, or open the list and pick one. */
export const CountryField = forwardRef<HTMLInputElement, CountryFieldProps>(function CountryField(
  { id, locale, value, onChange, error },
  ref,
) {
  const t = joinContent[locale];
  const listRef = useRef<HTMLDivElement>(null);
  const countries = useMemo(() => countryList(locale), [locale]);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const searching = text.trim() !== "" && !value;
  const groups = useMemo(() => {
    if (searching) return [{ label: "", items: searchCountries(countries, text) }];
    const common = commonCountries.flatMap((code) => countries.find((c) => c.code === code) ?? []);
    const rest = countries.filter((country) => !commonCountries.includes(country.code));
    return [
      { label: t.commonCountries, items: common },
      { label: t.allCountries, items: rest },
    ];
  }, [countries, searching, t, text]);
  const options = groups.flatMap((group) => group.items);

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function show() {
    setActive(options.findIndex((country) => country.code === value));
    setOpen(true);
  }

  function pick(country: Country) {
    setText(country.name);
    onChange(country.code);
    setOpen(false);
    setActive(-1);
  }

  function type(next: string) {
    setText(next);
    onChange("");
    setOpen(true);
    setActive(next.trim() ? 0 : -1);
  }

  function leave() {
    setOpen(false);
    // Someone who typed the whole name, or enough of it, doesn't have to pick it too.
    const meant = value ? undefined : countryFromText(countries, text);
    if (meant) pick(meant);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      if (!options.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      const from = active < 0 && step < 0 ? 0 : active;
      setActive((from + step + options.length) % options.length);
    } else if (event.key === "Enter" && open && options[active]) {
      event.preventDefault();
      pick(options[active]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  let index = -1;
  return (
    <div className="ti-field">
      <label className="ti-field__label" htmlFor={id}>
        {t.country}
      </label>
      <div className="ti-country">
        <input
          className="ti-input"
          id={id}
          ref={ref}
          name="country"
          type="text"
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          required
          placeholder={t.countryPlaceholder}
          value={text}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${id}-${options[active].code}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onClick={() => !open && show()}
          onFocus={(event) => event.target.select()}
          onBlur={leave}
          onChange={(event) => type(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <div
          className="ti-country__list"
          id={`${id}-list`}
          ref={listRef}
          role="listbox"
          aria-label={t.country}
          hidden={!open || options.length === 0}
          // Keeps the cursor in the field, so the list stays open while it is scrolled or tapped.
          onMouseDown={(event) => event.preventDefault()}
        >
          {open
            ? groups.map((group) => (
                <div key={group.label} role="group" aria-label={group.label || t.country}>
                  {group.label ? (
                    <div className="ti-country__heading" aria-hidden="true">
                      {group.label}
                    </div>
                  ) : null}
                  {group.items.map((country) => {
                    index += 1;
                    const position = index;
                    return (
                      <div
                        key={country.code}
                        className="ti-country__option"
                        id={`${id}-${country.code}`}
                        role="option"
                        aria-selected={country.code === value}
                        data-active={position === active}
                        onMouseMove={() => position !== active && setActive(position)}
                        onClick={() => pick(country)}
                      >
                        {country.name}
                      </div>
                    );
                  })}
                </div>
              ))
            : null}
        </div>
        <p className="ti-country__none" role="status">
          {open && searching && options.length === 0 ? t.countryNone : ""}
        </p>
      </div>
      {error ? (
        <p className="ti-field__error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
});
