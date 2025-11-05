import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ResetPassword from "../pages/ResetPassword";
import api from "../utils/api";

jest.mock("../utils/api");

describe("ResetPassword Component", () => {
  const renderWithToken = (token = "dummyToken") => {
    return render(
      <MemoryRouter initialEntries={[`/reset-password/${token}`]}>
        <Routes>
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Routes>
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders reset password form", () => {
    renderWithToken();
    expect(
      screen.getByRole("heading", { name: /reset your password/i })
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter new password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reset password/i })).toBeInTheDocument();
  });

  test("shows success message when password reset succeeds", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Password reset successfully" } });

    renderWithToken();

    const input = screen.getByPlaceholderText(/enter new password/i);
    fireEvent.change(input, { target: { value: "NewPassword123!" } });

    const button = screen.getByRole("button", { name: /reset password/i });
    fireEvent.click(button);

    await waitFor(() =>
      expect(screen.getByText(/password reset successfully/i)).toBeInTheDocument()
    );
  });

  test("shows error message on failure", async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: "Token expired or invalid" } },
    });

    renderWithToken();

    const input = screen.getByPlaceholderText(/enter new password/i);
    fireEvent.change(input, { target: { value: "test123" } });

    const button = screen.getByRole("button", { name: /reset password/i });
    fireEvent.click(button);

    await waitFor(() =>
      expect(screen.getByText(/token expired or invalid/i)).toBeInTheDocument()
    );
  });
});
