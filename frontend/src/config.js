export const API_BASE_URL = "http://localhost:5000";
export const BACKEND_URL = "http://localhost:5000";

export const PLACEHOLDERS = {
    SHOP: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop",
    DEAL: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=600&auto=format&fit=crop",
    PROFILE: "/uploads/profiles/default.png"
};

export const getImageUrl = (path, fallbackType = 'SHOP') => {
    if (!path) return PLACEHOLDERS[fallbackType];
    return `${BACKEND_URL}${path}`;
};
