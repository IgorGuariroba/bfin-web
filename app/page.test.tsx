import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Page from "./page";

describe("Home Page", () => {
  it("renders heading", () => {
    render(<Page />);
    expect(
      screen.getByText(/To get started, edit the page.tsx file./i)
    ).toBeInTheDocument();
  });
});
