// __tests__/Login.test.jsx
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Login from "../pages/Login";
import api from "../utils/api";

jest.mock("../utils/api");
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Login Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it("renders the login form", () => {
    render(<Login />, { wrapper: BrowserRouter });

    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Login/i })).toBeInTheDocument();
  });

  it("shows error when submitting with empty fields", async () => {
    render(<Login />, { wrapper: BrowserRouter });

    fireEvent.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() =>
      expect(screen.getByText(/Email and password are required/i)).toBeInTheDocument()
    );
  });

  it("submits form and navigates to dashboard on success", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Login success" } });

    render(<Login />, { wrapper: BrowserRouter });

    fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), {
      target: { value: "user@example.com", name: "email" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "password123", name: "password" },
    });

    fireEvent.submit(screen.getByTestId("login-form"));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        email: "user@example.com",
        password: "password123",
      });
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows error message on failed login", async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: "Invalid credentials" } },
    });

    render(<Login />, { wrapper: BrowserRouter });

    fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), {
      target: { value: "wrong@example.com", name: "email" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "wrongpass", name: "password" },
    });

    fireEvent.submit(screen.getByTestId("login-form"));

    await waitFor(() =>
      expect(screen.getByTestId("login-error")).toHaveTextContent("Invalid credentials")
    );
  });
});
