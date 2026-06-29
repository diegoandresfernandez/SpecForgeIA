import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { getMessages } from "@/lib/i18n/messages";

export function renderWithI18n(ui: ReactNode) {
  const messages = getMessages("en");
  return render(
    <I18nProvider locale="en" messages={messages}>
      {ui}
    </I18nProvider>,
  );
}

export { getMessages };
