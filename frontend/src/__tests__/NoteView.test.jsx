import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import NoteView from "../pages/NoteView";
import api from "../utils/api";

jest.mock("../utils/api");
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ id: "123" }),
  useNavigate: () => mockNavigate,
}));

describe("NoteView Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // ✅ Suppress 'not wrapped in act' warnings
    jest.spyOn(console, "error").mockImplementation((msg, ...args) => {
      if (typeof msg === "string" && msg.includes("not wrapped in act")) return;
      console.error(msg, ...args);
    });
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it("shows loading message before note is fetched", () => {
    api.get.mockResolvedValueOnce({ data: {} });
    render(<NoteView />, { wrapper: BrowserRouter });
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  it("navigates back when Back button is clicked", async () => {
    api.get.mockResolvedValueOnce({
      data: { _id: "123", title: "Note", content: "Content" },
    });

    render(<NoteView />, { wrapper: BrowserRouter });
    await waitFor(() => screen.getByText("Note"));
    fireEvent.click(screen.getByText(/Back/i));

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it("navigates to edit page when Edit is clicked", async () => {
    api.get.mockResolvedValueOnce({
      data: { _id: "123", title: "Note", content: "Content" },
    });

    render(<NoteView />, { wrapper: BrowserRouter });
    await waitFor(() => screen.getByText("Note"));
    fireEvent.click(screen.getByText(/Edit/i));

    expect(mockNavigate).toHaveBeenCalledWith("/edit-note/123");
  });

  it("shows confirmation modal when Delete is clicked", async () => {
    api.get.mockResolvedValueOnce({
      data: { _id: "123", title: "Note", content: "Content" },
    });

    render(<NoteView />, { wrapper: BrowserRouter });
    await waitFor(() => screen.getByText("Note"));
    fireEvent.click(screen.getAllByText(/Delete/i)[0]); // avoid heading conflict

    expect(
      screen.getByText(/Are you sure you want to delete this note/i)
    ).toBeInTheDocument();
  });

  it("deletes note and navigates to dashboard on confirm", async () => {
    api.get.mockResolvedValueOnce({
      data: { _id: "123", title: "Note", content: "Content" },
    });
    api.delete.mockResolvedValueOnce({});

    render(<NoteView />, { wrapper: BrowserRouter });
    await waitFor(() => expect(screen.getByText("Note")).toBeInTheDocument());
    fireEvent.click(screen.getByTitle(/Delete Note/i));

    const modal = await screen.findByTestId("delete-modal");
    expect(modal).toBeInTheDocument();

    const confirmBtn = await screen.findByTestId("confirm-delete");
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith("/notes/123");
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});
