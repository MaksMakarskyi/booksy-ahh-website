import type {
  Hardware,
  HardwareInput,
  Profile,
  ProfileInput,
  Rental,
  Session,
} from "@/lib/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export type FieldError = {
  field: string;
  rule: string;
  message: string;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestInitLike = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

export function createApiClient(
  token: string | null,
  onUnauthorized?: () => void,
) {
  async function request<T>(path: string, init: RequestInitLike = {}) {
    const headers = new Headers();
    if (init.body !== undefined) {
      headers.set("Content-Type", "application/json");
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let response: Response;
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        method: init.method ?? "GET",
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch {
      throw new ApiError(0, "Cannot reach the server. Please try again.");
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) {
        onUnauthorized?.();
      }

      const error = payload?.error;
      throw new ApiError(
        response.status,
        error?.message ?? "Something went wrong. Please try again.",
        error?.fields ?? [],
      );
    }

    return payload.data as T;
  }

  return {
    createSession: (email: string, password: string) =>
      request<Session>("/auth/token", {
        method: "POST",
        body: { email, password },
      }),

    listHardware: () => request<Hardware[]>("/hardware"),
    searchHardware: (query: string) =>
      request<Hardware[]>(
        `/hardware/search?query=${encodeURIComponent(query)}`,
      ),
    createHardware: (input: HardwareInput) =>
      request<Hardware>("/hardware", { method: "POST", body: input }),
    updateHardware: (id: number, input: HardwareInput) =>
      request<Hardware>(`/hardware/${id}`, { method: "PATCH", body: input }),
    deleteHardware: (id: number) =>
      request<Hardware>(`/hardware/${id}`, { method: "DELETE" }),
    sendToRepair: (id: number) =>
      request<Hardware>(`/hardware/${id}/repair`, { method: "PATCH" }),
    markAvailable: (id: number) =>
      request<Hardware>(`/hardware/${id}/available`, { method: "PATCH" }),

    listRentals: () => request<Rental[]>("/rentals"),
    rentHardware: (hardwareId: number) =>
      request<Rental>("/rentals", {
        method: "POST",
        body: { hardware_id: hardwareId },
      }),
    returnRental: (id: number) =>
      request<Rental>(`/rentals/${id}/return`, { method: "PATCH" }),

    listProfiles: () => request<Profile[]>("/profiles"),
    createProfile: (input: ProfileInput) =>
      request<Profile>("/profiles", { method: "POST", body: input }),
    deleteProfile: (id: number) =>
      request<Profile>(`/profiles/${id}`, { method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

export function errorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "Something went wrong. Please try again.";
}
