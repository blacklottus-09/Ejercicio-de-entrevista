import React, { useState, useEffect } from 'react';

// Reemplaza con la URL base de tu API
const API_URL = "https://your-api-url-here/api";

const Home = ({ token, onLogout }) => {
	const [tasks, setTasks] = useState([]);
	const [newTaskLabel, setNewTaskLabel] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const fetchTasks = async () => {
		setIsLoading(true);
		try {
			const response = await fetch(`${API_URL}/tasks`, {
				method: 'GET',
				headers: {
					'Authorization': `Bearer ${token}`
				},
			});
			if (response.ok) {
				const data = await response.json();
				setTasks(data.tasks);
			} else {
				console.error("Error al obtener las tareas:", response.statusText);
				if (response.status === 401) {
					onLogout();
				}
			}
		} catch (error) {
			console.error("Error en la petición:", error);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchTasks();
	}, [token]);

	const handleAddTask = async (e) => {
		e.preventDefault();
		if (!newTaskLabel.trim()) return;

		try {
			const response = await fetch(`${API_URL}/tasks`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				},
				body: JSON.stringify({ label: newTaskLabel })
			});
			if (response.ok) {
				setNewTaskLabel('');
				fetchTasks();
			} else {
				console.error("Error al agregar la tarea:", response.statusText);
			}
		} catch (error) {
			console.error("Error en la petición:", error);
		}
	};

	const handleDeleteTask = async (taskId) => {
		try {
			const response = await fetch(`${API_URL}/tasks/${taskId}`, {
				method: 'DELETE',
				headers: {
					'Authorization': `Bearer ${token}`
				},
			});
			if (response.ok) {
				fetchTasks();
			} else {
				console.error("Error al eliminar la tarea:", response.statusText);
			}
		} catch (error) {
			console.error("Error en la petición:", error);
		}
	};

	const handleUpdateTask = async (taskId, completed) => {
		try {
			const response = await fetch(`${API_URL}/tasks/${taskId}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				},
				body: JSON.stringify({ completed: completed })
			});
			if (response.ok) {
				fetchTasks();
			} else {
				console.error("Error al actualizar la tarea:", response.statusText);
			}
		} catch (error) {
			console.error("Error en la petición:", error);
		}
	};

	return (
		<div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
			<div className="flex justify-between items-center mb-6">
				<h2 className="text-3xl font-bold text-gray-800">Mis Tareas</h2>
				<button
					onClick={onLogout}
					className="bg-red-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-600 transition-colors"
				>
					Cerrar Sesión
				</button>
			</div>
			<form onSubmit={handleAddTask} className="flex mb-4 space-x-2">
				<input
					type="text"
					value={newTaskLabel}
					onChange={(e) => setNewTaskLabel(e.target.value)}
					placeholder="Escribe una nueva tarea..."
					className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
				/>
				<button
					type="submit"
					className="bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
				>
					Agregar
				</button>
			</form>
			{isLoading ? (
				<p className="text-center text-gray-500">Cargando tareas...</p>
			) : (
				<ul className="space-y-3">
					{tasks.length > 0 ? (
						tasks.map(task => (
							<li key={task.id} className="flex items-center bg-gray-100 p-3 rounded-lg shadow-sm">
								<input
									type="checkbox"
									checked={task.completed}
									onChange={(e) => handleUpdateTask(task.id, e.target.checked)}
									className="form-checkbox text-indigo-600 h-5 w-5 rounded-lg mr-4"
								/>
								<span className={`flex-1 text-gray-800 ${task.completed ? 'line-through text-gray-500' : ''}`}>
									{task.label}
								</span>
								<button
									onClick={() => handleDeleteTask(task.id)}
									className="ml-4 text-red-500 hover:text-red-700"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
										<path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 112 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
									</svg>
								</button>
							</li>
						))
					) : (
						<p className="text-center text-gray-500">No hay tareas. ¡Agrega una!</p>
					)}
				</ul>
			)}
		</div>
	);
};

export default Home;
