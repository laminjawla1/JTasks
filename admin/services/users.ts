import { User } from "@/definitions"
import { apiRequest } from "../api"
import { UUID } from "crypto"

export const userService = {
  getMemberships: (userId: UUID, token: string) =>
    apiRequest(`/users/${userId}/memberships`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  getAll: () =>
    apiRequest("/users", {
      next: { revalidate: 3600, tags: ["users"] }, // Cache for 1 hour
    }),

  getById: (id: string) =>
    apiRequest(`/users/${id}`, {
      cache: "no-store", // Always fetch fresh data
    }),

  create: (data: Omit<User, "id">) =>
    apiRequest("/users/register", {
      method: "POST",
      body: data as unknown as BodyInit,
    }),

  login: ({ email, password }: { email: string; password: string }) =>
    apiRequest("/users/login", {
      method: "POST",
      body: { email, password } as unknown as BodyInit,
    }),

  verifyEmail: (data: { code: string }) =>
    apiRequest("/users/verify-email", {
      method: "PATCH",
      body: data as unknown as BodyInit,
    }),

  resendVerification: () =>
    apiRequest("/users/resend-verification", { method: "POST" }),
}
