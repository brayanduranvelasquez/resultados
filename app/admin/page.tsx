"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { Trash2, Edit, Plus, X, Save } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface Winner {
  id?: number;
  code: string;
  first_name: string;
  last_name: string;
  dni: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function AdminPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [winners, setWinners] = useState<Winner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (isMounted) {
      fetchWinners();
    }
  }, [isMounted]);

  const [formData, setFormData] = useState({
    code: "",
    first_name: "",
    last_name: "",
    dni: "",
    name: "",
  });

  const resetRound = async (roundNumber: number) => {
    if (!confirm(`¿Estás seguro de que deseas reiniciar la Ronda ${roundNumber}? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      const response = await apiRequest(`/winners/giveaways/reset/${roundNumber}`, {
        method: "POST",
      });

      // Asumir éxito si no hubo error en la petición
      // ya que el endpoint podría no devolver una propiedad 'success'
      alert(`Ronda ${roundNumber} reiniciada exitosamente`);
      fetchWinners(); // Refresh the winners list
    } catch (error) {
      console.error(`Error resetting round ${roundNumber}:`, error);
      // Mostrar el mensaje de error solo si hay un error real de red o si el servidor responde con un error HTTP
      if (
        (error instanceof Error && error.message.includes("Network Error")) ||
        (error as any).response?.status >= 400
      ) {
        alert(`Error al reiniciar la Ronda ${roundNumber}. Por favor, intente nuevamente.`);
      }
    }
  };

  const fetchWinners = async () => {
    if (!isMounted) return;

    try {
      setIsLoading(true);
      const response = await apiRequest("/winners/earners");
      if (isMounted) {
        if (Array.isArray(response.data)) {
          console.log("Raw data from API:", response.data);

          const winnersWithDates = response.data.map((winner: any) => ({
            ...winner,
            createdAt: new Date(winner.createdAt),
          }));

          console.log(
            "Parsed dates:",
            winnersWithDates.map((w: any) => ({
              id: w.id,
              name: w.name,
              createdAt: w.createdAt,
              timestamp: w.createdAt.getTime(),
            }))
          );

          const sortedWinners = [...winnersWithDates].sort((a, b) => {
            const result = a.createdAt.getTime() - b.createdAt.getTime();
            console.log(`Comparing ${a.id} (${a.createdAt}) with ${b.id} (${b.createdAt}): ${result}`);
            return result;
          });

          console.log(
            "Sorted winners:",
            sortedWinners.map((w) => ({
              id: w.id,
              name: w.name,
              createdAt: w.createdAt.toISOString(),
            }))
          );

          setWinners(sortedWinners);
        } else {
          console.warn("Expected array but got:", response.data);
          setWinners([]);
        }
        setError(null);
      }
    } catch (err) {
      if (isMounted) {
        setError("Error al cargar los ganadores");
        console.error("Error fetching winners:", err);
      }
    } finally {
      if (isMounted) {
        setIsLoading(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing !== null) {
        // Update existing winner
        await apiRequest(`/winners/earners/${isEditing}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: formData.code,
            first_name: formData.first_name,
            last_name: formData.last_name,
            dni: formData.dni,
            name: formData.name,
          }),
        });
      } else {
        // Add new winner
        await apiRequest("/winners/earners", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: formData.code,
            first_name: formData.first_name,
            last_name: formData.last_name,
            dni: formData.dni,
            name: formData.name,
          }),
        });
      }
      await fetchWinners();
      resetForm();
    } catch (err) {
      setError("Error al guardar el ganador: " + (err instanceof Error ? err.message : "Error desconocido"));
      console.error("Error saving winner:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Estás seguro de eliminar este ganador?")) {
      try {
        await apiRequest(`/winners/earners/${id}`, {
          method: "DELETE",
        });
        await fetchWinners();
      } catch (err) {
        setError("Error al eliminar el ganador");
        console.error("Error deleting winner:", err);
      }
    }
  };

  const handleEdit = (winner: Winner) => {
    if (winner.id) {
      setIsEditing(winner.id);
      setFormData({
        code: winner.code,
        first_name: winner.first_name,
        last_name: winner.last_name,
        dni: winner.dni,
        name: winner.name,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      code: "",
      first_name: "",
      last_name: "",
      dni: "",
      name: "",
    });
    setIsEditing(null);
    setIsAdding(false);
  };

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-blue-800 to-blue-950 text-white p-4 md:p-8">
      <div className="container mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20">
          <div className="mb-6 flex gap-4">
            {[1, 2, 3].map((round) => (
              <button
                key={round}
                onClick={() => resetRound(round)}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                Reiniciar Ronda {round}
              </button>
            ))}
          </div>
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-black mb-2">
              Panel de <span className="text-orange-400">Administración</span>
            </h1>
            <p className="text-blue-200">Bienvenido, {user?.email}</p>
          </div>

          {error && <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">{error}</div>}

          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Ganadores</h2>
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar Ganador
              </button>
            </div>

            {(isAdding || isEditing !== null) && (
              <div className="mb-6 p-6 bg-white/5 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">
                    {isEditing !== null ? "Editar Ganador" : "Agregar Nuevo Ganador"}
                  </h3>
                  <button onClick={resetForm} className="text-gray-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Código</label>
                      <input
                        type="text"
                        name="code"
                        value={formData.code}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Nombre</label>
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Apellido</label>
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Cédula</label>
                      <input
                        type="text"
                        name="dni"
                        value={formData.dni}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-1">Premio</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      {isEditing !== null ? "Actualizar" : "Guardar"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="mb-8">
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="min-w-full divide-y divide-white/10">
                  <thead className="bg-white/5">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                        Cédula
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-200 uppercase tracking-wider">
                        Premio
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-blue-200 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {isLoading ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center">
                          <div className="flex justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                          </div>
                        </td>
                      </tr>
                    ) : winners.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center text-blue-200">
                          No hay ganadores registrados
                        </td>
                      </tr>
                    ) : (
                      winners.map((winner) => (
                        <tr key={winner.id} className="hover:bg-white/5">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-mono">{winner.code}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {winner.first_name} {winner.last_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">{winner.dni}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{winner.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(winner)}
                              className="text-blue-400 hover:text-blue-300 mr-4"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => winner.id && handleDelete(winner.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
