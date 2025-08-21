// services/api.ts
import type { Cafe, Employee } from "../types";

const API_BASE_URL = "http://localhost:5251/api";

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.text();
    console.error("API Error:", error);
    throw new Error(error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const api = {
  // Cafe endpoints
  getCafes: async (): Promise<Cafe[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cafes`);
      const cafes: Cafe[] = await response.json();

      return cafes.map((cafe) => ({
        ...cafe,
        logo: cafe.logo
          ? `data:${cafe.logoContentType || "image/png"};base64,${cafe.logo}`
          : "",
      }));
    } catch (error) {
      console.error("Error fetching cafes:", error);
      throw error;
    }
  },

  getCafe: async (id: string): Promise<Cafe> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cafes/${id}`);
      const cafe: Cafe = await handleResponse(response);

      // Convert base64 to data URL if logo exists
      if (cafe.logo) {
        return {
          ...cafe,
          logo: `data:${cafe.logoContentType || "image/png"};base64,${
            cafe.logo
          }`,
        };
      }

      return cafe;
    } catch (error) {
      console.error("Error fetching cafe:", error);
      throw error;
    }
  },

  createCafe: async (cafe: FormData): Promise<Cafe> => {
    const response = await fetch(`${API_BASE_URL}/Cafes`, {
      method: "POST",
      body: cafe,
    });

    const cafeResponse: Cafe = await handleResponse(response);
    if (cafeResponse.logo) {
      return {
        ...cafeResponse,
        logo: `data:${cafeResponse.logoContentType || "image/png"};base64,${
          cafeResponse.logo
        }`,
      };
    }

    return cafeResponse;
  },

  updateCafe: async (id: string, cafe: FormData): Promise<Cafe> => {
    const response = await fetch(`${API_BASE_URL}/Cafes/${id}`, {
      method: "PUT",
      body: cafe,
    });

    const cafeResponse: Cafe = await handleResponse(response);
    if (cafeResponse.logo) {
      return {
        ...cafeResponse,
        logo: `data:${cafeResponse.logoContentType || "image/png"};base64,${
          cafeResponse.logo
        }`,
      };
    }

    return cafeResponse;
  },

  deleteCafe: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/Cafes/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  },

  // Employee endpoints
  getEmployees: async (): Promise<Employee[]> => {
    const response = await fetch(`${API_BASE_URL}/employees`);
    return handleResponse(response);
  },

  getEmployee: async (id: string): Promise<Employee> => {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`);
    return handleResponse(response);
  },

  createEmployee: async (employee: FormData): Promise<Employee> => {
    const response = await fetch(`${API_BASE_URL}/employees`, {
      method: "POST",
      body: employee,
    });
    return handleResponse(response);
  },

  updateEmployee: async (id: string, employee: FormData): Promise<Employee> => {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: "PUT",
      body: employee,
    });
    return handleResponse(response);
  },

  deleteEmployee: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  },
  assignCafeToEmployee: async (employeeId: string, request: FormData) => {
    const response = await fetch(
      `${API_BASE_URL}/employees/${employeeId}/assign-cafe`,
      {
        method: "POST",
        body: request,
      }
    );
    return response.json();
  },

  unassignCafeFromEmployee: async (employeeId: string) => {
    const response = await fetch(
      `${API_BASE_URL}/employees/${employeeId}/unassign-cafe`,
      {
        method: "POST",
      }
    );
    return response.json();
  },
};
