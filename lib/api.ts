const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
console.log(API_BASE_URL, "API_BASE_URL");

export const getAuthToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Error en la solicitud");
  }

  return response.json();
};

export interface LoginResponse {
  message: string;
  errors: any[];
  data: {
    token: string;
    user: {
      id: string;
      role_id: number;
      email: string;
      person: any;
      createdAt: string;
      updatedAt: string;
    };
    permissions: string[];
  };
}

export const loginUser = async (username: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email: username, password, role_id: 3 }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Error en el inicio de sesión");
  }

  return response.json();
};
