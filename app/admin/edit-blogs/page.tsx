"use client";

import { useEffect, useState, ChangeEvent } from "react";
import type {
	Blog,
	BlogBlock,
	BlogBlockType,
	BlogFieldStyle,
	BlogCategory,
} from "../../../lib/blog-types";
import { BLOG_CATEGORIES } from "../../../lib/blog-types";

import { uploadImageAndGetUrl } from "../../../lib/upload-image";
import { uploadVideoAndGetUrl } from "../../../lib/upload-video";
import { auth } from "../../../lib/firebase";
import { obtenerProyectos } from "../../../lib/portfolio-db";
import BlogPreview from "../../blogs/BlogPreview";

type EditableBlog = Partial<Blog> & { id?: string };

function createEmptyBlog(): EditableBlog {
	return {
		title: "",
		slug: "",
		description: "",
		blocks: [],
		status: "draft",
		featured: false,
		category: "tutoriales",
	};
}

function createBlockId() {
	return `block-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toPreviewBlog(blog: EditableBlog): Blog {
	return {
		id: blog.id || "preview",
		type: "blog",
		slug: blog.slug || "",
		title: blog.title || "",
		description: blog.description || "",
		blocks: (blog.blocks as BlogBlock[]) || [],
		featured: blog.featured || false,
		status: (blog.status as any) || "draft",
		category: blog.category as BlogCategory,
	};
}

export default function AdminEditBlogsPage() {
	const [blogs, setBlogs] = useState<Blog[]>([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [editingBlog, setEditingBlog] = useState<EditableBlog | null>(null);
	const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
		"desktop"
	);
	const [showPreviewModal, setShowPreviewModal] = useState(false);
	const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
	const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);
	const [draggedBlogIndex, setDraggedBlogIndex] = useState<number | null>(null);
	const [proyectos, setProyectos] = useState<any[]>([]);
	const [projectPickerIndex, setProjectPickerIndex] = useState<number | null>(null);
	const [projectSearch, setProjectSearch] = useState("");
	const [showSeoConfig, setShowSeoConfig] = useState(false);

	useEffect(() => {
		obtenerProyectos()
			.then((projs) => setProyectos(projs || []))
			.catch(() => setProyectos([]));
	}, []);

	useEffect(() => {
		async function load() {
			setLoading(true);
			try {
				const res = await fetch("/api/blogs/blogs");
				if (!res.ok) throw new Error("Error cargando blogs");
				const { success, blogs } = await res.json();
				if (!success || !blogs) throw new Error("Error cargando blogs");
				setBlogs(blogs);
				if (blogs.length > 0) {
					setSelectedId(blogs[0].id);
					setEditingBlog(blogs[0]);
				} else {
					setSelectedId(null);
					setEditingBlog(createEmptyBlog());
				}
			} catch (error) {
				console.error("Error cargando blogs:", error);
				alert("Error cargando blogs. Por favor recarga la página.");
			} finally {
				setLoading(false);
			}
		}
		load();
	}, []);

	const handleSelectBlog = (blog: Blog) => {
		setSelectedId(blog.id);
		setEditingBlog(blog);
	};

	const handleNewBlog = () => {
		setSelectedId(null);
		setEditingBlog(createEmptyBlog());
	};

	const updateEditingField = (
		field: keyof EditableBlog,
		value: string | boolean | "draft" | "published" | BlogCategory
	) => {
		setEditingBlog((prev) => (prev ? { ...prev, [field]: value } : prev));
	};

	const updateBlock = (index: number, updater: (block: BlogBlock) => BlogBlock) => {
		setEditingBlog((prev) => {
			if (!prev) return prev;
			const blocks = (prev.blocks as BlogBlock[]) || [];
			if (!blocks[index]) return prev;
			const updated = [...blocks];
			updated[index] = updater(updated[index]);
			return { ...prev, blocks: updated };
		});
	};

	const addBlock = (type: BlogBlockType) => {
		const id = createBlockId();
		let block: BlogBlock;
		if (type === "subtitle") {
			block = { id, type: "subtitle", text: "Nuevo subtítulo" };
		} else if (type === "paragraph") {
			block = {
				id,
				type: "paragraph",
				text: "Nuevo párrafo. Escribe aquí el contenido del artículo.",
			};
		} else if (type === "button") {
			block = {
				id,
				type: "button",
				label: "Comprar ahora",
				action: "whatsapp",
				whatsappPhone: "",
				whatsappMessage: "",
			};
		} else if (type === "table") {
			block = {
				id,
				type: "table",
				headers: ["Columna 1", "Columna 2"],
				rows: [["Valor 1", "Valor 2"]],
				showBorders: true,
				backgroundColor: "#ffffff",
			};
		} else if (type === "video") {
			block = {
				id,
				type: "video",
				url: "",
				caption: "",
			};
		} else {
			block = {
				id,
				type: "image",
				url: "",
				alt: "",
				caption: "",
			};
		}

		setEditingBlog((prev) => {
			const current = prev || createEmptyBlog();
			const blocks = (current.blocks as BlogBlock[]) || [];
			return { ...current, blocks: [...blocks, block] };
		});
	};

	const removeBlock = (index: number) => {
		setEditingBlog((prev) => {
			if (!prev) return prev;
			const blocks = (prev.blocks as BlogBlock[]) || [];
			const updated = blocks.filter((_, i) => i !== index);
			return { ...prev, blocks: updated };
		});
	};

	const moveBlock = (index: number, direction: -1 | 1) => {
		setEditingBlog((prev) => {
			if (!prev) return prev;
			const blocks = (prev.blocks as BlogBlock[]) || [];
			const newIndex = index + direction;
			if (newIndex < 0 || newIndex >= blocks.length) return prev;
			const updated = [...blocks];
			const temp = updated[index];
			updated[index] = updated[newIndex];
			updated[newIndex] = temp;
			return { ...prev, blocks: updated };
		});
	};

	const handleBlockDragStart = (e: React.DragEvent, index: number) => {
		e.dataTransfer.effectAllowed = "move";
		e.dataTransfer.setData("text/plain", String(index));
		setDraggedBlockIndex(index);
	};

	const handleBlockDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	};

	const handleBlockDrop = (e: React.DragEvent, targetIndex: number) => {
		e.preventDefault();
		e.stopPropagation();
		if (draggedBlockIndex === null || draggedBlockIndex === targetIndex) {
			setDraggedBlockIndex(null);
			return;
		}

		setEditingBlog((prev) => {
			if (!prev) return prev;
			const blocks = (prev.blocks as BlogBlock[]) || [];
			const updated = [...blocks];
			const draggedBlock = updated[draggedBlockIndex];
			
			// Remover bloque arrastrado
			updated.splice(draggedBlockIndex, 1);
			
			// Ajustar índice destino después de remover
			const adjustedTargetIndex = draggedBlockIndex < targetIndex ? targetIndex - 1 : targetIndex;
			
			// Insertar en nueva posición
			updated.splice(adjustedTargetIndex, 0, draggedBlock);
			
			return { ...prev, blocks: updated };
		});
		
		setDraggedBlockIndex(null);
	};

	const handleBlogDragStart = (e: React.DragEvent, index: number) => {
		e.dataTransfer.effectAllowed = "move";
		e.dataTransfer.setData("text/plain", String(index));
		setDraggedBlogIndex(index);
	};

	const handleBlogDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	};

	const handleBlogDrop = async (e: React.DragEvent, targetIndex: number) => {
		e.preventDefault();
		e.stopPropagation();
		if (draggedBlogIndex === null || draggedBlogIndex === targetIndex) {
			setDraggedBlogIndex(null);
			return;
		}

		const updated = [...blogs];
		const draggedBlog = updated[draggedBlogIndex];

		// Remover blog arrastrado
		updated.splice(draggedBlogIndex, 1);

		// Ajustar índice destino después de remover
		const adjustedTargetIndex = draggedBlogIndex < targetIndex ? targetIndex - 1 : targetIndex;

		// Insertar en nueva posición
		updated.splice(adjustedTargetIndex, 0, draggedBlog);

		// Guardar nuevo orden en la BD
		const res = await fetch("/api/blogs/positions", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ blogIds: updated.map(b => b.id) }),
		});
		if (!res.ok) {
			console.error("Error actualizando posiciones");
			return;
		}

		// Actualizar estado local
		setBlogs(updated);
		setDraggedBlogIndex(null);
	};

	const updateBlockStyle = (
		index: number,
		key: keyof BlogFieldStyle,
		value: string
	) => {
		updateBlock(index, (block) => ({
			...block,
			style: {
				...(block.style || {}),
				[key]: value || undefined,
			},
		}));
	};

	const handleImageFileChange = async (
		index: number,
		e: ChangeEvent<HTMLInputElement>
	) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const blockId = (editingBlog?.blocks as BlogBlock[] | undefined)?.[index]?.id;
		if (!blockId) return;
		try {
			setUploadingBlockId(blockId);
			const uid = auth.currentUser?.uid || "admin";
			const path = `blogs/${uid}/${Date.now()}-${file.name}`;
			const url = await uploadImageAndGetUrl(file, path);
			updateBlock(index, (block) => ({ ...block, url } as BlogBlock));
		} finally {
			setUploadingBlockId(null);
		}
	};

	const handleVideoFileChange = async (
		index: number,
		e: ChangeEvent<HTMLInputElement>,
		field: "url" | "mobileUrl" = "url"
	) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const blockId = (editingBlog?.blocks as BlogBlock[] | undefined)?.[index]?.id;
		if (!blockId) return;
		try {
			setUploadingBlockId(blockId);
			const uid = auth.currentUser?.uid || "admin";
			const path = `blogs/${uid}/videos/${Date.now()}-${file.name}`;
			const url = await uploadVideoAndGetUrl(file, path);
			updateBlock(index, (block) => ({ ...block, [field]: url } as BlogBlock));
		} catch (err: any) {
			alert(err?.message || "Error subiendo el video");
		} finally {
			setUploadingBlockId(null);
			e.target.value = "";
		}
	};

	const handleDeleteBlog = async (id: string) => {
		if (!confirm("¿Eliminar este blog? Esta acción no se puede deshacer.")) {
			return;
		}
		setSaving(true);
		try {
			const res = await fetch(`/api/blogs/blog/${id}`, {
				method: "DELETE",
			});
			if (!res.ok) throw new Error("Error eliminando blog");

			// Recargar blogs después de eliminar
			const blogsRes = await fetch("/api/blogs/blogs");
			if (!blogsRes.ok) throw new Error("Error recargando blogs");
			const { success, blogs } = await blogsRes.json();
			if (!success || !blogs) throw new Error("Error recargando blogs");

			setBlogs(blogs);
			if (selectedId === id) {
				if (blogs.length > 0) {
					setSelectedId(blogs[0].id);
					setEditingBlog(blogs[0]);
				} else {
					setSelectedId(null);
					setEditingBlog(createEmptyBlog());
				}
			}
		} catch (error) {
			console.error("Error eliminando blog:", error);
			alert("Error eliminando blog");
		} finally {
			setSaving(false);
		}
	};

	const handleSave = async (statusOverride?: "draft" | "published") => {
		if (!editingBlog) return;
		setSaving(true);
		try {
			const payload: EditableBlog = {
				id: editingBlog.id,
				title: editingBlog.title || "",
				slug: editingBlog.slug || "",
				description: editingBlog.description || "",
				blocks: (editingBlog.blocks as BlogBlock[]) || [],
				status: statusOverride || (editingBlog.status as any) || "draft",
				featured: editingBlog.featured || false,
				author: (editingBlog as any).author || "",
				category: editingBlog.category as BlogCategory,
				seoTitle: (editingBlog as any).seoTitle || "",
				seoDescription: (editingBlog as any).seoDescription || "",
				seoKeywords: (editingBlog as any).seoKeywords || "",
				seoSecondaryKeywords: (editingBlog as any).seoSecondaryKeywords || [],
			};

			const res = await fetch("/api/blogs/blog", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			if (!res.ok) {
				const errorData = await res.json();
				throw new Error(errorData.error || "Error guardando blog");
			}

			const { success, blog: saved } = await res.json();
			if (!success || !saved) throw new Error("Error guardando blog");

			// Recargar blogs después de guardar
			const blogsRes = await fetch("/api/blogs/blogs");
			if (!blogsRes.ok) throw new Error("Error recargando blogs");
			const { success: blogsSuccess, blogs } = await blogsRes.json();
			if (!blogsSuccess || !blogs) throw new Error("Error recargando blogs");

			setBlogs(blogs);
			setSelectedId(saved.id);
			setEditingBlog(saved);
		} catch (error) {
			console.error("Error guardando blog:", error);
			alert(`Error: ${error instanceof Error ? error.message : "Error desconocido"}`);
		} finally {
			setSaving(false);
		}
	};

	const handleMakeFeatured = async () => {
		if (!editingBlog?.id) {
			alert("Primero guarda o publica el blog antes de destacarlo.");
			return;
		}
		setSaving(true);

		try {
			const action = editingBlog.featured ? "remove" : "set";
			const res = await fetch("/api/blogs/featured", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ action, blogId: editingBlog.id }),
			});
			if (!res.ok) throw new Error("Error actualizando destacado");

			// Recargar blogs después de cambiar destacado
			const blogsRes = await fetch("/api/blogs/blogs");
			if (!blogsRes.ok) throw new Error("Error recargando blogs");
			const { success, blogs } = await blogsRes.json();
			if (!success || !blogs) throw new Error("Error recargando blogs");

			setBlogs(blogs);
			const updated = blogs.find((b) => b.id === editingBlog.id);
			if (updated) {
				setEditingBlog(updated);
			}
		} catch (error) {
			console.error("Error al cambiar destacado:", error);
			alert("Error al cambiar el estado destacado del blog.");
		} finally {
			setSaving(false);
		}
	};

	const previewBlog = editingBlog ? toPreviewBlog(editingBlog) : null;

	return (
		<div className="p-6 md:p-10">
			<div className="flex-1 w-full">
				<div className="flex flex-col gap-2 mb-4">
					<h1 className="text-2xl font-bold tracking-tight text-white">
						Editor de blogs
					</h1>
					<p className="text-sm text-slate-400 max-w-2xl">
						Crea y edita artículos del blog usando bloques de subtítulos, párrafos e
						imágenes, con previsualización en vivo para desktop y móvil.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 mt-4">
					{/* Editor y lista de blogs */}
					<section className="space-y-4">
						{/* Lista de blogs */}
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
							<div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
								<div className="flex items-center gap-2">
									<span className="material-icons-round text-slate-500">article</span>
									<h2 className="font-semibold text-sm">Blogs existentes</h2>
								</div>
								<button
									onClick={handleNewBlog}
									className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-purple-600 text-white hover:bg-purple-700"
								>
									<span className="material-icons-round text-base">add</span>
									Nuevo blog
								</button>
							</div>

							<div className="max-h-64 overflow-auto divide-y divide-slate-100 dark:divide-slate-800">
								{loading ? (
									<div className="px-4 py-4 text-sm text-slate-500">
										Cargando blogs...
									</div>
								) : blogs.length === 0 ? (
									<div className="px-4 py-4 text-sm text-slate-500">
										No hay blogs aún. Crea el primero.
									</div>
								) : (
									blogs.map((b, blogIndex) => (
										<div
											key={b.id}
											draggable
											onDragStart={(e) => handleBlogDragStart(e, blogIndex)}
											onDragOver={handleBlogDragOver}
											onDrop={(e) => handleBlogDrop(e, blogIndex)}
											onDragEnd={() => setDraggedBlogIndex(null)}
											className={`flex items-center justify-between px-4 py-3 text-sm cursor-pointer transition-all ${
												selectedId === b.id
													? "bg-purple-50 dark:bg-purple-900/30"
													: "hover:bg-slate-50 dark:hover:bg-slate-800/60"
											} ${
												draggedBlogIndex === blogIndex
													? "opacity-50 scale-95 ring-2 ring-purple-500"
													: ""
											}`}
											onClick={() => handleSelectBlog(b)}
										>
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2">
													<span className="truncate font-medium">
														{b.title || "(Sin título)"}
													</span>
													{b.featured && (
														<span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 px-2 py-0.5 text-[11px] font-semibold">
															<span className="material-icons-round text-xs">
																star
															</span>
															Destacado
														</span>
													)}
												</div>
												<div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
													<span
														className={`inline-flex items-center px-1.5 py-0.5 rounded-full border text-[11px] ${
															b.status === "published"
																? "border-emerald-500 text-emerald-600 dark:text-emerald-300"
																: "border-slate-400 text-slate-600 dark:text-slate-300"
														}`}
													>
														{b.status === "published" ? "Publicado" : "Borrador"}
													</span>
												</div>
											</div>
											<button
												onClick={(e) => {
													e.stopPropagation();
													handleDeleteBlog(b.id);
												}}
												className="ml-3 text-xs text-red-500 hover:text-red-600"
											>
												Eliminar
											</button>
										</div>
									))
								)}
							</div>
						</div>

						{/* Formulario de edición */}
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 md:p-5 space-y-4">
							{!editingBlog ? (
								<p className="text-sm text-slate-500 dark:text-slate-400">
									Selecciona un blog de la lista o crea uno nuevo.
								</p>
							) : (
								<>
									<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
										<div className="flex-1 min-w-0">
											<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
												Título
											</label>
											<input
												type="text"
												value={editingBlog.title || ""}
												onChange={(e) => updateEditingField("title", e.target.value)}
												className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
											/>
										</div>
										<div className="flex flex-col items-start gap-2 mt-3 md:mt-0 md:ml-4">
											{editingBlog.id && editingBlog.featured && (
												<span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 px-2 py-0.5 text-[11px] font-semibold">
													<span className="material-icons-round text-xs">star</span>
													Este es el blog destacado
												</span>
											)}
											<button
												type="button"
												onClick={handleMakeFeatured}
												disabled={!editingBlog.id || saving}
												className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
													editingBlog.featured
														? "border-red-500 text-red-700 dark:text-red-300"
														: "border-amber-500 text-amber-700 dark:text-amber-300"
												}`}
											>
												<span className="material-icons-round text-sm">{editingBlog.featured ? "star_off" : "star"}</span>
												{editingBlog.featured ? "Quitar destacado" : "Marcar como destacado"}
											</button>
										</div>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
											Descripción
										</label>
										<textarea
											value={editingBlog.description || ""}
											onChange={(e) => updateEditingField("description", e.target.value)}
											className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-h-[60px]"
										/>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
											Categoría
										</label>
										<div className="grid grid-cols-2 gap-2">
											{BLOG_CATEGORIES.map((cat) => (
												<button
													key={cat.id}
													type="button"
													onClick={() => updateEditingField("category", cat.id as BlogCategory)}
													className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:opacity-80 transition-colors ${
														editingBlog.category === cat.id
															? "bg-purple-50 dark:bg-purple-900/30 border-purple-500 text-purple-700 dark:text-purple-300"
															: "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
													}`}
												>
													<span className="material-icons-round text-base">{cat.icon}</span>
													<span>{cat.label}</span>
												</button>
											))}
										</div>
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
											Autor
										</label>
										<input
											type="text"
											value={(editingBlog as any).author || ""}
											onChange={(e) => updateEditingField("author", e.target.value)}
											className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
										/>
									</div>

									{/* SEO Configuration */}
									<div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
										<button
											type="button"
											onClick={() => setShowSeoConfig(!showSeoConfig)}
											className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
										>
											<div className="flex items-center gap-2">
												<span className="material-icons-round text-slate-500">search</span>
												<span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
													Configuración SEO
												</span>
											</div>
											<span className="material-icons-round text-slate-500 transition-transform">
												{showSeoConfig ? "expand_less" : "expand_more"}
											</span>
										</button>

										{showSeoConfig && (
											<div className="p-4 space-y-4 bg-white dark:bg-slate-900">
												<div>
													<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
														Keyword principal
													</label>
													<input
														type="text"
														value={(editingBlog as any).seoKeywords || ""}
														onChange={(e) => updateEditingField("seoKeywords", e.target.value)}
														className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
													/>
												</div>

												<div>
													<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
														Keywords secundarias
													</label>
													<input
														type="text"
														value={(editingBlog as any).seoSecondaryKeywords?.join(", ") || ""}
														onChange={(e) => {
															const keywords = e.target.value
																.split(",")
																.map(k => k.trim())
																.filter(k => k.length > 0);
															updateEditingField("seoSecondaryKeywords", keywords);
														}}
														className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
														placeholder="Separadas por comas"
													/>
												</div>

												<div>
													<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
														Meta title
													</label>
													<input
														type="text"
														value={(editingBlog as any).seoTitle || ""}
														onChange={(e) => updateEditingField("seoTitle", e.target.value)}
														className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
													/>
												</div>

												<div>
													<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
														Meta description
													</label>
													<textarea
														value={(editingBlog as any).seoDescription || ""}
														onChange={(e) => updateEditingField("seoDescription", e.target.value)}
														className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-h-[80px]"
													/>
												</div>
											</div>
										)}
									</div>

									<div>
										<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
											Slug
										</label>
										<input
											type="text"
											value={editingBlog.slug || ""}
											onChange={(e) => updateEditingField("slug", e.target.value)}
											className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
										/>
									</div>

									<div className="flex flex-wrap gap-2 text-xs">
										<button
											type="button"
											onClick={() => addBlock("subtitle")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
										>
											<span className="material-icons-round text-sm">title</span>
											Subtítulo
										</button>
										<button
											type="button"
											onClick={() => addBlock("paragraph")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
										>
											<span className="material-icons-round text-sm">notes</span>
											Párrafo
										</button>
										<button
											type="button"
											onClick={() => addBlock("image")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
										>
											<span className="material-icons-round text-sm">image</span>
											Imagen
										</button>
																				<button
											type="button"
											onClick={() => addBlock("video")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
											>
											<span className="material-icons-round text-sm">videocam</span>
											Video
										</button>
<button
											type="button"
											onClick={() => addBlock("button")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
										>
											<span className="material-icons-round text-sm">smart_button</span>
											Botón
										</button>
										<button
											type="button"
											onClick={() => addBlock("table")}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
										>
											<span className="material-icons-round text-sm">table_chart</span>
											Tabla
										</button>
									</div>

									<div className="space-y-3 max-h-[420px] overflow-auto pr-1">
										{Array.isArray(editingBlog.blocks) &&
										(editingBlog.blocks as BlogBlock[]).length > 0 ? (
											(editingBlog.blocks as BlogBlock[]).map((block, index) => (
												<div
													key={block.id || index}
													className={`border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50/60 dark:bg-slate-900/60 transition-all ${
														draggedBlockIndex === index
															? "opacity-50 scale-95 ring-2 ring-purple-500"
															: "hover:border-purple-300 dark:hover:border-purple-700"
													}`}
												>
													<div className="flex items-center justify-between mb-2">
														<div 
															draggable
															onDragStart={(e) => handleBlockDragStart(e, index)}
															onDragOver={handleBlockDragOver}
															onDrop={(e) => handleBlockDrop(e, index)}
															onDragEnd={() => setDraggedBlockIndex(null)}
															className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-move"
														>
															<span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-[11px]">
																{index + 1}
															</span>
															<span>
																{block.type === "subtitle"
																	? "Subtítulo"
																	: block.type === "paragraph"
																	? "Párrafo"
													: block.type === "video"
														? "Video"
													: block.type === "button"
														? "Botón"
														: block.type === "table"
														? "Tabla"
														: "Imagen"}
															</span>
														</div>
														<div className="flex items-center gap-1 text-slate-500">
															<button
																type="button"
																className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
																onClick={() => moveBlock(index, -1)}
															>
																<span className="material-icons-round text-sm">
																	arrow_upward
																</span>
															</button>
															<button
																type="button"
																className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
																onClick={() => moveBlock(index, 1)}
															>
																<span className="material-icons-round text-sm">
																	arrow_downward
																</span>
															</button>
															<button
																type="button"
																className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/40 text-red-500"
																onClick={() => removeBlock(index)}
															>
																<span className="material-icons-round text-sm">
																	delete
																</span>
															</button>
														</div>
													</div>

													{block.type === "subtitle" && (
														<div className="space-y-2">
															<input
																type="text"
																className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																value={block.text}
																onChange={(e) =>
																	updateBlock(index, (b) => ({
																		...(b as any),
																		text: e.target.value,
																	}))
																}
																placeholder="Texto del subtítulo"
															/>
															<div>
																<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																	Nivel de título (SEO)
																</label>
																<select
																	className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																	value={String((block as any).level || 2)}
																	onChange={(e) =>
																		updateBlock(index, (b) => ({
																			...(b as any),
																			level: Number(e.target.value) as 1 | 2 | 3 | 4,
																		}))
																	}
																>
																	<option value="1">H1</option>
																	<option value="2">H2</option>
																	<option value="3">H3</option>
																	<option value="4">H4</option>
																</select>
															</div>
															<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
																<div>
																	<label className="block mb-1">Color texto</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={block.style?.color || "#000000"}
																		onChange={(e) =>
																			updateBlockStyle(index, "color", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Tamaño</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 18px"
																		value={block.style?.fontSize || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "fontSize", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Peso</label>
																	<select
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		value={block.style?.fontWeight || "bold"}
																		onChange={(e) =>
																			updateBlockStyle(
																				index,
																				"fontWeight",
																				e.target.value as any
																			)
																		}
																	>
																		<option value="normal">Normal</option>
																		<option value="bold">Negrita</option>
																	</select>
																</div>
																<div>
																	<label className="block mb-1">Decoración</label>
																	<select
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		value={block.style?.textDecoration || "none"}
																		onChange={(e) =>
																			updateBlockStyle(
																				index,
																				"textDecoration",
																				e.target.value as any
																			)
																		}
																	>
																		<option value="none">Ninguna</option>
																		<option value="underline">Subrayado</option>
																	</select>
																</div>
															</div>
														</div>
													)}

													{block.type === "paragraph" && (
														<div className="space-y-2">
															<textarea
																className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-h-[90px]"
																value={block.text}
																onChange={(e) =>
																	updateBlock(index, (b) => ({
																		...(b as any),
																		text: e.target.value,
																	}))
																}
																placeholder="Contenido del párrafo"
															/>
															<p className="text-[10px] text-slate-400 -mt-1">
																Tip: escribe *texto* para ponerlo en negrita.
															</p>
															<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
																<div>
																	<label className="block mb-1">Color texto</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={block.style?.color || "#000000"}
																		onChange={(e) =>
																			updateBlockStyle(index, "color", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Tamaño</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 14px"
																		value={block.style?.fontSize || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "fontSize", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Interlineado (padding vertical)</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 4px"
																		value={block.style?.paddingBlock || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "paddingBlock", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Fondo</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. #f3f4f6"
																		value={block.style?.backgroundColor || ""}
																		onChange={(e) =>
																			updateBlockStyle(
																				index,
																				"backgroundColor",
																				e.target.value
																			)
																		}
																	/>
																</div>
															</div>
														</div>
													)}

													{block.type === "image" && (
														<div className="space-y-2">
															<div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-3 items-start">
																<div className="space-y-2">
																	<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
																		URL de la imagen
																	</label>
																	<input
																		type="text"
																		className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																		value={block.url}
																		onChange={(e) =>
																			updateBlock(index, (b) => ({
																				...(b as any),
																				url: e.target.value,
																			}))
																		}
																		placeholder="https://..."
																	/>
																	<div className="flex flex-wrap items-center gap-2 text-[11px]">
																		<label className="inline-flex items-center gap-2 cursor-pointer">
																			<span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-100">
																				Subir imagen
																			</span>
																			<input
																				type="file"
																				accept="image/*"
																				className="hidden"
																				onChange={(e) => handleImageFileChange(index, e)}
																			/>
																		</label>
																		{uploadingBlockId === block.id && (
																			<span className="text-slate-500">
																				Subiendo imagen...
																			</span>
																		)}
																	</div>
																	<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 mt-2">
																		<div>
																			<label className="block mb-1">Radio de borde</label>
																			<input
																				type="text"
																				className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																				placeholder="p.ej. 16px"
																				value={block.style?.borderRadius || ""}
																				onChange={(e) =>
																					updateBlockStyle(
																						index,
																						"borderRadius",
																						e.target.value
																					)
																				}
																			/>
																		</div>
																		<div>
																			<label className="block mb-1">Padding</label>
																			<input
																				type="text"
																				className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																				placeholder="p.ej. 8px"
																				value={block.style?.paddingBlock || ""}
																				onChange={(e) =>
																					updateBlockStyle(
																						index,
																						"paddingBlock",
																						e.target.value
																					)
																				}
																			/>
																		</div>
																	</div>
																</div>

																<div className="space-y-2">
																	<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
																		Texto alternativo (accesibilidad)
																	</label>
																	<input
																		type="text"
																		className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																		value={block.alt || ""}
																		onChange={(e) =>
																			updateBlock(index, (b) => ({
																				...(b as any),
																				alt: e.target.value,
																			}))
																		}
																	/>
																	<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2">
																		Leyenda (se muestra debajo de la imagen)
																	</label>
																	<textarea
																		className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-h-[60px]"
																		value={block.caption || ""}
																		onChange={(e) =>
																			updateBlock(index, (b) => ({
																				...(b as any),
																				caption: e.target.value,
																			}))
																		}
																	/>
																</div>
															</div>
														{/* ── Vínculo a proyecto ── */}
														<div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-cyan-50/60 to-sky-50/40 dark:from-cyan-950/20 dark:to-sky-950/10 p-3">
															<div className="flex items-center justify-between gap-2 mb-2">
																<span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
																	<span className="material-icons-round text-sm" style={{ color: "#0891b2" }}>work</span>
																	Vincular a un proyecto (opcional)
																</span>
																{block.projectSlug && (
																	<button
																		type="button"
																		onClick={() =>
																			updateBlock(index, (blk) => {
																				const nb: any = { ...blk };
																				delete nb.projectId;
																				delete nb.projectSlug;
																				delete nb.projectNombre;
																				return nb;
																			})
																		}
																		className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline"
																	>
																		Quitar vínculo
																	</button>
																)}
															</div>

															{block.projectSlug ? (
																(() => {
																	const proj = proyectos.find(
																		(p: any) =>
																			p.slug === block.projectSlug ||
																			p.id === block.projectId
																	);
																	return (
																		<div className="flex items-center gap-3 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-cyan-100 dark:border-cyan-900/40 px-3 py-2">
																			{proj?.coverImage && (
																				<img
																					src={proj.coverImage}
																					alt={proj.name}
																					className="w-10 h-10 rounded-md object-cover border border-slate-200 dark:border-slate-700 shrink-0"
																				/>
																			)}
																			<div className="min-w-0 flex-1">
																				<p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
																					{block.projectNombre || proj?.name || "Proyecto"}
																				</p>
																				<p className="text-[11px] text-slate-500 dark:text-slate-400">
																					Al hacer clic, esta imagen abrirá la página del proyecto
																				</p>
																			</div>
																			<span className="material-icons-round text-cyan-500" style={{ fontSize: 18 }}>arrow_forward</span>
																		</div>
																	);
																})()
															) : projectPickerIndex === index ? (
																<div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden">
																	<div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 dark:border-slate-800">
																		<span className="material-icons-round text-slate-400" style={{ fontSize: 16 }}>search</span>
																		<input
																			autoFocus
																			type="text"
																			className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
																			placeholder="Buscar proyecto por nombre..."
																			value={projectSearch}
																			onChange={(e) => setProjectSearch(e.target.value)}
																		/>
																		<button
																			type="button"
																			onClick={() => {
																				setProjectPickerIndex(null);
																				setProjectSearch("");
																			}}
																			className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
																		>
																			<span className="material-icons-round" style={{ fontSize: 16 }}>close</span>
																		</button>
																	</div>
																	<div className="max-h-56 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800/60">
																		{(() => {
																			const filtrados = proyectos.filter((p: any) =>
																				(p.name || "").toLowerCase().includes(projectSearch.toLowerCase())
																			);
																			return filtrados.length === 0 ? (
																				<p className="px-3 py-6 text-center text-xs text-slate-400">
																					No se encontraron proyectos
																				</p>
																			) : (
																				filtrados.slice(0, 30).map((p: any) => (
																					<button
																						key={p.id}
																						type="button"
																						onClick={() => {
																							updateBlock(index, (blk) => ({
																								...(blk as any),
																								projectId: p.id,
																								projectSlug: p.slug,
																								projectNombre: p.name,
																							}));
																							setProjectPickerIndex(null);
																							setProjectSearch("");
																						}}
																						className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-cyan-50/70 dark:hover:bg-cyan-950/20 transition-colors"
																					>
																						{p.coverImage ? (
																							<img
																								src={p.coverImage}
																								alt={p.name}
																								className="w-9 h-9 rounded-md object-cover border border-slate-200 dark:border-slate-700 shrink-0"
																							/>
																						) : (
																							<span className="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
																								<span className="material-icons-round text-slate-400" style={{ fontSize: 16 }}>image</span>
																							</span>
																						)}
																						<div className="min-w-0 flex-1">
																							<p className="text-sm text-slate-800 dark:text-slate-100 truncate">{p.name}</p>
																							<p className="text-[11px] text-slate-500 dark:text-slate-400">
																								{p.category || "Proyecto"}
																							</p>
																						</div>
																						<span className="material-icons-round text-slate-300 dark:text-slate-600" style={{ fontSize: 16 }}>add_circle</span>
																					</button>
																				))
																			);
																		})()}
																	</div>
																</div>
															) : (
																<button
																	type="button"
																	onClick={() => {
																		setProjectPickerIndex(index);
																		setProjectSearch("");
																	}}
																	className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-cyan-200 dark:border-cyan-900/50 py-2.5 text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50/60 dark:hover:bg-cyan-950/20 hover:border-cyan-300 dark:hover:border-cyan-800 transition-colors"
																>
																	<span className="material-icons-round" style={{ fontSize: 16 }}>add_link</span>
																	Elegir proyecto del portafolio
																</button>
															)}
														</div>
														</div>
													)}
													{block.type === "video" && (
														<div className="space-y-3">
															<label className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-pointer">
																<input
																	type="checkbox"
																	checked={!!block.composite}
																	onChange={(e) =>
																		updateBlock(index, (b) => ({
																			...(b as any),
																			composite: e.target.checked,
																		}))
																	}
																	className="w-4 h-4 accent-cyan-500"
																/>
																Video compuesto (versiones laptop y teléfono)
															</label>
															{block.composite ? (
																<div className="grid grid-cols-1 md:grid-cols-2 gap-3">

																				<div className="space-y-2">
																					<label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
																						<span className="material-icons-round text-sm">laptop</span>
																						Versión laptop
																					</label>
																					<input
																						type="text"
																						className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																						value={block.url}
																						onChange={(e) =>
																							updateBlock(index, (b) => ({
																								...(b as any),
																								url: e.target.value,
																							}))
																						}
																						placeholder="https://... (mp4, webm)"
																					/>
																					<div className="flex flex-wrap items-center gap-2 text-[11px]">
																						<label className="inline-flex items-center gap-2 cursor-pointer">
																							<span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-100">
																								Subir video
																							</span>
																							<input
																								type="file"
																								accept="video/mp4,video/webm,video/quicktime"
																								className="hidden"
																								onChange={(e) => handleVideoFileChange(index, e, "url")}
																							/>
																						</label>
																					</div>
																					{block.url && (
																						<video
																							src={block.url}
																							controls
																							preload="metadata"
																							playsInline
																							className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-black"
																						/>
																					)}
																				</div>

																				<div className="space-y-2">
																					<label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
																						<span className="material-icons-round text-sm">smartphone</span>
																						Versión teléfono
																					</label>
																					<input
																						type="text"
																						className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																						value={block.mobileUrl || ""}
																						onChange={(e) =>
																							updateBlock(index, (b) => ({
																								...(b as any),
																								mobileUrl: e.target.value,
																							}))
																						}
																						placeholder="https://... (mp4, webm)"
																					/>
																					<div className="flex flex-wrap items-center gap-2 text-[11px]">
																						<label className="inline-flex items-center gap-2 cursor-pointer">
																							<span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-100">
																								Subir video
																							</span>
																							<input
																								type="file"
																								accept="video/mp4,video/webm,video/quicktime"
																								className="hidden"
																								onChange={(e) => handleVideoFileChange(index, e, "mobileUrl")}
																							/>
																						</label>
																					</div>
																					{block.mobileUrl && (
																						<video
																							src={block.mobileUrl}
																							controls
																							preload="metadata"
																							playsInline
																							className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-black"
																						/>
																					)}
																				</div>
																</div>
															) : (
																<div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-3 items-start">
																	<div className="space-y-2">
																		<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
																			URL del video
																		</label>
																		<input
																			type="text"
																			className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																			value={block.url}
																			onChange={(e) =>
																				updateBlock(index, (b) => ({
																					...(b as any),
																					url: e.target.value,
																				}))
																			}
																			placeholder="https://... (mp4, webm)"
																		/>
																		<div className="flex flex-wrap items-center gap-2 text-[11px]">
																			<label className="inline-flex items-center gap-2 cursor-pointer">
																				<span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-100">
																					Subir video
																				</span>
																				<input
																					type="file"
																					accept="video/mp4,video/webm,video/quicktime"
																					className="hidden"
																					onChange={(e) => handleVideoFileChange(index, e)}
																				/>
																			</label>
																			{uploadingBlockId === block.id && (
																				<span className="text-slate-500">Subiendo video...</span>
																			)}
																		</div>
																	</div>
																	<div className="space-y-2">
																		{block.url && (
																			<video
																				src={block.url}
																				controls
																				preload="metadata"
																				playsInline
																				className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-black"
																			/>
																		)}
																	</div>
																</div>
															)}
															<div>
																<label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
																	Leyenda (opcional)
																</label>
																<textarea
																	className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm min-h-[60px]"
																	value={block.caption || ""}
																	onChange={(e) =>
																		updateBlock(index, (b) => ({
																			...(b as any),
																			caption: e.target.value,
																		}))
																	}
																/>
															</div>
														</div>
													)}
													{block.type === "button" && (
														<div className="space-y-3">
															<div>
																<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																	Texto del botón
																</label>
																<input
																	type="text"
																	className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																	value={block.label}
																	onChange={(e) =>
																		updateBlock(index, (b) => ({
																			...(b as any),
																			label: e.target.value,
																		}))
																	}
																	placeholder="Ej. Comprar ahora, Cotizar por WhatsApp..."
																/>
															</div>
															<div>
																<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																	Acción al hacer clic
																</label>
																<div className="grid grid-cols-2 gap-2">
																	<button
																		type="button"
																		onClick={() =>
																			updateBlock(index, (b) => ({
																				...(b as any),
																				action: "whatsapp",
																			}))
																		}
																		className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
																			block.action !== "link"
																				? "bg-emerald-600 border-emerald-600 text-white"
																				: "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
																		}`}
																	>
																		<span className="material-icons-round" style={{ fontSize: 15 }}>chat</span>
																		WhatsApp
																	</button>
																	<button
																		type="button"
																		onClick={() =>
																			updateBlock(index, (b) => ({
																				...(b as any),
																				action: "link",
																			}))
																		}
																		className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
																			block.action === "link"
																				? "bg-sky-600 border-sky-600 text-white"
																				: "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400"
																		}`}
																	>
																		<span className="material-icons-round" style={{ fontSize: 15 }}>link</span>
																		Página web
																	</button>
																</div>
															</div>
															{block.action !== "link" ? (
																<div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 p-3 space-y-2">
																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Número de WhatsApp
																		</label>
																		<input
																			type="tel"
																			className="w-full px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 text-sm"
																			value={block.whatsappPhone || ""}
																			onChange={(e) =>
																				updateBlock(index, (b) => ({
																					...(b as any),
																					whatsappPhone: e.target.value,
																				}))
																			}
																			placeholder="593987654321 (con código de país, sin +)"
																		/>
																		<p className="text-[10px] text-slate-400 mt-1">
																			Ej. 593 + tu número. Se abrirá wa.me con este chat.
																		</p>
																	</div>
																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Mensaje pre-llenado
																		</label>
																		<textarea
																			className="w-full px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 text-sm min-h-[60px]"
																			value={block.whatsappMessage || ""}
																			onChange={(e) =>
																				updateBlock(index, (b) => ({
																					...(b as any),
																					whatsappMessage: e.target.value,
																				}))
																			}
																			placeholder="Hola, me interesa este producto..."
																		/>
																	</div>
																</div>
															) : (
																<div className="rounded-lg bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900/40 p-3 space-y-2">
																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Enlace de destino
																		</label>
																		<input
																			type="url"
																			className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-900/60 bg-white dark:bg-slate-900 text-sm"
																			value={block.url || ""}
																			onChange={(e) =>
																				updateBlock(index, (b) => ({
																					...(b as any),
																					url: e.target.value,
																				}))
																			}
																			placeholder="https://www.calidoflower.com/productos"
																		/>
																		<p className="text-[10px] text-slate-400 mt-1">
																			Se abrirá en una pestaña nueva. El texto del botón es el "nombre" visible.
																		</p>
																	</div>
																</div>
															)}
															<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
																<div>
																	<label className="block mb-1">Color texto</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={block.style?.color || "#ffffff"}
																		onChange={(e) => updateBlockStyle(index, "color", e.target.value)}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Color fondo</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={block.style?.backgroundColor || "#e11d48"}
																		onChange={(e) =>
																			updateBlockStyle(index, "backgroundColor", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Tamaño texto</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 15px"
																		value={block.style?.fontSize || ""}
																		onChange={(e) => updateBlockStyle(index, "fontSize", e.target.value)}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Bordes redondeados</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 999px"
																		value={block.style?.borderRadius || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "borderRadius", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Padding horizontal</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 28px"
																		value={block.style?.paddingInline || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "paddingInline", e.target.value)
																		}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Padding vertical</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 12px"
																		value={block.style?.paddingBlock || ""}
																		onChange={(e) =>
																			updateBlockStyle(index, "paddingBlock", e.target.value)
																		}
																	/>
																</div>
															</div>
														</div>
													)}

													{block.type === "table" && (
														<div className="space-y-3">
															<div className="flex items-center gap-2 p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
																<input
																	type="checkbox"
																	id={`isComparative-${index}`}
																	checked={(block as any).isComparative || false}
																	onChange={(e) => {
																		const isComparative = e.target.checked;
																		if (isComparative && !(block as any).rowLabels) {
																			const currentRows = (block as any).rows || [];
																			const rowLabels = currentRows.map((row: string[]) => row[0] || "");
																			updateBlock(index, (b) => ({ ...(b as any), isComparative, rowLabels }));
																		} else {
																			updateBlock(index, (b) => ({ ...(b as any), isComparative }));
																		}
																	}}
																	className="rounded border-slate-300"
																/>
																<label htmlFor={`isComparative-${index}`} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
																	Agregar comparativa
																</label>
																<span className="text-xs text-slate-500 dark:text-slate-400">
																	(primera columna = apartados, columnas restantes = mecanismos)
																</span>
																{(block as any).isComparative && (
																	<input
																		type="text"
																		placeholder="Nombre de la 1ª columna"
																		className="ml-auto px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-44"
																		value={(block as any).firstColumnLabel || ""}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), firstColumnLabel: e.target.value }))}
																	/>
																)}
															</div>

															{(block as any).isComparative ? (
																<>
																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Apartados (primera columna)
																		</label>
																		<div className="space-y-2">
																			{((block as any).rowLabels || []).map((label: string, lIndex: number) => (
																				<div key={lIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																						value={label}
																						onChange={(e) => {
																							const newRowLabels = [...((block as any).rowLabels || [])];
																							newRowLabels[lIndex] = e.target.value;
																							updateBlock(index, (b) => ({ ...(b as any), rowLabels: newRowLabels }));
																						}}
																					/>
																					<button
																						type="button"
																						onClick={() => {
																							const newRowLabels = (block as any).rowLabels.filter((_: any, i: number) => i !== lIndex);
																							const newRows = (block as any).rows.filter((_: any, i: number) => i !== lIndex);
																							updateBlock(index, (b) => ({ ...(b as any), rowLabels: newRowLabels, rows: newRows }));
																						}}
																						className="px-2 py-1 rounded bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-xs hover:bg-red-200 dark:hover:bg-red-900/60"
																					>
																						Eliminar
																					</button>
																				</div>
																			))}
																			<button
																				type="button"
																				onClick={() => {
																					const newRowLabels = [...((block as any).rowLabels || []), "Nuevo apartado"];
																					const columnCount = (block as any).headers?.length || 2;
																					const newRow = new Array(columnCount).fill("");
																					updateBlock(index, (b) => ({ ...(b as any), rowLabels: newRowLabels, rows: [...((block as any).rows || []), newRow] }));
																				}}
																				className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
																			>
																				+ Agregar apartado
																			</button>
																		</div>
																	</div>

																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Mecanismos (encabezados de columnas)
																		</label>
																		<div className="space-y-2">
																			{(block as any).headers?.map((header: string, hIndex: number) => (
																				<div key={hIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																						value={header}
																						onChange={(e) => {
																							const newHeaders = [...(block as any).headers];
																							newHeaders[hIndex] = e.target.value;
																							updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders }));
																						}}
																					/>
																					<button
																						type="button"
																						onClick={() => {
																							const newHeaders = (block as any).headers.filter((_: any, i: number) => i !== hIndex);
																							const newRows = (block as any).rows.map((row: string[]) => row.filter((_: any, i: number) => i !== hIndex));
																							updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders, rows: newRows }));
																						}}
																						className="px-2 py-1 rounded bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-xs hover:bg-red-200 dark:hover:bg-red-900/60"
																					>
																						Eliminar
																					</button>
																				</div>
																			))}
																			<button
																				type="button"
																				onClick={() => {
																					const newHeaders = [...((block as any).headers || []), "Nuevo mecanismo"];
																					const newRows = (block as any).rows.map((row: string[]) => [...row, ""]);
																					updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders, rows: newRows }));
																				}}
																				className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
																			>
																				+ Agregar mecanismo
																			</button>
																		</div>
																	</div>

																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Valores de comparación
																		</label>
																		<div className="space-y-2">
																			{(block as any).rows?.map((row: string[], rIndex: number) => (
																				<div key={rIndex} className="border border-slate-200 dark:border-slate-700 rounded-lg p-2">
																					<div className="flex justify-between items-center mb-2">
																						<span className="text-xs font-medium text-slate-600 dark:text-slate-300">
																							{(block as any).rowLabels?.[rIndex] || `Apartado ${rIndex + 1}`}
																						</span>
																					</div>
																					<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${(block as any).headers?.length || 2}, 1fr)` }}>
																						{row.map((cell: string, cIndex: number) => (
																							<div key={cIndex}>
																								<span className="text-xs mb-1 block text-slate-500 dark:text-slate-400">
																									{(block as any).headers?.[cIndex] || `Columna ${cIndex + 1}`}
																								</span>
																								<input
																									type="text"
																									className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																									value={cell}
																									onChange={(e) => {
																										const newRows = [...(block as any).rows];
																										newRows[rIndex][cIndex] = e.target.value;
																										updateBlock(index, (b) => ({ ...(b as any), rows: newRows }));
																									}}
																								/>
																							</div>
																						))}
																					</div>
																				</div>
																			))}
																		</div>
																	</div>
																</>
															) : (
																<>
																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Encabezados (columnas)
																		</label>
																		<div className="space-y-2">
																			{(block as any).headers?.map((header: string, hIndex: number) => (
																				<div key={hIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																						value={header}
																						onChange={(e) => {
																							const newHeaders = [...(block as any).headers];
																							newHeaders[hIndex] = e.target.value;
																							updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders }));
																						}}
																					/>
																					<button
																						type="button"
																						onClick={() => {
																							const newHeaders = (block as any).headers.filter((_: any, i: number) => i !== hIndex);
																							const newRows = (block as any).rows.map((row: string[]) => row.filter((_: any, i: number) => i !== hIndex));
																							updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders, rows: newRows }));
																						}}
																						className="px-2 py-1 rounded bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-xs hover:bg-red-200 dark:hover:bg-red-900/60"
																					>
																						Eliminar
																					</button>
																				</div>
																			))}
																			<button
																				type="button"
																				onClick={() => {
																					const newHeaders = [...((block as any).headers || []), "Nueva columna"];
																					const newRows = (block as any).rows.map((row: string[]) => [...row, ""]);
																					updateBlock(index, (b) => ({ ...(b as any), headers: newHeaders, rows: newRows }));
																				}}
																				className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
																			>
																				+ Agregar columna
																			</button>
																		</div>
																	</div>

																	<div>
																		<label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
																			Filas de datos
																		</label>
																		<div className="space-y-2">
																			{(block as any).rows?.map((row: string[], rIndex: number) => {
																				const columnCount = (block as any).headers?.length || 0;
																				const needsScroll = columnCount > 3;
																				return (
																					<div key={rIndex} className="border border-slate-200 dark:border-slate-700 rounded-lg p-2">
																						<div className="flex justify-between items-center mb-2">
																							<span className="text-xs text-slate-500">Fila {rIndex + 1}</span>
																							<button
																								type="button"
																								onClick={() => {
																					const newRows = (block as any).rows.filter((_: any, i: number) => i !== rIndex);
																					updateBlock(index, (b) => ({ ...(b as any), rows: newRows }));
																								}}
																								className="text-xs text-red-500 hover:text-red-600"
																							>
																								Eliminar fila
																							</button>
																						</div>
																						{needsScroll ? (
																							<div 
																								style={{ 
																									overflowX: "auto", 
																									WebkitOverflowScrolling: "touch",
																									maxWidth: "100%"
																								}}
																							>
																								<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(120px, 1fr))` }}>
																									{row.map((cell: string, cIndex: number) => (
																										<input
																													key={cIndex}
																													type="text"
																													className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																													value={cell}
																													onChange={(e) => {
																								const newRows = [...(block as any).rows];
																								newRows[rIndex][cIndex] = e.target.value;
																								updateBlock(index, (b) => ({ ...(b as any), rows: newRows }));
																													}}
																										/>
																									))}
																								</div>
																							</div>
																						) : (
																							<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)` }}>
																								{row.map((cell: string, cIndex: number) => (
																										<input
																													key={cIndex}
																													type="text"
																													className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																													value={cell}
																													onChange={(e) => {
																								const newRows = [...(block as any).rows];
																								newRows[rIndex][cIndex] = e.target.value;
																								updateBlock(index, (b) => ({ ...(b as any), rows: newRows }));
																													}}
																										/>
																								))}
																							</div>
																						)}
																					</div>
																				);
																			})}
																			<button
																				type="button"
																				onClick={() => {
																					const newRow = new Array((block as any).headers?.length || 2).fill("");
																					updateBlock(index, (b) => ({ ...(b as any), rows: [...((block as any).rows || []), newRow] }));
																				}}
																				className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
																			>
																				+ Agregar fila
																			</button>
																		</div>
																	</div>
																</>
															)}

															<div className="flex items-center gap-2">
																<input
																	type="checkbox"
																	id={`showBorders-${index}`}
																	checked={(block as any).showBorders || false}
																	onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), showBorders: e.target.checked }))}
																	className="rounded border-slate-300"
																/>
																<label htmlFor={`showBorders-${index}`} className="text-xs text-slate-600 dark:text-slate-300">
																	Mostrar bordes
																</label>
															</div>

															<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
																<div>
																	<label className="block mb-1">Color bordes</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).borderColor || "#e5e7eb"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), borderColor: e.target.value }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Grosor bordes (px)</label>
																	<input
																		type="number"
																		step="0.1"
																		min="0"
																		className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
																		value={parseFloat((block as any).borderWidth || "1")}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), borderWidth: `${e.target.value}px` }))}
																		placeholder="1"
																	/>
																</div>
															</div>

															<div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
																<div>
																	<label className="block mb-1">Color fondo tabla</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).backgroundColor || "#ffffff"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), backgroundColor: e.target.value }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Color fondo encabezados</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).headerStyle?.backgroundColor || "#f9fafb"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, backgroundColor: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Color texto encabezados</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).headerStyle?.color || "#000000"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, color: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Tamaño encabezados</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 14px"
																		value={(block as any).headerStyle?.fontSize || ""}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, fontSize: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Color texto celdas</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).cellStyle?.color || "#000000"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), cellStyle: { ...(b as any).cellStyle, color: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1">Tamaño celdas</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
																		placeholder="p.ej. 13px"
																		value={(block as any).cellStyle?.fontSize || ""}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), cellStyle: { ...(b as any).cellStyle, fontSize: e.target.value } }))}
																	/>
																</div>
															</div>
														</div>
													)}
						
												</div>
											))
										) : (
											<p className="text-xs text-slate-500 dark:text-slate-400">
												Añade subtítulos, párrafos o imágenes para construir el contenido del
												blog. Puedes agregar varias imágenes seguidas de párrafos según lo que
												necesites.
											</p>
										)}
									</div>

									<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700 mt-2">
										<div className="text-xs text-slate-500 dark:text-slate-400">
											Estado actual:{" "}
											<span className="font-semibold text-slate-700 dark:text-slate-200">
												{editingBlog.status === "published"
													? "Publicado"
													: "Borrador (sin publicar)"}
											</span>
										</div>
										<div className="flex flex-wrap gap-2 justify-end">
											<button
												type="button"
												disabled={saving}
												onClick={() => handleSave("draft")}
												className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-slate-400 text-slate-800 dark:text-slate-100 text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
											>
												<span className="material-icons-round text-sm">save</span>
												Guardar borrador
											</button>
											<button
												type="button"
												disabled={saving}
												onClick={() => handleSave("published")}
												className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
											>
												<span className="material-icons-round text-sm">publish</span>
												Publicar
											</button>
										</div>
									</div>
								</>
							)}
						</div>
					</section>

					{/* Previsualización */}
					<section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 md:p-5 flex flex-col min-h-[360px]">
						<div className="flex items-center justify-between mb-3">
							<div className="flex items-center gap-2">
								<span className="material-icons-round text-slate-500">visibility</span>
								<h2 className="font-semibold text-sm">Previsualización</h2>
							</div>
							<div className="flex items-center gap-2 text-xs">
								<div className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 p-0.5">
									<button
										type="button"
										onClick={() => setPreviewDevice("desktop")}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1 ${
											previewDevice === "desktop"
												? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow"
												: "text-slate-500"
										}`}
									>
										<span className="material-icons-round text-sm">desktop_windows</span>
										Desktop
									</button>
									<button
										type="button"
										onClick={() => setPreviewDevice("mobile")}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1 ${
											previewDevice === "mobile"
												? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow"
												: "text-slate-500"
										}`}
									>
										<span className="material-icons-round text-sm">smartphone</span>
										Móvil
									</button>
								</div>
								<button
									type="button"
									onClick={() => setShowPreviewModal(true)}
									disabled={!previewBlog}
									className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
								>
									<span className="material-icons-round text-base">visibility</span>
								</button>
							</div>
						</div>

						<div className="flex-1 overflow-auto py-2">
							{previewBlog ? (
								<BlogPreview blog={previewBlog} device={previewDevice} />
							) : (
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Crea o selecciona un blog para ver la previsualización.
								</p>
							)}
						</div>
					</section>
				</div>
			</div>

			{showPreviewModal && previewBlog && (
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					<div
						className="absolute inset-0 bg-black/60"
						onClick={() => setShowPreviewModal(false)}
					/>
					<div className="relative z-10 bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
						<div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
							<div className="flex items-center gap-2 text-sm">
								<span className="material-icons-round text-slate-500">visibility</span>
								<span>Vista previa ampliada</span>
							</div>
							<div className="flex items-center gap-2 text-xs">
								<div className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 p-0.5">
									<button
										type="button"
										onClick={() => setPreviewDevice("desktop")}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1 ${
											previewDevice === "desktop"
												? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow"
												: "text-slate-500"
										}`}
									>
										<span className="material-icons-round text-sm">desktop_windows</span>
										Desktop
									</button>
									<button
										type="button"
										onClick={() => setPreviewDevice("mobile")}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1 ${
											previewDevice === "mobile"
												? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow"
												: "text-slate-500"
										}`}
									>
										<span className="material-icons-round text-sm">smartphone</span>
										Móvil
									</button>
								</div>
								<button
									type="button"
									onClick={() => setShowPreviewModal(false)}
									className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
								>
									<span className="material-icons-round text-base">close</span>
								</button>
							</div>
						</div>
						<div className="flex-1 overflow-auto px-4 py-4">
							<BlogPreview blog={previewBlog} device={previewDevice} />
						</div>
					</div>
				</div>
			)}
		</div>
	);
}


