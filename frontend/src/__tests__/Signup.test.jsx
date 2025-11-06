import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Signup from "../pages/Signup";
import api from "../utils/api";

jest.mock("../utils/api");
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Signup Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it("renders the signup form", () => {
    render(<Signup />, { wrapper: BrowserRouter });

    expect(screen.getByText(/Create Your Account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign Up/i })).toBeInTheDocument();
  });

  it("shows error when submitting empty fields", async () => {
    render(<Signup />, { wrapper: BrowserRouter });

    fireEvent.click(screen.getByRole("button", { name: /Sign Up/i }));

    await waitFor(() =>
      expect(screen.getByText(/All fields are required/i)).toBeInTheDocument()
    );
  });

  it("submits and navigates to login on success", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Registered successfully" } });

    render(<Signup />, { wrapper: BrowserRouter });

    fireEvent.change(screen.getByPlaceholderText(/Enter your name/i), {
      target: { value: "John Doe", name: "name" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), {
      target: { value: "john@example.com", name: "email" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "securepass", name: "password" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign Up/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/register", {
        name: "John Doe",
        email: "john@example.com",
        password: "securepass",
      });
      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
  });

  it("shows error message on failed signup", async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: "Email already exists" } },
    });

    render(<Signup />, { wrapper: BrowserRouter });

    fireEvent.change(screen.getByPlaceholderText(/Enter your name/i), {
      target: { value: "Jane Doe", name: "name" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), {
      target: { value: "jane@example.com", name: "email" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "password123", name: "password" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign Up/i }));

    await waitFor(() =>
      expect(screen.getByTestId("signup-error")).toHaveTextContent("Email already exists")
    );
  });
});
