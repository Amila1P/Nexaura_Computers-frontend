import { TbTrash } from "react-icons/tb";
import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";

export default function ProductDeleteModal({product, refresh}){

    const [isModalOpen, setIsModalOpen] = useState(false);

    //const product = props.product;
    //const refresh = props.refresh;

    function handleDelete(){
        const token = localStorage.getItem("token");
        axios.delete(
            import.meta.env.VITE_API_URL + "/products/" + product.productId,
            {
                headers: {
                    'Authorization': "Bearer " + token
                },
            }
        ).then(
            () => {
                toast.success("Product deleted successfully");
                setIsModalOpen(false);
                refresh();
            }
        ).catch(
            (error) => {
                toast.error("Failed to delete product");
                console.log(error);
            }
        );
    }

    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200"
                style={{
                    background: "color-mix(in srgb, var(--color-danger) 10%, transparent)",
                    color: "var(--color-danger)",
                    border: "1px solid color-mix(in srgb, var(--color-danger) 25%, transparent)",
                    cursor: "pointer",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-danger) 25%, transparent)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-danger) 10%, transparent)"; }}
                title="Delete product"
                aria-label="Delete product"
            >
                <TbTrash className="text-base" />
            </button>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
                    <div
                        className="w-full max-w-md rounded-2xl p-6 shadow-2xl"
                        style={{
                            background: "var(--color-bg-card)",
                            border: "1px solid var(--color-border)",
                            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
                        }}
                    >
                        <div className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                            style={{ background: "color-mix(in srgb, var(--color-danger) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-danger) 30%, transparent)" }}>
                            <TbTrash className="text-2xl" style={{ color: "var(--color-danger)" }} />
                        </div>

                        <h3 className="text-lg font-bold text-center mb-2" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Delete Product?
                        </h3>
                        <p className="text-sm text-center mb-6" style={{ color: "var(--color-text-muted)" }}>
                            Are you sure you want to delete <span className="font-semibold text-white">"{product.name}"</span>? This action cannot be undone.
                        </p>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                className="flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200"
                                style={{
                                    background: "color-mix(in srgb, var(--color-border) 70%, transparent)",
                                    color: "var(--color-text-primary)",
                                    border: "1px solid var(--color-border)",
                                }}
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200"
                                style={{
                                    background: "linear-gradient(135deg, var(--color-danger), var(--color-danger-hover))",
                                    color: "var(--color-text-inverse)",
                                    boxShadow: "0 4px 14px color-mix(in srgb, var(--color-danger) 35%, transparent)",
                                }}
                                onClick={handleDelete}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}