import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { SocialSection } from "./social-section"

vi.mock("./social-slider", () => ({
  SocialSlider: () => <div />,
}))

afterEach(cleanup)

describe("SocialSection newsletter affordance (#1123)", () => {
  it("does not render a signup form without a live newsletter endpoint", () => {
    render(<SocialSection />)

    expect(screen.queryByRole("form")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Subscribe" })).not.toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /Driven by.*community/ })).toBeInTheDocument()
  })
})
