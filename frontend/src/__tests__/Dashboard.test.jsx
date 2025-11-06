import React from "react";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import api from "../utils/api";

// 🧠 Mock API and navigation
jest.mock("../utils/api");
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Dashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

 

  // 🧩 2. Notes Render After API Fetch
  it("renders notes after API fetch", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        { _id: "1", title: "Note 1", content: "Content 1", updatedAt: new Date() },
        { _id: "2", title: "Note 2", content: "Content 2", updatedAt: new Date() },
      ],
    });

    render(<Dashboard />, { wrapper: BrowserRouter });

    await waitFor(() => {
      expect(screen.getByText("Note 1")).toBeInTheDocument();
      expect(screen.getByText("Note 2")).toBeInTheDocument();
    });
  });

  // 🧩 3. No Notes Case
  it("shows 'No notes found' when list is empty", async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(<Dashboard />, { wrapper: BrowserRouter });

    await waitFor(() => {
      expect(screen.getByText("No notes found")).toBeInTheDocument();
    });
  });

  // 🧩 4. Search Filter
  it("filters notes when search term is entered", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        { _id: "1", title: "Shopping", content: "Milk", updatedAt: new Date() },
        { _id: "2", title: "Work", content: "Meeting notes", updatedAt: new Date() },
      ],
    });

    render(<Dashboard />, { wrapper: BrowserRouter });

    await waitFor(() => screen.getByText("Shopping"));

    fireEvent.change(screen.getByPlaceholderText(/search notes/i), {
      target: { value: "Work" },
    });

    await waitFor(() => {
      expect(screen.queryByText("Shopping")).not.toBeInTheDocument();
      expect(screen.getByText("Work")).toBeInTheDocument();
    });
  });

 // 🧩 5. Sort Order Toggle
it("toggles sort order when sort button is clicked", async () => {
  api.get.mockResolvedValueOnce({
    data: [
      { _id: "1", title: "Old Note", content: "C1", updatedAt: "2024-01-01T00:00:00Z" },
      { _id: "2", title: "New Note", content: "C2", updatedAt: "2024-12-31T00:00:00Z" },
    ],
  });

  render(<Dashboard />, { wrapper: BrowserRouter });

  // ✅ Wait for all notes
  const noteElements = await screen.findAllByTestId("note-title");
  expect(noteElements.length).toBeGreaterThan(0);
  expect(noteElements[0]).toHaveTextContent("New Note");

  // ✅ Find the sort button
  const sortButton = screen.getByTitle(/sort by oldest/i);
  expect(sortButton).toBeInTheDocument();

  // ✅ Click to toggle sort order
  fireEvent.click(sortButton);
});


 // 🧩 6. New Note Button Navigation (using data-testid)
it("navigates to create-note when New Note button is clicked", async () => {
  api.get.mockResolvedValueOnce({ data: [] });

  render(<Dashboard />, { wrapper: BrowserRouter });

  await waitFor(() => screen.getByText("No notes found"));

  const newNoteButton = screen.getByTestId("new-note-btn");
  fireEvent.click(newNoteButton);

  expect(mockNavigate).toHaveBeenCalledWith("/create-note");
});

});
