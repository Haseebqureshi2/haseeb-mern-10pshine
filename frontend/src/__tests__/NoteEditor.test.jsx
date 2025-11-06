import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import NoteEditor from "../pages/NoteEditor";
import api from "../utils/api";

jest.mock("../utils/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
}));

// Mock ReactQuill since it requires DOM APIs not available in JSDOM
jest.mock("react-quill-new", () => (props) => (
  <textarea
    data-testid="mock-quill"
    value={props.value}
    onChange={(e) => props.onChange(e.target.value)}
  />
));

describe("NoteEditor Component", () => {
  const renderWithRoute = (initialRoute = "/note/new") => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/note/:id" element={<NoteEditor />} />
          <Route path="/note/new" element={<NoteEditor />} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </Routes>
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders create note page", () => {
    renderWithRoute("/note/new");
    expect(screen.getByPlaceholderText(/enter note title/i)).toBeInTheDocument();
    expect(screen.getByText(/save note/i)).toBeInTheDocument();
  });

  test("renders edit note page and fetches existing note", async () => {
    api.get.mockResolvedValueOnce({
      data: { title: "Existing Title", content: "Existing content" },
    });
    renderWithRoute("/note/123");

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/notes/123");
      expect(screen.getByDisplayValue("Existing Title")).toBeInTheDocument();
    });
  });

  test("creates a new note successfully", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Note created" } });

    renderWithRoute("/note/new");
    fireEvent.change(screen.getByPlaceholderText(/enter note title/i), {
      target: { value: "My new note" },
    });
    fireEvent.change(screen.getByTestId("mock-quill"), {
      target: { value: "Some note content" },
    });

    fireEvent.click(screen.getByRole("button", { name: /save note/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/notes", {
        title: "My new note",
        content: "Some note content",
      });
    });
  });

  test("updates existing note successfully", async () => {
    api.get.mockResolvedValueOnce({ data: { title: "Old", content: "Old content" } });
    api.put.mockResolvedValueOnce({ data: { message: "Updated" } });

    renderWithRoute("/note/123");

    await waitFor(() => expect(api.get).toHaveBeenCalled());

    fireEvent.change(screen.getByPlaceholderText(/enter note title/i), {
      target: { value: "Updated title" },
    });
    fireEvent.change(screen.getByTestId("mock-quill"), {
      target: { value: "Updated content" },
    });

    fireEvent.click(screen.getByRole("button", { name: /update note/i }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("/notes/123", {
        title: "Updated title",
        content: "Updated content",
      });
    });
  });

  test("shows error message when save fails", async () => {
    api.post.mockRejectedValueOnce({ response: { data: { message: "Server error" } } });

    renderWithRoute("/note/new");
    fireEvent.change(screen.getByPlaceholderText(/enter note title/i), {
      target: { value: "Bad note" },
    });
    fireEvent.change(screen.getByTestId("mock-quill"), {
      target: { value: "Some content" }, // ✅ add this line
    });
    fireEvent.click(screen.getByRole("button", { name: /save note/i }));

    await waitFor(() =>
      expect(screen.getByText(/server error/i)).toBeInTheDocument()
    );
  });
});
