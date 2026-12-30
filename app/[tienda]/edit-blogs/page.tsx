"use client";

import { useEffect, useState, ChangeEvent } from "react";
import type {
	Blog,
	BlogBlock,
	BlogBlockType,
	BlogFieldStyle,
	BlogCategory,
} from "@/lib/blog-types";
import { BLOG_CATEGORIES } from "@/lib/blog-types";
import {
	getBlogsByUsuario,
	saveBlog,
	deleteBlog,
	setFeaturedBlog,
	removeFeaturedBlog,
	updateBlogPositions,
} from "@/lib/blogs-db";
import { uploadImageAndGetUrl } from "@/lib/upload-image";
import BlogPreview from "../blogs/BlogPreview";
import { Icons, getCategoryIcon } from "@/app/components/Icons";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";

type EditableBlog = Partial<Blog> & { id?: string };

function createEmptyBlog(): EditableBlog {
	return {
		title: "",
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
		title: blog.title || "",
		description: blog.description || "",
		blocks: (blog.blocks as BlogBlock[]) || [],
		featured: blog.featured || false,
		status: (blog.status as any) || "draft",
	};
}

export default function AdminEditBlogsPage() {
	const { usuario } = useAuth();
	const { currentColors } = useTheme();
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
	const [showSeoConfig, setShowSeoConfig] = useState(false);

	useEffect(() => {
		async function load() {
			if (!usuario?.uid) return;
			
			setLoading(true);
			const userBlogs = await getBlogsByUsuario(usuario.uid);
			setBlogs(userBlogs);
			if (userBlogs.length > 0) {
				setSelectedId(userBlogs[0].id);
				setEditingBlog(userBlogs[0]);
			} else {
				setSelectedId(null);
				setEditingBlog(createEmptyBlog());
			}
			setLoading(false);
		}
		load();
	}, [usuario?.uid]);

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
		value: string | boolean | "draft" | "published"
	) => {
		setEditingBlog((prev) => (prev ? { ...prev, [field]: value } : prev));
	};

	const addBlock = (type: BlogBlockType) => {
		const id = createBlockId();
		let newBlock: BlogBlock;
		
		if (type === "subtitle") {
			newBlock = { id, type: "subtitle", text: "Nuevo subtítulo" };
		} else if (type === "paragraph") {
			newBlock = { id, type: "paragraph", text: "Nuevo párrafo" };
		} else if (type === "image") {
			newBlock = { id, type: "image", url: "", alt: "", caption: "" };
		} else if (type === "button") {
			newBlock = { id, type: "button", label: "Botón", action: "whatsapp", whatsappPhone: "", whatsappMessage: "" };
		} else if (type === "table") {
			newBlock = { id, type: "table", headers: ["Columna 1", "Columna 2"], rows: [["Valor 1", "Valor 2"]], showBorders: true, backgroundColor: "#ffffff" };
		} else {
			newBlock = { id, type: "paragraph", text: "" };
		}
		
		setEditingBlog((prev) =>
			prev ? { ...prev, blocks: [...(prev.blocks || []), newBlock] } : prev
		);
	};

	const updateBlock = (
		index: number,
		updateFn: (block: BlogBlock) => BlogBlock
	) => {
		setEditingBlog((prev) => {
			if (!prev || !Array.isArray(prev.blocks)) return prev;
			const blocks = [...prev.blocks];
			blocks[index] = updateFn(blocks[index] as BlogBlock);
			return { ...prev, blocks };
		});
	};

	const removeBlock = (index: number) => {
		setEditingBlog((prev) => {
			if (!prev || !Array.isArray(prev.blocks)) return prev;
			const blocks = [...prev.blocks];
			blocks.splice(index, 1);
			return { ...prev, blocks };
		});
	};

	const moveBlock = (index: number, direction: -1 | 1) => {
		setEditingBlog((prev) => {
			if (!prev || !Array.isArray(prev.blocks)) return prev;
			const blocks = [...prev.blocks];
			const newIndex = index + direction;
			if (newIndex < 0 || newIndex >= blocks.length) return prev;
			[blocks[index], blocks[newIndex]] = [blocks[newIndex], blocks[index]];
			return { ...prev, blocks };
		});
	};

	const handleBlockDragStart = (e: React.DragEvent, index: number) => {
		setDraggedBlockIndex(index);
		e.dataTransfer.effectAllowed = "move";
	};

	const handleBlockDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	};

	const handleBlockDrop = (e: React.DragEvent, targetIndex: number) => {
		e.preventDefault();
		if (draggedBlockIndex === null || draggedBlockIndex === targetIndex) return;

		setEditingBlog((prev) => {
			if (!prev || !Array.isArray(prev.blocks)) return prev;
			const blocks = [...prev.blocks];
			const draggedBlock = blocks[draggedBlockIndex];
			
			// Remover dragged block
			blocks.splice(draggedBlockIndex, 1);
			
			// Ajustar índice destino después de remover
			const adjustedTargetIndex = draggedBlockIndex < targetIndex ? targetIndex - 1 : targetIndex;
			
			// Insertar en nueva posición
			blocks.splice(adjustedTargetIndex, 0, draggedBlock);
			
			return { ...prev, blocks };
		});
		
		setDraggedBlockIndex(null);
	};

	const handleBlogDragStart = (e: React.DragEvent, index: number) => {
		setDraggedBlogIndex(index);
		e.dataTransfer.effectAllowed = "move";
	};

	const handleBlogDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	};

	const handleBlogDrop = async (e: React.DragEvent, targetIndex: number) => {
		e.preventDefault();
		if (draggedBlogIndex === null || draggedBlogIndex === targetIndex) return;

		const draggedBlog = blogs[draggedBlogIndex];
		const updated = [...blogs];
		
		// Remover dragged blog
		updated.splice(draggedBlogIndex, 1);
		
		// Ajustar índice destino después de remover
		const adjustedTargetIndex = draggedBlogIndex < targetIndex ? targetIndex - 1 : targetIndex;
		
		// Insertar en nueva posición
		updated.splice(adjustedTargetIndex, 0, draggedBlog);
		
		// Guardar nuevo orden en la BD
		await updateBlogPositions(updated.map(b => b.id));
		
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
			const path = `blogs/${Date.now()}-${file.name}`;
			const url = await uploadImageAndGetUrl(file, path);
			updateBlock(index, (block) => ({ ...block, url } as BlogBlock));
		} finally {
			setUploadingBlockId(null);
		}
	};

	const handleDeleteBlog = async (id: string) => {
		if (!confirm("¿Eliminar este blog? Esta acción no se puede deshacer.")) {
			return;
		}
		setSaving(true);
		await deleteBlog(id);
		const remaining = blogs.filter((b) => b.id !== id);
		setBlogs(remaining);
		if (selectedId === id) {
			if (remaining.length > 0) {
				setSelectedId(remaining[0].id);
				setEditingBlog(remaining[0]);
			} else {
				setSelectedId(null);
				setEditingBlog(createEmptyBlog());
			}
		}
		setSaving(false);
	};

	const handleSave = async (statusOverride?: "draft" | "published") => {
		if (!editingBlog || !usuario?.uid) return;
		setSaving(true);
		const payload: EditableBlog = {
			id: editingBlog.id,
			title: editingBlog.title || "",
			description: editingBlog.description || "",
			blocks: (editingBlog.blocks as BlogBlock[]) || [],
			status: statusOverride || (editingBlog.status as any) || "draft",
			featured: editingBlog.featured || false,
			usuarioId: usuario.uid,
			category: editingBlog.category as BlogCategory,
			seoTitle: (editingBlog as any).seoTitle || "",
			seoDescription: (editingBlog as any).seoDescription || "",
			seoKeywords: (editingBlog as any).seoKeywords || "",
			seoSecondaryKeywords: (editingBlog as any).seoSecondaryKeywords || [],
		};

		const saved = await saveBlog(payload as any);

		setBlogs((prev) => {
			const exists = prev.some((b) => b.id === saved.id);
			if (exists) {
				return prev.map((b) => (b.id === saved.id ? saved : b));
			}
			return [saved, ...prev];
		});

		setSelectedId(saved.id);
		setEditingBlog(saved);
		setSaving(false);
	};

	const handleMakeFeatured = async () => {
		if (!editingBlog?.id) {
			alert("Primero guarda o publica el blog antes de destacarlo.");
			return;
		}
		setSaving(true);
		
		try {
			if (editingBlog.featured) {
				await removeFeaturedBlog();
				setBlogs((prev) =>
					prev.map((b) => ({ ...b, featured: false }))
				);
				setEditingBlog((prev) => (prev ? { ...prev, featured: false } : prev));
			} else {
				await setFeaturedBlog(editingBlog.id);
				setBlogs((prev) =>
					prev.map((b) => ({ ...b, featured: b.id === editingBlog.id }))
				);
				setEditingBlog((prev) => (prev ? { ...prev, featured: true } : prev));
			}
		} catch (error) {
			console.error("Error al cambiar destacado:", error);
			alert("Error al cambiar el estado destacado del blog.");
		} finally {
			setSaving(false);
		}
	};

	const previewBlog = editingBlog ? toPreviewBlog(editingBlog) : null;

	// Verificar si el usuario está autenticado
	if (!usuario || !currentColors) {
		return (
			<div 
				style={{
					backgroundColor: currentColors?.bgPrimary || '#f9fafb',
				}}
				className="min-h-screen flex items-center justify-center"
			>
				<div className="text-center">
					<h2 
						style={{
							color: currentColors?.textPrimary || '#111827',
						}}
						className="text-xl font-semibold mb-2"
					>
						Acceso restringido
					</h2>
					<p 
						style={{
							color: currentColors?.textSecondary || '#6b7280',
						}}
						className="mb-4"
					>
						Debes iniciar sesión para acceder al editor de blogs.
					</p>
					<a
						href="/login"
						style={{
							backgroundColor: currentColors?.accentColor || '#2563eb',
							color: currentColors?.buttonText || '#ffffff',
						}}
						className="inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
					>
						Iniciar sesión
					</a>
				</div>
			</div>
		);
	}

	return (
		<div 
			style={{
				backgroundColor: currentColors.bgPrimary,
				color: currentColors.textPrimary,
			}}
			className="min-h-screen flex flex-col"
		>
			<div className="flex-1 w-full py-6 sm:py-12 px-4 pt-4 pb-24">
				<div className="flex flex-col gap-2 mb-4">
					<h1 
						style={{
							color: currentColors.textPrimary,
						}}
						className="text-2xl font-bold tracking-tight"
					>
						Editor de blogs
					</h1>
					<p 
						style={{
							color: currentColors.textSecondary,
						}}
						className="text-sm max-w-2xl"
					>
						Crea y edita artículos del blog usando bloques de subtítulos, párrafos e
						imágenes, con previsualización en vivo para desktop y móvil.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 mt-4">
					{/* Editor y lista de blogs */}
					<section className="space-y-4">
						{/* Lista de blogs */}
						<div 
							style={{
								backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#ffffff' : currentColors.bgSecondary,
								borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
							}}
							className="rounded-2xl border overflow-hidden"
						>
							<div 
								style={{
									borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
								}}
								className="flex items-center justify-between px-4 py-3 border-b"
							>
								<div className="flex items-center gap-2">
									<span 
										style={{
											color: currentColors.textSecondary,
										}}
									>{Icons.article}</span>
									<h2 
										style={{
											color: currentColors.textPrimary,
										}}
										className="font-semibold text-sm"
									>Blogs existentes</h2>
								</div>
								<button
									onClick={handleNewBlog}
									style={{
										backgroundColor: currentColors.accentColor,
										color: currentColors.buttonText,
									}}
									className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full"
								>
									<span>{Icons.add}</span>
									Nuevo blog
								</button>
							</div>
							<div className="max-h-64 overflow-auto divide-y" style={{ borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.05)' }}>
								{loading ? (
									<div className="px-4 py-4 text-sm" style={{ color: currentColors.textSecondary }}>
										Cargando blogs...
									</div>
								) : blogs.length === 0 ? (
									<div className="px-4 py-4 text-sm" style={{ color: currentColors.textSecondary }}>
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
													? "opacity-90"
													: "hover:opacity-80"
											} ${
												draggedBlogIndex === blogIndex
													? "opacity-50 scale-95"
													: ""
											}`}
											style={{
												backgroundColor: selectedId === b.id ? currentColors.accentColor + '20' : 'transparent',
											}}
											onClick={() => handleSelectBlog(b)}
										>
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2">
													<span className="truncate font-medium" style={{ color: currentColors.textPrimary }}>
														{b.title || "(Sin título)"}
													</span>
													{b.featured && (
														<span 
															style={{
																backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#fef3c7' : 'rgba(245, 158, 11, 0.1)',
																color: '#f59e0b',
															}}
															className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
														>
															<span className="text-sm">{Icons.star}</span>
															Destacado
														</span>
													)}
												</div>
												<div className="flex items-center gap-2 mt-0.5 text-xs">
													<span
														style={{
															borderColor: b.status === "published" ? '#10b981' : currentColors.borderColor,
															color: b.status === "published" ? '#10b981' : currentColors.textSecondary,
														}}
														className="inline-flex items-center px-1.5 py-0.5 rounded-full border text-[11px]"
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
												style={{ color: '#ef4444' }}
												className="ml-3 text-xs hover:opacity-80"
											>
												Eliminar
											</button>
										</div>
									))
								)}
							</div>
						</div>

						{/* Formulario de edición */}
						<div 
							style={{
								backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#ffffff' : currentColors.bgSecondary,
								borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
							}}
							className="rounded-2xl border p-4 md:p-5 space-y-4"
						>
							{!editingBlog ? (
								<p style={{ color: currentColors.textSecondary }} className="text-sm">
									Selecciona un blog de la lista o crea uno nuevo.
								</p>
							) : (
								<>
									<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
										<div className="flex-1 min-w-0">
											<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
												Título
											</label>
											<input
												type="text"
												value={editingBlog.title || ""}
												onChange={(e) => updateEditingField("title", e.target.value)}
												style={{
													backgroundColor: currentColors.bgPrimary,
													borderColor: currentColors.borderColor,
													color: currentColors.textPrimary,
												}}
												className="w-full px-3 py-2 rounded-lg border text-sm"
											/>
										</div>
										<div className="flex flex-col items-start gap-2 mt-3 md:mt-0 md:ml-4">
											{editingBlog.id && editingBlog.featured && (
												<span 
													style={{
														backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#fef3c7' : 'rgba(245, 158, 11, 0.1)',
														color: '#f59e0b',
													}}
													className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
												>
													<span className="text-xs">{Icons.star}</span>
													Este es el blog destacado
												</span>
											)}
											<button
												type="button"
												onClick={handleMakeFeatured}
												disabled={!editingBlog.id || saving}
												style={{
													borderColor: editingBlog.featured ? '#ef4444' : '#f59e0b',
													color: editingBlog.featured ? '#ef4444' : '#f59e0b',
												}}
												className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50 disabled:cursor-not-allowed`}
											>
												<span className="text-sm">{editingBlog.featured ? Icons.star_off : Icons.star}</span>
												{editingBlog.featured ? "Quitar destacado" : "Marcar como destacado"}
											</button>
										</div>
									</div>

									<div>
										<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
											Descripción
										</label>
										<textarea
											value={editingBlog.description || ""}
											onChange={(e) => updateEditingField("description", e.target.value)}
											style={{
												backgroundColor: currentColors.bgPrimary,
												borderColor: currentColors.borderColor,
												color: currentColors.textPrimary,
											}}
											className="w-full px-3 py-2 rounded-lg border text-sm min-h-[60px]"
										/>
									</div>

									<div>
										<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
											Categoría
										</label>
										<div className="grid grid-cols-2 gap-2">
											{BLOG_CATEGORIES.map((cat) => (
												<button
													key={cat.id}
													type="button"
													onClick={() => updateEditingField("category", cat.id as BlogCategory)}
													style={{
														backgroundColor: editingBlog.category === cat.id
															? currentColors.accentColor + '20'
															: currentColors.bgPrimary === '#ffffff'
															? '#f1f5f9'
															: currentColors.bgSecondary,
														borderColor: editingBlog.category === cat.id
															? currentColors.accentColor
															: currentColors.borderColor,
														color: editingBlog.category === cat.id
															? currentColors.accentColor
															: currentColors.textPrimary,
													}}
													className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:opacity-80 transition-colors"
												>
													<span className="material-icons-round text-base">{cat.icon}</span>
													<span>{cat.label}</span>
												</button>
											))}
										</div>
									</div>

									{/* SEO Configuration */}
									<div className="border rounded-xl overflow-hidden" style={{ borderColor: currentColors.borderColor }}>
										<button
											type="button"
											onClick={() => setShowSeoConfig(!showSeoConfig)}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f8fafc' : currentColors.bgSecondary,
											}}
											className="w-full flex items-center justify-between px-4 py-3 hover:opacity-80 transition-colors"
										>
											<div className="flex items-center gap-2">
												<span className="text-sm" style={{ color: currentColors.textSecondary }}>{Icons.search}</span>
												<span className="text-sm font-semibold" style={{ color: currentColors.textPrimary }}>
													Configuración SEO
												</span>
											</div>
											<span className="text-sm transition-transform" style={{ color: currentColors.textSecondary }}>
												{showSeoConfig ? Icons.expand_less : Icons.expand_more}
											</span>
										</button>

										{showSeoConfig && (
											<div className="p-4 space-y-4" style={{ backgroundColor: currentColors.bgPrimary }}>
												<div>
													<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
														Keyword principal
													</label>
													<input
														type="text"
														value={(editingBlog as any).seoKeywords || ""}
														onChange={(e) => updateEditingField("seoKeywords", e.target.value)}
														style={{
															backgroundColor: currentColors.bgPrimary,
															borderColor: currentColors.borderColor,
															color: currentColors.textPrimary,
														}}
														className="w-full px-3 py-2 rounded-lg border text-sm"
													/>
												</div>

												<div>
													<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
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
														style={{
															backgroundColor: currentColors.bgPrimary,
															borderColor: currentColors.borderColor,
															color: currentColors.textPrimary,
														}}
														className="w-full px-3 py-2 rounded-lg border text-sm"
														placeholder="Separadas por comas"
													/>
												</div>

												<div>
													<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
														Meta title
													</label>
													<input
														type="text"
														value={(editingBlog as any).seoTitle || ""}
														onChange={(e) => updateEditingField("seoTitle", e.target.value)}
														style={{
															backgroundColor: currentColors.bgPrimary,
															borderColor: currentColors.borderColor,
															color: currentColors.textPrimary,
														}}
														className="w-full px-3 py-2 rounded-lg border text-sm"
													/>
												</div>

												<div>
													<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
														Meta description
													</label>
													<textarea
														value={(editingBlog as any).seoDescription || ""}
														onChange={(e) => updateEditingField("seoDescription", e.target.value)}
														style={{
															backgroundColor: currentColors.bgPrimary,
															borderColor: currentColors.borderColor,
															color: currentColors.textPrimary,
														}}
														className="w-full px-3 py-2 rounded-lg border text-sm min-h-[80px]"
													/>
												</div>
											</div>
										)}
									</div>

									<div className="flex flex-wrap gap-2 text-xs">
										<button
											type="button"
											onClick={() => addBlock("subtitle")}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f1f5f9' : currentColors.bgSecondary,
												color: currentColors.textPrimary,
											}}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full hover:opacity-80"
										>
											<span className="text-sm">{Icons.title}</span>
											Subtítulo
										</button>
										<button
											type="button"
											onClick={() => addBlock("paragraph")}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f1f5f9' : currentColors.bgSecondary,
												color: currentColors.textPrimary,
											}}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full hover:opacity-80"
										>
											<span className="text-sm">{Icons.notes}</span>
											Párrafo
										</button>
										<button
											type="button"
											onClick={() => addBlock("image")}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f1f5f9' : currentColors.bgSecondary,
												color: currentColors.textPrimary,
											}}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full hover:opacity-80"
										>
											<span className="text-sm">{Icons.image}</span>
											Imagen
										</button>
										<button
											type="button"
											onClick={() => addBlock("table")}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f1f5f9' : currentColors.bgSecondary,
												color: currentColors.textPrimary,
											}}
											className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full hover:opacity-80"
										>
											<span className="text-sm">{Icons.table_chart || Icons.grid_view}</span>
											Tabla
										</button>
									</div>

									<div className="space-y-3 max-h-[420px] overflow-auto pr-1">
										{Array.isArray(editingBlog.blocks) &&
										(editingBlog.blocks as BlogBlock[]).length > 0 ? (
											(editingBlog.blocks as BlogBlock[]).map((block, index) => (
												<div
													key={block.id || index}
													style={{
														borderColor: currentColors.borderColor,
														backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f8fafc' : currentColors.bgSecondary,
													}}
													className={`border rounded-xl p-3 transition-all ${
														draggedBlockIndex === index
															? "opacity-50 scale-95"
															: "hover:opacity-80"
													}`}
												>
													<div className="flex items-center justify-between mb-2">
														<div 
															draggable
															onDragStart={(e) => handleBlockDragStart(e, index)}
															onDragOver={handleBlockDragOver}
															onDrop={(e) => handleBlockDrop(e, index)}
															onDragEnd={() => setDraggedBlockIndex(null)}
															className="flex items-center gap-2 text-xs font-semibold cursor-move"
															style={{ color: currentColors.textSecondary }}
														>
															<span 
																style={{
																	backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#e2e8f0' : currentColors.bgSecondary,
																}}
																className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px]"
															>
																{index + 1}
															</span>
															<span>
																{block.type === "subtitle"
																	? "Subtítulo"
																	: block.type === "paragraph"
																	? "Párrafo"
																	: block.type === "table"
																	? "Tabla"
																	: "Imagen"}
															</span>
														</div>
														<div className="flex items-center gap-1">
															<button
																type="button"
																style={{ color: currentColors.textSecondary }}
																className="p-1 rounded hover:opacity-80"
																onClick={() => moveBlock(index, -1)}
															>
																<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
																	<path d="M0 0h24v24H0V0z" fill="none" />
																	<path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.59 5.59L20 12l-8-8-8 8z" />
																</svg>
															</button>
															<button
																type="button"
																style={{ color: currentColors.textSecondary }}
																className="p-1 rounded hover:opacity-80"
																onClick={() => moveBlock(index, 1)}
															>
																<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
																	<path d="M0 0h24v24H0V0z" fill="none" />
																	<path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />
																</svg>
															</button>
															<button
																type="button"
																style={{ color: '#ef4444' }}
																className="p-1 rounded hover:opacity-80"
																onClick={() => removeBlock(index)}
															>
																<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
																	<path d="M0 0h24v24H0V0z" fill="none" />
																	<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
																</svg>
															</button>
														</div>
													</div>

													{block.type === "subtitle" && (
														<input
															type="text"
															value={block.content || ""}
															onChange={(e) =>
																updateBlock(index, (b) => ({ ...b, content: e.target.value }))
															}
															style={{
																backgroundColor: currentColors.bgPrimary,
																borderColor: currentColors.borderColor,
																color: currentColors.textPrimary,
																fontSize: block.style?.fontSize || '18px',
																fontWeight: block.style?.fontWeight || '600',
															}}
															className="w-full px-3 py-2 rounded-lg border"
															placeholder="Escribe el subtítulo..."
														/>
													)}

													{block.type === "paragraph" && (
														<textarea
															value={block.content || ""}
															onChange={(e) =>
																updateBlock(index, (b) => ({ ...b, content: e.target.value }))
															}
															style={{
																backgroundColor: currentColors.bgPrimary,
																borderColor: currentColors.borderColor,
																color: currentColors.textPrimary,
																fontSize: block.style?.fontSize || '14px',
															}}
															className="w-full px-3 py-2 rounded-lg border min-h-[80px]"
															placeholder="Escribe el párrafo..."
														/>
													)}

													{block.type === "image" && (
														<div className="space-y-2">
															{block.url ? (
																<div className="relative">
																	<img
																		src={block.url}
																		alt="Imagen del blog"
																		className="w-full rounded-lg"
																		style={{ maxHeight: "200px", objectFit: "cover" }}
																	/>
																	</div>
															) : (
																<div
																	style={{
																		backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f8fafc' : currentColors.bgSecondary,
																		borderColor: currentColors.borderColor,
																	}}
																	className="w-full h-32 rounded-lg border flex items-center justify-center"
																>
																	<span style={{ color: currentColors.textSecondary }}>
																		{Icons.image}
																	</span>
																</div>
															)}
															<input
																type="file"
																accept="image/*"
																onChange={(e) => handleImageFileChange(index, e)}
																className="w-full text-sm"
															/>
														</div>
													)}

													{block.type === "table" && (
														<div className="space-y-3">
															<div className="flex items-center gap-2 p-2 rounded border" style={{ borderColor: currentColors.borderColor, backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f9fafb' : currentColors.bgSecondary }}>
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
																	className="rounded"
																/>
																<label htmlFor={`isComparative-${index}`} className="text-xs font-semibold" style={{ color: currentColors.textPrimary }}>
																							Agregar comparativa
																				</label>
																<span className="text-xs" style={{ color: currentColors.textSecondary }}>
																					(primera columna = apartados, columnas restantes = mecanismos)
																				</span>
																{(block as any).isComparative && (
																	<input
																		type="text"
																		placeholder="Nombre de la 1ª columna"
																		className="ml-auto px-2 py-1 rounded border text-xs w-44"
																		style={{
																			backgroundColor: currentColors.bgPrimary,
																			borderColor: currentColors.borderColor,
																			color: currentColors.textPrimary,
																		}}
																		value={(block as any).firstColumnLabel || ""}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), firstColumnLabel: e.target.value }))}
																	/>
																)}
															</div>

															{(block as any).isComparative ? (
																<>
																	<div>
																		<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
																			Apartados (primera columna)
																		</label>
																		<div className="space-y-2">
																			{((block as any).rowLabels || []).map((label: string, lIndex: number) => (
																				<div key={lIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border text-sm"
																						style={{
																							backgroundColor: currentColors.bgPrimary,
																							borderColor: currentColors.borderColor,
																							color: currentColors.textPrimary,
																						}}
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
																				className="px-3 py-1.5 rounded border text-xs hover:opacity-80"
																				style={{ borderColor: currentColors.borderColor }}
																			>
																				+ Agregar apartado
																			</button>
																		</div>
																	</div>

																	<div>
																		<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
																			Mecanismos (encabezados de columnas)
																		</label>
																		<div className="space-y-2">
																			{(block as any).headers?.map((header: string, hIndex: number) => (
																				<div key={hIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border text-sm"
																						style={{
																							backgroundColor: currentColors.bgPrimary,
																							borderColor: currentColors.borderColor,
																							color: currentColors.textPrimary,
																						}}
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
																				className="px-3 py-1.5 rounded border text-xs hover:opacity-80"
																				style={{ borderColor: currentColors.borderColor }}
																			>
																				+ Agregar mecanismo
																			</button>
																		</div>
																	</div>

																	<div>
																		<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
																			Valores de comparación
																		</label>
																		<div className="space-y-2">
																			{(block as any).rows?.map((row: string[], rIndex: number) => (
																				<div key={rIndex} className="border rounded-lg p-2" style={{ borderColor: currentColors.borderColor }}>
																					<div className="flex justify-between items-center mb-2">
																						<span className="text-xs font-medium" style={{ color: currentColors.textPrimary }}>
																							{(block as any).rowLabels?.[rIndex] || `Apartado ${rIndex + 1}`}
																						</span>
																					</div>
																					<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${(block as any).headers?.length || 2}, 1fr)` }}>
																						{row.map((cell: string, cIndex: number) => (
																							<div key={cIndex}>
																								<span className="text-xs mb-1 block" style={{ color: currentColors.textSecondary }}>
																									{(block as any).headers?.[cIndex] || `Columna ${cIndex + 1}`}
																								</span>
																								<input
																									type="text"
																									className="w-full px-2 py-1.5 rounded border text-sm"
																									style={{
																										backgroundColor: currentColors.bgPrimary,
																										borderColor: currentColors.borderColor,
																										color: currentColors.textPrimary,
																									}}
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
																		<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
																			Encabezados (columnas)
																		</label>
																		<div className="space-y-2">
																			{(block as any).headers?.map((header: string, hIndex: number) => (
																				<div key={hIndex} className="flex gap-2">
																					<input
																						type="text"
																						className="flex-1 px-2 py-1.5 rounded border text-sm"
																						style={{
																							backgroundColor: currentColors.bgPrimary,
																							borderColor: currentColors.borderColor,
																							color: currentColors.textPrimary,
																						}}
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
																				className="px-3 py-1.5 rounded border text-xs hover:opacity-80"
																				style={{ borderColor: currentColors.borderColor }}
																			>
																				+ Agregar columna
																			</button>
																		</div>
																	</div>

																	<div>
																		<label style={{ color: currentColors.textSecondary }} className="block text-xs font-semibold mb-1">
																			Filas de datos
																		</label>
																		<div className="space-y-2">
																			{(block as any).rows?.map((row: string[], rIndex: number) => (
																				<div key={rIndex} className="border rounded-lg p-2" style={{ borderColor: currentColors.borderColor }}>
																					<div className="flex justify-between items-center mb-2">
																						<span className="text-xs" style={{ color: currentColors.textSecondary }}>Fila {rIndex + 1}</span>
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
																					<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${(block as any).headers?.length || 2}, 1fr)` }}>
																						{row.map((cell: string, cIndex: number) => (
																							<input
																								key={cIndex}
																								type="text"
																								className="px-2 py-1.5 rounded border text-sm"
																								style={{
																									backgroundColor: currentColors.bgPrimary,
																									borderColor: currentColors.borderColor,
																									color: currentColors.textPrimary,
																								}}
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
																			))}
																			<button
																				type="button"
																				onClick={() => {
																					const newRow = new Array((block as any).headers?.length || 2).fill("");
																					updateBlock(index, (b) => ({ ...(b as any), rows: [...((block as any).rows || []), newRow] }));
																				}}
																				className="px-3 py-1.5 rounded border text-xs hover:opacity-80"
																				style={{ borderColor: currentColors.borderColor }}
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
																	className="rounded"
																/>
																<label htmlFor={`showBorders-${index}`} className="text-xs" style={{ color: currentColors.textPrimary }}>
																	Mostrar bordes
																</label>
															</div>

															<div className="grid grid-cols-2 gap-2 text-xs">
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Color bordes</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).borderColor || "#e5e7eb"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), borderColor: e.target.value }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Grosor bordes (px)</label>
																	<input
																		type="number"
																		step="0.1"
																		min="0"
																		className="w-full px-2 py-1.5 rounded border text-sm"
																		style={{
																			backgroundColor: currentColors.bgPrimary,
																			borderColor: currentColors.borderColor,
																			color: currentColors.textPrimary,
																		}}
																		value={parseFloat((block as any).borderWidth || "1")}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), borderWidth: `${e.target.value}px` }))}
																		placeholder="1"
																	/>
																</div>
															</div>

															<div className="grid grid-cols-2 gap-2 text-xs">
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Color fondo tabla</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).backgroundColor || "#ffffff"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), backgroundColor: e.target.value }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Color fondo encabezados</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).headerStyle?.backgroundColor || "#f9fafb"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, backgroundColor: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Color texto encabezados</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).headerStyle?.color || "#000000"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, color: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Tamaño encabezados</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border text-sm"
																		style={{
																			backgroundColor: currentColors.bgPrimary,
																			borderColor: currentColors.borderColor,
																			color: currentColors.textPrimary,
																		}}
																		placeholder="p.ej. 14px"
																		value={(block as any).headerStyle?.fontSize || ""}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), headerStyle: { ...(b as any).headerStyle, fontSize: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Color texto celdas</label>
																	<input
																		type="color"
																		className="w-full h-8 rounded cursor-pointer bg-transparent"
																		value={(block as any).cellStyle?.color || "#000000"}
																		onChange={(e) => updateBlock(index, (b) => ({ ...(b as any), cellStyle: { ...(b as any).cellStyle, color: e.target.value } }))}
																	/>
																</div>
																<div>
																	<label className="block mb-1" style={{ color: currentColors.textSecondary }}>Tamaño celdas</label>
																	<input
																		type="text"
																		className="w-full px-2 py-1 rounded border text-sm"
																		style={{
																			backgroundColor: currentColors.bgPrimary,
																			borderColor: currentColors.borderColor,
																			color: currentColors.textPrimary,
																		}}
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
											<div
												style={{
													backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f8fafc' : currentColors.bgSecondary,
													borderColor: currentColors.borderColor,
												}}
												className="border rounded-xl p-8 text-center"
											>
												<span style={{ color: currentColors.textSecondary }}>
													{Icons.notes}
												</span>
												<p style={{ color: currentColors.textSecondary }} className="mt-2 text-sm">
													Agrega bloques para empezar a escribir
												</p>
											</div>
										)}
									</div>

									<div 
								style={{
									borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
								}}
								className="flex gap-2 pt-4 border-t"
							>
										<button
											type="button"
											onClick={() => handleSave("draft")}
											disabled={saving}
											style={{
												backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#e2e8f0' : currentColors.bgSecondary,
												color: currentColors.textPrimary,
											}}
											className="flex-1 px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
										>
											{saving ? "Guardando..." : "Guardar borrador"}
										</button>
										<button
											type="button"
											onClick={() => handleSave("published")}
											disabled={saving}
											style={{
												backgroundColor: currentColors.accentColor,
												color: currentColors.buttonText,
											}}
											className="flex-1 px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
										>
											{saving ? "Publicando..." : "Publicar"}
										</button>
									</div>
								</>
							)}
						</div>
					</section>

					{/* Previsualización */}
					<section 
						style={{
							backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#ffffff' : currentColors.bgSecondary,
							borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
						}}
						className="rounded-2xl border overflow-hidden"
					>
						<div 
							style={{
								borderColor: currentColors.bgPrimary === '#ffffff' ? currentColors.borderColor : 'rgba(255, 255, 255, 0.08)',
							}}
							className="flex items-center justify-between px-4 py-3 border-b"
						>
							<div className="flex items-center gap-2 text-sm">
								<span style={{ color: currentColors.textSecondary }}>
									{Icons.visibility}
								</span>
								<span style={{ color: currentColors.textPrimary }}>Vista previa</span>
							</div>
							<div className="flex items-center gap-2 text-xs">
								<div 
										style={{
									borderColor: currentColors.bgPrimary === '#ffffff' ? '#e2e8f0' : 'rgba(255, 255, 255, 0.08)',
								}}
								className="inline-flex items-center rounded-full p-0.5"
							>
									<button
										type="button"
										onClick={() => setPreviewDevice("desktop")}
										style={{
											backgroundColor: previewDevice === "desktop" ? currentColors.bgPrimary : 'transparent',
											color: previewDevice === "desktop" ? currentColors.textPrimary : currentColors.textSecondary,
										}}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1`}
									>
										<span className="text-sm">{Icons.desktop_windows}</span>
										Desktop
									</button>
									<button
										type="button"
										onClick={() => setPreviewDevice("mobile")}
										style={{
											backgroundColor: previewDevice === "mobile" ? currentColors.bgPrimary : 'transparent',
											color: previewDevice === "mobile" ? currentColors.textPrimary : currentColors.textSecondary,
										}}
										className={`px-2.5 py-1 rounded-full flex items-center gap-1`}
									>
										<span className="text-sm">{Icons.phone_iphone}</span>
										Móvil
									</button>
								</div>
							</div>
						</div>
						<div 
							style={{
								backgroundColor: currentColors.bgPrimary,
							}}
							className="p-4"
						>
							{previewBlog ? (
								<BlogPreview blog={previewBlog} device={previewDevice} />
							) : (
								<div className="text-center py-12" style={{ color: currentColors.textSecondary }}>
									<span className="text-4xl">{Icons.visibility_off}</span>
									<p className="mt-2">Selecciona un blog para ver la vista previa</p>
								</div>
							)}
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
