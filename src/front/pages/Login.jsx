import React, { useState } from 'react';

// Reemplaza con la URL de tu API
const API_URL = "https://your-api-url-here/api";

const App = () => {
    const [formData, setFormData] = useState({
        email_or_username: '',
        password: '',
    });
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsSuccess(false);
        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                // En una aplicación real, deberías guardar el token JWT
                // Por ejemplo: localStorage.setItem('jwt_token', data.token);
                // También puedes guardar los datos del usuario: localStorage.setItem('user', JSON.stringify(data.user));
                setMessage('¡Inicio de sesión exitoso!');
                setIsSuccess(true);
                // Puedes redirigir al usuario o cargar la siguiente vista aquí
            } else {
                setMessage(data.msg || 'Error al iniciar sesión.');
                setIsSuccess(false);
            }
        } catch (error) {
            console.error("Error en la petición:", error);
            setMessage('Error de conexión. Intenta de nuevo más tarde.');
            setIsSuccess(false);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
            {/* Script para cargar Tailwind CSS en el navegador */}
            <script src="https://cdn.tailwindcss.com"></script>

            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
                    Iniciar Sesión
                </h2>
                {message && (
                    <div className={`p-4 mb-4 rounded-lg text-sm text-center ${isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {message}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Usuario o Correo
                        </label>
                        <input
                            type="text"
                            name="email_or_username"
                            value={formData.email_or_username}
                            onChange={handleChange}
                            placeholder="Escribe tu usuario o email"
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors duration-200 
              ${isLoading
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'
                            }`}
                    >
                        {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default App;