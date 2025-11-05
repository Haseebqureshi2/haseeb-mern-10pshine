import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ProfilePage from "../pages/ProfilePage";
import api from "../utils/api";
import { BrowserRouter } from "react-router-dom";

jest.mock("../utils/api");

const renderWithRouter = (ui) => render(<BrowserRouter>{ui}</BrowserRouter>);

describe("ProfilePage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders profile page correctly", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "John Doe", email: "john@example.com" } });
    renderWithRouter(<ProfilePage />);
    expect(await screen.findByText(/User Profile/i)).toBeInTheDocument();
    expect(await screen.findByDisplayValue("John Doe")).toBeInTheDocument();
    expect(await screen.findByDisplayValue("john@example.com")).toBeInTheDocument();
  });

  test("shows validation error if trying to save empty name/email", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "John Doe", email: "john@example.com" } });
    renderWithRouter(<ProfilePage />);

    await waitFor(() => screen.getByText(/User Profile/i));

    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }));
    fireEvent.change(screen.getByDisplayValue("John Doe"), { target: { value: "" } });
    fireEvent.change(screen.getByDisplayValue("john@example.com"), { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: /Save/i }));

    await waitFor(() =>
      expect(screen.getByText(/Name and Email cannot be empty/i)).toBeInTheDocument()
    );
  });

  test("updates profile successfully", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "John", email: "john@example.com" } });
    api.put.mockResolvedValueOnce({ data: { name: "Johnny", email: "john@example.com" } });

    renderWithRouter(<ProfilePage />);

    await waitFor(() => screen.getByText(/User Profile/i));

    fireEvent.click(screen.getByRole("button", { name: /Edit Profile/i }));
    fireEvent.change(screen.getByDisplayValue("John"), { target: { value: "Johnny" } });
    fireEvent.click(screen.getByRole("button", { name: /Save/i }));

    await waitFor(() =>
      expect(screen.getByText(/Profile updated successfully!/i)).toBeInTheDocument()
    );
  });

  test("shows error when changing password with empty fields", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "Jane", email: "jane@example.com" } });
    renderWithRouter(<ProfilePage />);

    await waitFor(() => screen.getByText(/Change Password/i));

    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    await waitFor(() =>
      expect(screen.getByText(/Please fill in both fields!/i)).toBeInTheDocument()
    );
  });

  test("handles successful password change", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "Jane", email: "jane@example.com" } });
    api.put.mockResolvedValueOnce({});

    renderWithRouter(<ProfilePage />);

    await waitFor(() => screen.getByText(/Change Password/i));

    fireEvent.change(screen.getByPlaceholderText(/Current password/i), {
      target: { value: "oldpass" },
    });
    fireEvent.change(screen.getByPlaceholderText(/New password/i), {
      target: { value: "newpass" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    await waitFor(() =>
      expect(screen.getByText(/Password changed successfully!/i)).toBeInTheDocument()
    );
  });

  test("handles logout correctly", async () => {
    api.get.mockResolvedValueOnce({ data: { name: "John", email: "john@example.com" } });
    const mockNavigate = jest.fn();

    jest.mock("react-router-dom", () => ({
      ...jest.requireActual("react-router-dom"),
      useNavigate: () => mockNavigate,
    }));

    renderWithRouter(<ProfilePage />);
    await waitFor(() => screen.getByText(/User Profile/i));

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(localStorage.getItem("token")).toBeNull();
  });
});
