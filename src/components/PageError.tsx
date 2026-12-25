import { Component, type ReactNode } from "react";
import type { PageLocale } from "@/routing/pages";

const text = {
  en: { body: "This page didn't open. Check your connection and try again.", again: "Try again" },
  fa: { body: "این صفحه باز نشد. اینترنتت رو چک کن و دوباره امتحان کن.", again: "دوباره امتحان کن" },
};

interface PageErrorProps {
  locale: PageLocale;
  children: ReactNode;
}

/** Shown when a page's script can't be loaded or fails. Without it the screen stays empty. */
export class PageError extends Component<PageErrorProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { body, again } = text[this.props.locale];

    return (
      <main
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center"
      >
        <p className="text-lg">{body}</p>
        <button
          type="button"
          className="min-h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground"
          onClick={() => window.location.reload()}
        >
          {again}
        </button>
      </main>
    );
  }
}
