import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ForgotPassword from "../pages/ForgetPassword";
import { BrowserRouter } from "react-router-dom";
import api from "../utils/api";

jest.mock("../utils/api");

const renderWithRouter = (ui) => render(<BrowserRouter>{ui}</BrowserRouter>);

describe("ForgotPassword Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders all main elements", () => {
    renderWithRouter(<ForgotPassword />);
    expect(screen.getByText(/Forgot Password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/example@mail.com/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Send Reset Link/i })).toBeInTheDocument();
  });

  test("shows error when email is empty", async () => {
    renderWithRouter(<ForgotPassword />);
    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
  });

  test("submits and shows success message on valid response", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Reset link sent!" } });
    renderWithRouter(<ForgotPassword />);

    fireEvent.change(screen.getByPlaceholderText(/example@mail.com/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));

    await waitFor(() =>
      expect(screen.getByText("Reset link sent!")).toBeInTheDocument()
    );
  });

  test("shows error message if API call fails", async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: "User not found" } },
    });

    renderWithRouter(<ForgotPassword />);

    fireEvent.change(screen.getByPlaceholderText(/example@mail.com/i), {
      target: { value: "nonexistent@mail.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));

    await waitFor(() =>
      expect(screen.getByText("User not found")).toBeInTheDocument()
    );
  });
});
