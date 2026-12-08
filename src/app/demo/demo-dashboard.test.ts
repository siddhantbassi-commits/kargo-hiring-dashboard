// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DemoDashboard } from "./demo-dashboard";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("lets a reviewer process a sample, edit a draft, simulate send and reset without network access", () => {
  const network = vi.fn(() => { throw new Error("Demo attempted network access"); });
  vi.stubGlobal("fetch", network);
  render(createElement(DemoDashboard));
  fireEvent.click(screen.getByRole("button", { name: "Sample CV" }));
  fireEvent.change(screen.getByLabelText("Sample applicant"), { target: { value: "sample-3" } });
  expect(screen.getByText(/\[REDACTED_EMAIL\]/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Run sample pipeline" }));
  expect(screen.getByRole("heading", { name: "Jordan Demo" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Email draft"), { target: { value: "A locally edited sample email." } });
  fireEvent.click(screen.getByRole("button", { name: "Save demo draft" }));
  expect(screen.getByRole("status").textContent).toContain("this tab only");
  fireEvent.click(screen.getByRole("button", { name: "Simulate send" }));
  expect(screen.getByRole("status").textContent).toContain("No email was sent");
  fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
  expect(screen.getByRole("heading", { name: "Candidates · 2" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Alex Sample" })).toBeTruthy();
  expect((screen.getByLabelText("Email draft") as HTMLTextAreaElement).value).not.toContain("locally edited");
  expect(network).not.toHaveBeenCalled();
});
