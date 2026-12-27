import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VocaVerseLogo } from "@/components/VocaVerseLogo";
import { CompanionCharacter, CompanionState } from "@/components/CompanionCharacter";
import { CountryEnvironmentScene } from "@/components/CountryEnvironmentScene";

describe("VocaVerseLogo", () => {
  it("renders exact supplied vocaverse-logo.webp path", () => {
    render(<VocaVerseLogo showTagline />);
    const img = screen.getByAltText("VocaVerse Logo") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/images/vocaverse-logo.webp");
    expect(screen.getByText("Learn. Speak. Explore.")).toBeInTheDocument();
  });
});

describe("CompanionCharacter", () => {
  const states: CompanionState[] = [
    "IDLE",
    "STUDYING",
    "THINKING",
    "LISTENING",
    "SPEAKING",
    "CORRECT",
    "INCORRECT",
    "LESSON_COMPLETED",
    "BREAK",
    "SLEEPING",
    "SPEAKING_PRACTICE",
    "ACHIEVEMENT",
    "TRAVEL",
    "SHOPPING",
    "CAFE",
    "PRONUNCIATION",
  ];

  it("supports all 16 animation states", () => {
    for (const st of states) {
      const { unmount } = render(
        <CompanionCharacter state={st} languageCode="fr" userName="Mia" />
      );
      expect(screen.getByRole("img")).toBeInTheDocument();
      unmount();
    }
  });
});

describe("CountryEnvironmentScene", () => {
  it("transforms room for French, Hindi, Japanese, and Korean with seasonal themes", () => {
    const { rerender } = render(
      <CountryEnvironmentScene languageCode="fr" seasonalTheme="christmas" />
    );
    expect(screen.getByText(/Parisian Loft/i)).toBeInTheDocument();
    expect(screen.getByText(/Christmas Wonderland/i)).toBeInTheDocument();

    rerender(<CountryEnvironmentScene languageCode="hi" seasonalTheme="garden" />);
    expect(screen.getByText(/Jaipur Courtyard Suite/i)).toBeInTheDocument();
    expect(screen.getByText(/Garden Paradise/i)).toBeInTheDocument();

    rerender(<CountryEnvironmentScene languageCode="ja" seasonalTheme="ocean" />);
    expect(screen.getByText(/Sakura Tatami Studio/i)).toBeInTheDocument();

    rerender(<CountryEnvironmentScene languageCode="ko" seasonalTheme="space" />);
    expect(screen.getByText(/Seoul Pastel Studio/i)).toBeInTheDocument();
  });
});
