import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { SelectInput, SubmitButton, TextArea, TextInput } from "@/components/forms";

describe("shared form controls", () => {
  it("renders text, textarea, select, and submit controls with passed props", () => {
    render(
      <form>
        <TextInput name="name" defaultValue="Lin" aria-label="Name" />
        <TextArea name="bio" defaultValue="Engineer" aria-label="Bio" />
        <SelectInput name="provider" defaultValue="mock" aria-label="Provider">
          <option value="mock">mock</option>
        </SelectInput>
        <SubmitButton>Save</SubmitButton>
      </form>
    );

    expect(screen.getByLabelText("Name").getAttribute("name")).toBe("name");
    expect(screen.getByLabelText("Bio").getAttribute("name")).toBe("bio");
    expect((screen.getByLabelText("Provider") as HTMLSelectElement).value).toBe("mock");
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("submit");
  });

  it("supports visible labels associated by htmlFor and id", () => {
    render(
      <form>
        <label htmlFor="character-name">Name</label>
        <TextInput id="character-name" name="name" />
      </form>
    );

    expect(screen.getByLabelText("Name").getAttribute("name")).toBe("name");
  });
});
